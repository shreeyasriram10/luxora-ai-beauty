import { detailsGoogle, googleReady } from '../../server/google.js';
import { ApiError, json, readBody, route, text } from '../../server/http.js';
import { detailsOsm } from '../../server/osm.js';

export const POST = route(async (request) => {
  const body = await readBody(request);
  const id = text(body.id, 400);
  if (body.provider === 'osm') return json({ place: await detailsOsm(id) });
  if (body.provider !== 'google') throw new ApiError(400, 'bad_request', 'That source is not known.');
  if (!googleReady()) throw new ApiError(503, 'provider_denied', 'This place came from Google Maps, which is not connected right now.');
  return json({ place: await detailsGoogle(id) });
}, { limit: 60 });
