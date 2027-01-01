import { categoryById, groupById, RADII } from '../../src/data/categories.js';
import { googleReady, searchGoogle } from '../../server/google.js';
import { ApiError, json, number, readBody, route, text } from '../../server/http.js';
import { searchOsm } from '../../server/osm.js';

// POST, so a visitor's position never appears in a URL or an access log.
export const POST = route(async (request) => {
  const body = await readBody(request);
  const input = {
    lat: number(body.lat, -90, 90, 'Latitude'),
    lng: number(body.lng, -180, 180, 'Longitude'),
    radius: number(body.radius, RADII[0], RADII.at(-1), 'Radius'),
    category: text(body.category, 40) || null,
    group: text(body.group, 40) || null,
    q: text(body.q, 80),
    openNow: body.openNow === true,
    pageToken: text(body.pageToken, 4000) || null,
  };
  if (input.category && !Object.hasOwn(categoryById, input.category)) throw new ApiError(400, 'bad_request', 'That category does not exist.');
  if (input.group && !Object.hasOwn(groupById, input.group)) throw new ApiError(400, 'bad_request', 'That group does not exist.');
  if (!input.q && !input.category && !input.group) throw new ApiError(400, 'bad_request', 'Choose a category or type what you are looking for.');
  const google = googleReady();
  return json({ provider: google ? 'google' : 'osm', ...(await (google ? searchGoogle : searchOsm)(input)) });
});
