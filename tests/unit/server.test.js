import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../src/data/categories.js';

const PLACES = [
  ['Dr Skin Clinic', { amenity: 'clinic' }], ['City Hospital', { amenity: 'hospital', 'healthcare:speciality': 'dermatology;ent' }],
  ['Corner Salon', { shop: 'hairdresser' }], ['Glow Nails Studio', { shop: 'beauty', beauty: 'nails' }], ['Skin Care Shop', { shop: 'cosmetics' }], ['City Dental', { healthcare: 'dentist' }],
].map(([name, tags], i) => ({ type: 'node', id: i + 1, lat: 13.03 + i / 1000, lon: 80.18, tags: { name, ...tags } }));
PLACES.push({ type: 'node', id: 99, lat: 13.2, lon: 80.18, tags: { name: 'Far Skin Clinic', amenity: 'clinic' } });

let server;
let requests = [];
let searchOsm;
beforeAll(async () => {
  server = http.createServer((q, r) => { let b = ''; q.on('data', (d) => { b += d; }).on('end', () => { const query = decodeURIComponent(b); requests.push(query); const care = query.includes('"healthcare"'); r.end(JSON.stringify({ elements: PLACES.filter((p) => Boolean(p.tags.amenity || p.tags.healthcare) === care) })); }); });
  await new Promise((ok) => { server.listen(0, ok); });
  process.env.OVERPASS_URLS = `http://localhost:${server.address().port}/o`;
  ({ searchOsm } = await import('../../server/osm.js'));
});
afterAll(() => server.close());
const find = async (o) => (await searchOsm({ lat: 13.03, lng: 80.18, radius: 5, ...o })).places.map((p) => p.name);

describe('OpenStreetMap search', () => {
  it('never returns a salon or shop for a medical category', async () => {
    for (const c of CATEGORIES.filter((x) => x.medical)) {
      const names = await find({ category: c.id });
      for (const bad of ['Corner Salon', 'Glow Nails Studio', 'Skin Care Shop', 'City Dental']) expect(names, c.id).not.toContain(bad);
    }
  });
  it('finds the right places', async () => {
    expect(await find({ category: 'dermatologist' })).toEqual(['Dr Skin Clinic', 'City Hospital']);
    expect(await find({ category: 'nail-studio' })).toEqual(['Glow Nails Studio']);
    expect(await find({ q: 'corner salon' })).toEqual(['Corner Salon']);
  });
  it('keeps to the radius', async () => expect(await find({ category: 'skin-clinic' })).not.toContain('Far Skin Clinic'));
  it('asks the map server once per area, not once per category', () => expect(requests.length).toBeLessThanOrEqual(2));
  it('never lets search text into the map query', async () => {
    requests = [];
    await find({ q: 'x"];out;(node', lat: 13.5 });
    expect(requests.join()).not.toContain('x"]');
  });
  it('leaves missing details missing', async () => {
    const { places } = await searchOsm({ lat: 13.03, lng: 80.18, radius: 5, category: 'dermatologist' });
    expect(places[0]).toMatchObject({ rating: null, ratingCount: 0, phone: '', open: null, hours: [] });
  });
});
