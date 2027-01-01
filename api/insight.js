import { CONCERNS, DURATIONS, GROOMING, SKIN_TYPES } from '../src/data/concerns.js';
import { aiReady, writeProfile } from '../server/gemini.js';
import { ApiError, json, readBody, route, text } from '../server/http.js';

const labels = (list, ids) => (Array.isArray(ids) ? list.filter((o) => ids.includes(o.value)).map((o) => o.label) : []);

// Receives chosen options and short notes. Never photos, names or location.
export const POST = route(async (request) => {
  if (!aiReady()) throw new ApiError(503, 'ai_off', 'Written profiles are not connected yet.');
  const b = await readBody(request);
  const concerns = CONCERNS.filter((c) => b.concerns?.includes?.(c.value)).map((c) => ({ concern: c.label, lasted: DURATIONS.find((d) => d.value === b.durations?.[c.value])?.label ?? 'not stated' }));
  if (!concerns.length) throw new ApiError(400, 'bad_request', 'Choose at least one concern first.');
  const professional = ['dermatologist', 'doctor soon', 'skincare professional', 'salon or self-care'].find((p) => p === b.professional) ?? 'skincare professional';
  return json({ insight: await writeProfile({
    skinType: SKIN_TYPES.find((s) => s.value === b.skinType)?.label,
    reactsEasily: b.sensitive === true,
    concerns, professional,
    grooming: labels(GROOMING, b.grooming),
    usingNow: text(b.products, 300),
    avoid: [...(Array.isArray(b.avoid) ? b.avoid.map((a) => text(a, 40)).slice(0, 10) : []), text(b.avoidNotes, 200)].filter(Boolean),
  }) });
}, { limit: 8 });
