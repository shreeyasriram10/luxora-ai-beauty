// Google Places API (New). The key stays on the server.
// Nothing here is stored: Google allows only place IDs to be kept.
import { categoryById, groupById } from '../src/data/categories.js';
import { ApiError, call } from './http.js';

const BASE = process.env.GOOGLE_PLACES_BASE || 'https://places.googleapis.com/v1';
const key = () => process.env.GOOGLE_MAPS_API_KEY;
export const googleReady = () => Boolean(key());

const CARD = ['id', 'displayName', 'formattedAddress', 'location', 'rating', 'userRatingCount', 'nationalPhoneNumber', 'internationalPhoneNumber', 'websiteUri', 'googleMapsUri', 'currentOpeningHours.openNow', 'primaryType', 'primaryTypeDisplayName', 'types', 'businessStatus'];
const DETAIL = [...CARD, 'regularOpeningHours.weekdayDescriptions', 'photos', 'reviews'];

async function google(path, { fields, body }) {
  const res = await call(`${BASE}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key(), ...(fields ? { 'x-goog-fieldmask': fields } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.ok) return res.json();
  const detail = await res.json().catch(() => ({}));
  console.error('places', res.status, detail?.error?.status, detail?.error?.message);
  if (res.status === 404) throw new ApiError(404, 'not_found', 'Google no longer lists this place.');
  if (res.status === 429) throw new ApiError(503, 'provider_quota', 'Today’s search allowance has been used. Try again tomorrow.');
  if (res.status === 401 || res.status === 403 || /API key/i.test(detail?.error?.message ?? '')) throw new ApiError(503, 'provider_denied', 'Place search is not set up correctly yet. The site owner needs to check the Google Maps key.');
  if (res.status === 400) throw new ApiError(400, 'bad_request', 'Google could not run that search. Try different words.');
  throw new ApiError(502, 'provider_down', 'Google Maps did not answer. Try again in a moment.');
}

function card(p) {
  return {
    provider: 'google',
    id: p.id,
    name: p.displayName?.text ?? 'Unnamed place',
    lat: p.location?.latitude,
    lng: p.location?.longitude,
    address: p.formattedAddress ?? '',
    rating: p.rating ?? null,
    ratingCount: p.userRatingCount ?? 0,
    open: p.currentOpeningHours?.openNow ?? null,
    phone: p.internationalPhoneNumber ?? p.nationalPhoneNumber ?? '',
    website: p.websiteUri ?? '',
    mapsUrl: p.googleMapsUri ?? '',
    listedAs: p.primaryTypeDisplayName?.text ?? '',
    types: p.types ?? [],
    closed: p.businessStatus && p.businessStatus !== 'OPERATIONAL' ? p.businessStatus : null,
  };
}

export async function searchGoogle({ lat, lng, radius, category, group, q, openNow, pageToken }) {
  const words = q || categoryById[category]?.google || groupById[group].google;
  const dLat = radius / 111.32;
  const dLng = radius / (111.32 * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
  const data = await google('/places:searchText', {
    fields: [...CARD.map((f) => `places.${f}`), 'nextPageToken'].join(','),
    body: {
      textQuery: words,
      pageSize: 20,
      ...(openNow ? { openNow: true } : {}),
      ...(pageToken ? { pageToken } : {}),
      locationRestriction: { rectangle: {
        low: { latitude: Math.max(-90, lat - dLat), longitude: Math.max(-180, lng - dLng) },
        high: { latitude: Math.min(90, lat + dLat), longitude: Math.min(180, lng + dLng) },
      } },
    },
  });
  return { places: (data.places ?? []).filter((p) => p.businessStatus !== 'CLOSED_PERMANENTLY').map(card), next: data.nextPageToken ?? null, searchedFor: words };
}

export async function detailsGoogle(id) {
  if (!/^[\w-]{10,400}$/.test(id)) throw new ApiError(400, 'bad_request', 'That place ID is not valid.');
  const p = await google(`/places/${id}`, { fields: DETAIL.join(',') });
  return {
    ...card(p),
    hours: p.regularOpeningHours?.weekdayDescriptions ?? [],
    photos: (p.photos ?? []).slice(0, 5).map((ph) => ({
      src: `/api/places/photo?name=${encodeURIComponent(ph.name)}`,
      width: ph.widthPx, height: ph.heightPx,
      authors: (ph.authorAttributions ?? []).map((a) => ({ name: a.displayName, url: a.uri })),
      source: ph.googleMapsUri ?? '',
    })),
    reviews: (p.reviews ?? []).map((r) => ({
      author: r.authorAttribution?.displayName ?? 'Google user',
      url: r.authorAttribution?.uri ?? '',
      avatar: r.authorAttribution?.photoUri ?? '',
      rating: r.rating, when: r.relativePublishTimeDescription ?? '', text: r.text?.text ?? '', source: r.googleMapsUri ?? '',
    })),
  };
}

/** A short-lived image address. The browser loads the image from Google directly. */
export async function photoGoogle(name) {
  if (!/^places\/[\w-]{10,400}\/photos\/[\w-]{10,2000}$/.test(name)) throw new ApiError(400, 'bad_request', 'That photo is not valid.');
  const data = await google(`/${name}/media?maxWidthPx=1200&skipHttpRedirect=true`, {});
  if (!/^https:\/\/[\w.-]+\.(googleusercontent|ggpht|gstatic)\.com\//.test(data.photoUri ?? '')) throw new ApiError(502, 'provider_down', 'The photo is not available.');
  return data.photoUri;
}

export async function findAreaGoogle(q) {
  const data = await google('/places:searchText', { fields: 'places.displayName,places.formattedAddress,places.location', body: { textQuery: q, pageSize: 5 } });
  return (data.places ?? []).map((p) => ({ label: p.formattedAddress || p.displayName?.text, lat: p.location.latitude, lng: p.location.longitude }));
}
