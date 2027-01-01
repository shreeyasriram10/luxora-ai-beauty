import { googleReady, photoGoogle } from '../../server/google.js';
import { ApiError, route } from '../../server/http.js';

export const GET = route(async (request) => {
  if (!googleReady()) throw new ApiError(404, 'not_found', 'Photos need Google Maps.');
  const name = new URL(request.url, 'http://local').searchParams.get('name') ?? '';
  return new Response(null, { status: 302, headers: { location: await photoGoogle(name), 'cache-control': 'no-store' } });
}, { limit: 60 });
