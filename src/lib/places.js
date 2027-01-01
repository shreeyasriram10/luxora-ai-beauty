import { categoryById } from '../data/categories';

export class PlacesError extends Error { constructor(code, message) { super(message); this.code = code; } }

export async function post(path, body, signal) {
  let res;
  try {
    res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new PlacesError('offline', navigator.onLine === false ? 'You are offline. Reconnect and try again.' : 'The search could not be reached. Try again in a moment.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new PlacesError(data?.error?.code ?? 'server_error', data?.error?.message ?? 'The search did not work. Try again in a moment.');
  return data;
}

let status;
export const getStatus = () => (status ??= fetch('/api/status').then((r) => (r.ok ? r.json() : Promise.reject())).catch(() => { status = undefined; return { places: 'osm', ai: false }; }));

const rad = Math.PI / 180;
export function distanceKm(a, b) {
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export const niceKm = (km) => (km < 1 ? `${Math.max(50, Math.round(km * 20) * 50)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`);

/**
 * A rating weighed by how many people gave it. Every place starts with 40
 * imaginary ratings at 4.0, so one five-star review cannot beat 800 at 4.7.
 */
export const weighedRating = (p) => (p.rating ? (p.rating * p.ratingCount + 4.0 * 40) / (p.ratingCount + 40) : 0);

const DOCTOR = /doctor|clinic|hospital|dermatolog|medical|healthcare/i;
export const looksMedical = (p) => DOCTOR.test([...p.types, p.listedAs].join(' '));

const SALON = /salon|hair(dresser| care)|hair_care|beauty|beautician|nail|makeup|massage|\bspa\b|cosmetics|perfum|store|barber/i;
/** A salon or shop is never offered where a doctor was asked for. */
const onlySalon = (p) => !looksMedical(p) && SALON.test([...p.types, p.listedAs].join(' '));

// Words in a name that genuinely point at the category asked for.
const HINTS = {
  dermatologist: /derma|skin/i, 'skin-clinic': /derma|skin/i, 'acne-clinic': /acne|derma|skin/i, 'pigmentation-clinic': /pigment|derma|skin/i,
  'hair-scalp': /tricho|scalp|hair/i, laser: /laser/i, 'aesthetic-clinic': /aesthet|cosmet/i, 'cosmetic-dermatology': /cosmet|derma/i, cosmetologist: /cosmetolog/i,
  bridal: /brid/i, 'nail-studio': /nail/i, 'makeup-studio': /make.?up/i, facial: /facial|skin/i, 'hair-treatment': /hair/i, 'hair-salon': /hair|salon/i, spa: /spa/i,
};

/** Score and the plain reasons behind it. Reasons come only from listed facts. */
export function explainMatch(p, need, categories) {
  const reasons = [];
  let score = 0;
  const medical = looksMedical(p);
  if (need?.kind === 'medical' || need?.kind === 'watch') {
    if (medical) { score += 3; reasons.push(p.listedAs ? `Listed as “${p.listedAs}”` : 'Listed as a medical practice'); } else score -= 4;
  } else if (p.listedAs) {
    reasons.push(`Listed as “${p.listedAs}”`);
    if (!medical) score += 0.5;
  }
  const hit = categories.find((c) => HINTS[c]?.test(p.name));
  if (hit) { score += 1.5; reasons.push('Its name points to this kind of care'); }
  if (p.rating) {
    score += (weighedRating(p) - 3.5) * 2;
    if (p.ratingCount >= 50 && p.rating >= 4.3) reasons.push(`Rated ${p.rating.toFixed(1)} by ${p.ratingCount.toLocaleString('en-IN')} people`);
  }
  score += 1.5 / (1 + p.km / 3);
  if (p.km < 2) reasons.push(`Only ${niceKm(p.km)} away`);
  if (p.phone) score += 0.2;
  return { score, reasons: reasons.slice(0, 3) };
}

export const SORTS = [
  { value: 'match', label: 'Best match' },
  { value: 'rating', label: 'Highest rated', needsRatings: true },
  { value: 'reviews', label: 'Most reviewed', needsRatings: true },
  { value: 'near', label: 'Nearest first' },
];

export function arrange(places, { area, radius, sort, need, categories, medical, openNow, minRating }) {
  const rows = places
    .map((p) => ({ ...p, km: distanceKm(area, p) }))
    .filter((p) => p.km <= radius * 1.02 && !(medical && onlySalon(p)) && (!openNow || p.open) && (!minRating || p.rating >= minRating))
    .map((p) => ({ ...p, ...explainMatch(p, need, categories) }));
  const by = {
    match: (a, b) => b.score - a.score,
    rating: (a, b) => weighedRating(b) - weighedRating(a) || a.km - b.km,
    reviews: (a, b) => b.ratingCount - a.ratingCount || a.km - b.km,
    near: (a, b) => a.km - b.km,
  }[sort];
  return rows.sort(by);
}

export const directions = (p) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${p.lat},${p.lng}`)}${p.provider === 'google' ? `&destination_place_id=${p.id}` : ''}`;
export const placePath = (p) => `/place/${p.provider}/${encodeURIComponent(p.id)}`;
export const labelFor = (id) => categoryById[id]?.label ?? '';
