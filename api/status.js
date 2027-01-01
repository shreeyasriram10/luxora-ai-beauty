import { aiReady } from '../server/gemini.js';
import { googleReady } from '../server/google.js';
import { json, route } from '../server/http.js';

/** Tells the page which services are connected. Never returns a key. */
export const GET = route(async () => json({ places: googleReady() ? 'google' : 'osm', ai: aiReady() }), { limit: 120 });
