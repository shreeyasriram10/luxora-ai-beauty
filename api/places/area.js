import { findAreaGoogle, googleReady } from '../../server/google.js';
import { ApiError, json, readBody, route, text } from '../../server/http.js';
import { findAreaOsm } from '../../server/osm.js';

export const POST = route(async (request) => {
  const q = text((await readBody(request)).q, 100);
  if (q.length < 2) throw new ApiError(400, 'bad_request', 'Type a city, area or PIN code.');
  return json({ areas: await (googleReady() ? findAreaGoogle : findAreaOsm)(q) });
}, { limit: 20 });
