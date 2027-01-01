// Shared plumbing for the API routes: validation, errors and a light rate limit.
export class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
});

// Per instance, so it slows a runaway client rather than guaranteeing a quota.
// Set hard daily quotas in the Google Cloud console as well.
function throttle(hits, request, limit) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= limit) throw new ApiError(429, 'rate_limited', 'Too many searches in a minute. Wait a moment and try again.');
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
}

/** Wraps a handler: same-site only, throttled, and errors always come back as JSON. */
export function route(handler, { limit = 40 } = {}) {
  const hits = new Map();
  return async (request) => {
    try {
      if (request.headers.get('sec-fetch-site') === 'cross-site') throw new ApiError(403, 'forbidden', 'This API only serves the Luxora site.');
      throttle(hits, request, limit);
      return await handler(request);
    } catch (error) {
      if (error instanceof ApiError) return json({ error: { code: error.code, message: error.message } }, error.status);
      console.error(error?.name, error?.message);
      return json({ error: { code: 'server_error', message: 'Something went wrong on our side. Try again in a moment.' } }, 500);
    }
  };
}

export async function readBody(request) {
  const text = await request.text();
  if (text.length > 10_000) throw new ApiError(413, 'bad_request', 'That request is too large.');
  try { const body = JSON.parse(text); if (body && typeof body === 'object') return body; } catch { /* handled below */ }
  throw new ApiError(400, 'bad_request', 'The request could not be read.');
}

export function number(value, min, max, name) {
  const n = Number(value);
  if (value === null || value === '' || !Number.isFinite(n) || n < min || n > max) throw new ApiError(400, 'bad_request', `${name} is missing or out of range.`);
  return n;
}

export const text = (value, max) => (typeof value === 'string' ? value.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');

/** fetch with a deadline, so a slow provider never hangs the page. */
export async function call(url, options = {}, ms = 12_000) {
  try {
    return await fetch(url, { ...options, signal: AbortSignal.timeout(ms) });
  } catch (error) {
    throw new ApiError(504, 'provider_down', error.name === 'TimeoutError' ? 'The places service took too long to answer. Try a smaller radius.' : 'The places service could not be reached. Try again in a moment.');
  }
}
