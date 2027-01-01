// OpenStreetMap: real places with no key. It has no ratings, reviews or photos,
// and those are returned as missing, never estimated.
import { CATEGORIES, categoryById } from '../src/data/categories.js';
import { ApiError, call } from './http.js';

// Servers whose published rules allow use by apps. overpass-api.de is left out on
// purpose: it is reserved for the OpenStreetMap community.
const OVERPASS = (process.env.OVERPASS_URLS || 'https://overpass.private.coffee/api/interpreter,https://ovp.dresel.systems/{region}/interpreter').split(',');

// The second server keeps each continent at its own address. Rough boxes are enough:
// a wrong guess only means the fallback finds nothing.
function regionOf(lat, lng) {
  if (lat < 0 && lng > 110) return 'api-oc';
  if (lng > 45 || (lng > 34 && lat < 42 && lat > 12)) return 'api-as';
  if (lng < -30) return lat < 7 ? 'api-sa' : lat < 15 ? 'api-ca' : 'api-na';
  return lat < 36 ? 'api-af' : 'api';
}
const NOMINATIM = process.env.NOMINATIM_URL || 'https://nominatim.openstreetmap.org/search';
const AGENT = { 'user-agent': 'LuxoraBeauty/3.0 (+https://github.com/shreeyasriram10/luxora-ai-beauty)' };

const memory = new Map(); // OSM data may be cached, which also keeps us polite
const remember = async (k, ms, make) => {
  const hit = memory.get(k);
  if (hit && Date.now() - hit.at < ms) return hit.value;
  const value = await make();
  if (memory.size > 200) memory.delete(memory.keys().next().value);
  memory.set(k, { at: Date.now(), value });
  return value;
};

async function overpass(query, region = 'api-as') {
  let last;
  for (const address of OVERPASS) {
    const url = address.replace('{region}', region);
    try {
      const res = await call(url, { method: 'POST', headers: { ...AGENT, 'content-type': 'application/x-www-form-urlencoded' }, body: `data=${encodeURIComponent(query)}` }, 17_000);
      if (res.ok) {
        const data = await res.json();
        // Overpass reports its own timeouts inside a 200 response.
        if (/timed out|out of memory/i.test(data.remark ?? '') && !data.elements?.length) throw new ApiError(504, 'provider_down', 'That area is too large to search at once. Try a smaller radius.');
        return data.elements ?? [];
      }
      console.warn('overpass', new URL(url).host, res.status);
      last = new ApiError(503, 'provider_down', res.status === 429 ? 'The free map service is busy. Wait a minute and try again.' : 'The free map service did not answer. Try again in a moment.');
    } catch (error) { console.warn('overpass', new URL(url).host, error.code ?? error.name); last = error; }
  }
  throw last;
}

const KIND = { beauty: 'Beauty salon', hairdresser: 'Hair salon', cosmetics: 'Cosmetics shop', massage: 'Massage', perfumery: 'Perfumery', hairdresser_supply: 'Salon supplies', clinic: 'Clinic', doctors: 'Doctor’s practice', hospital: 'Hospital', spa: 'Spa' };

function place(el) {
  const t = el.tags ?? {};
  const line = [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:suburb'], t['addr:city'], t['addr:postcode']].filter(Boolean).join(', ');
  const site = t.website || t['contact:website'] || t.url || '';
  return {
    provider: 'osm',
    id: `${el.type[0]}${el.id}`,
    name: t['name:en'] || t.name,
    lat: el.lat ?? el.center?.lat,
    lng: el.lon ?? el.center?.lon,
    address: t['addr:full'] || line,
    rating: null,
    ratingCount: 0,
    open: t.opening_hours === '24/7' ? true : null,
    hours: t.opening_hours ? [t.opening_hours] : [],
    phone: (t.phone || t['contact:phone'] || t['contact:mobile'] || '').split(';')[0].trim(),
    website: /^https?:\/\//i.test(site) ? site : site ? `https://${site}` : '',
    mapsUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    listedAs: /dermatology/i.test(t['healthcare:speciality'] ?? '') ? 'Dermatology' : KIND[t.shop] ?? KIND[t.amenity] ?? KIND[t.leisure] ?? (t.healthcare ? 'Healthcare' : ''),
    types: [t.shop, t.amenity, t.leisure, t.healthcare, t['healthcare:speciality'], t.beauty].filter(Boolean).flatMap((v) => v.split(';')),
    closed: null,
  };
}

const km = (a, b, c, d) => {
  const r = Math.PI / 180;
  return 12742 * Math.asin(Math.sqrt(Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2));
};

// One light request per area. Exact tag values use the server's index; asking it to
// match names instead makes it read everything nearby, which times out in a city.
const BASE = {
  beauty: ['["shop"~"^(beauty|hairdresser|cosmetics|massage|perfumery|hairdresser_supply)$"]["name"]', '["leisure"="spa"]["name"]', '["amenity"="spa"]["name"]', '["beauty"]["name"]'],
  care: ['["healthcare"]["name"]', '["amenity"~"^(clinic|doctors|hospital)$"]["name"]'],
};

async function nearby(kind, lat, lng, radius) {
  const dLat = radius / 111.2, dLng = dLat / Math.max(0.1, Math.cos((lat * Math.PI) / 180));
  const box = [lat - dLat, lng - dLng, lat + dLat, lng + dLng].map((n) => n.toFixed(4)).join(',');
  const query = `[out:json][timeout:15][bbox:${box}];(${BASE[kind].map((f) => `nwr${f};`).join('')});out center tags 6000;`;
  return remember(query, 6 * 3600_000, () => overpass(query, regionOf(lat, lng)));
}

// Category filters are written in Overpass form; this reads the same form here.
const readers = new Map();
function reader(filter) {
  if (!readers.has(filter)) {
    const tests = [...filter.matchAll(/\["([\w:]+)"(?:(=|~)"((?:[^"\\]|\\.)*)"(,i)?)?\]/g)].map(([, key, op, value, i]) => {
      if (!op) return (t) => t[key] != null;
      if (op === '=') return (t) => (t[key] ?? '').split(';').includes(value);
      const re = new RegExp(value.replace(/\\\\/g, '\\'), i ? 'i' : '');
      return (t) => re.test(t[key] ?? '') || (key === 'name' && re.test(t['name:en'] ?? ''));
    });
    readers.set(filter, (t) => tests.length > 0 && tests.every((test) => test(t)));
  }
  return readers.get(filter);
}

export async function searchOsm({ lat, lng, radius, category, group, q }) {
  const pool = category ? [categoryById[category]] : CATEGORIES.filter((c) => !group || c.group === group);
  let match = [...new Set(pool.flatMap((c) => c.osm))].map(reader);
  let kinds = pool.every((c) => c.group === 'shops' || /^(parlour|salon|hair-salon|nail-studio|bridal|spa)$/.test(c.id)) ? ['beauty'] : ['beauty', 'care'];
  if (q) {
    const words = q.toLowerCase().replace(/[^\p{L}\p{M}\p{N} ]/gu, ' ').split(' ').filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
    if (!words.length) throw new ApiError(400, 'bad_request', 'Use letters or numbers in your search.');
    const meaning = CATEGORIES.filter((c) => words.every((w) => `${c.label} ${c.google}`.toLowerCase().includes(w)));
    match = meaning.slice(0, 3).flatMap((c) => c.osm).map(reader);
    match.push((t) => words.every((w) => `${t.name} ${t['name:en'] ?? ''}`.toLowerCase().includes(w)));
    kinds = ['beauty', 'care'];
  }
  // The free servers ask for few requests at once, so these run one after the other.
  const elements = [];
  for (const kind of kinds) elements.push(...await nearby(kind, lat, lng, radius));
  const seen = new Set();
  const places = elements.filter((el) => el.tags && match.some((m) => m(el.tags))).map(place)
    .filter((p) => p.name && Number.isFinite(p.lat) && !seen.has(p.id) && seen.add(p.id))
    .map((p) => [km(lat, lng, p.lat, p.lng), p]).filter(([d]) => d <= radius + 0.2)
    .sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  return { places: places.slice(0, 120), next: null, total: places.length, searchedFor: q || categoryById[category]?.label || '' };
}

export async function detailsOsm(id) {
  const m = /^([nwr])(\d{1,14})$/.exec(id);
  if (!m) throw new ApiError(400, 'bad_request', 'That place ID is not valid.');
  const type = { n: 'node', w: 'way', r: 'relation' }[m[1]];
  const [el] = await remember(id, 6 * 3600_000, () => overpass(`[out:json][timeout:10];${type}(${m[2]});out center tags;`));
  if (!el?.tags?.name) throw new ApiError(404, 'not_found', 'This place is no longer on OpenStreetMap.');
  return { ...place(el), photos: [], reviews: [] };
}

export const findAreaOsm = (q) => remember(`area:${q.toLowerCase()}`, 24 * 3600_000, async () => {
  const pin = /^\d{6}$/.test(q);
  const params = new URLSearchParams({ format: 'jsonv2', limit: '5', 'accept-language': 'en', ...(pin ? { postalcode: q, country: 'India' } : { q }) });
  const res = await call(`${NOMINATIM}?${params}`, { headers: AGENT });
  if (!res.ok) throw new ApiError(503, 'provider_down', 'Area search did not answer. Try again in a moment.');
  return (await res.json()).map((r) => ({ label: r.display_name, lat: Number(r.lat), lng: Number(r.lon) }));
});
