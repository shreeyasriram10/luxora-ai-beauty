import { HAIR_METRICS } from './analysis/hair';
import { levelOf, SKIN_METRICS } from './analysis/skin';

export const metricsFor = (kind) => (kind === 'hair' ? HAIR_METRICS : SKIN_METRICS);

/** Attach low / medium / high to raw measurements before saving. */
export function withLevels(kind, metrics) {
  const defs = metricsFor(kind);
  return Object.fromEntries(Object.entries(metrics).map(([k, m]) => [k, { ...m, level: levelOf(defs[k], m.value) }]));
}

const COPY = {
  redness: [
    'Your cheeks and nose sit close to the rest of your face in colour.',
    'A little more colour in the centre of your face, which is common after heat, exercise or a warm room.',
    'The centre of your face is clearly redder than your forehead and chin. If it stays that way for weeks, it is worth asking a dermatologist.',
  ],
  shine: [
    'Very little direct reflection. If your skin also feels tight, lean towards richer textures.',
    'A healthy amount of light is bouncing back.',
    'A large share of your skin is reflecting light directly. That can be oil, fresh skincare or simply a strong lamp.',
  ],
  evenness: [
    'Colour holds steady within each patch of skin.',
    'Small shifts in colour, the kind most faces have.',
    'Colour moves noticeably across your skin. Marks, freckles, sun and mixed light all contribute.',
  ],
  texture: [
    'Little fine detail shows at this distance. A soft-focus camera can do this too.',
    'Pores and fine lines are visible at a normal level.',
    'Fine detail stands out. Side light exaggerates it, so compare photos taken in the same spot.',
  ],
  underEye: [
    'The skin under your eyes is close to your cheek in brightness.',
    'Slightly darker under the eyes. Sleep, genetics and overhead light all play a part.',
    'Clearly darker under the eyes. Skincare changes this only a little; softer, lower light changes it a lot.',
  ],
  gloss: [
    'Highlights are close to the body of your hair. Texture, recent washing and flat light can all do this.',
    'Clear highlights without hard glare.',
    'Bright, distinct highlights. Light is reflecting off a smooth surface.',
  ],
  alignment: [
    'Strands run in many directions. That is how curls and coils look, and frizz too.',
    'Most strands follow their neighbours, with some movement.',
    'Strands lie closely parallel.',
  ],
  lengthShift: [
    'Brightness is steady from root to end.',
    'A gentle change along the length.',
    'Roots and ends differ clearly, which usually means colour, sun or wear.',
  ],
};

export const explain = (key, level) => COPY[key][level];

/** The one or two things most worth knowing, as sentences. */
export function summarise(reading) {
  const defs = metricsFor(reading.kind);
  const high = Object.entries(reading.metrics).filter(([, m]) => m.level === 2).map(([k]) => keep(defs[k].label.toLowerCase()));
  const low = Object.entries(reading.metrics).filter(([, m]) => m.level === 0).map(([k]) => defs[k].label.toLowerCase());
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);
  if (reading.kind === 'hair') {
    return `${defs.gloss.levels[reading.metrics.gloss.level]}, ${defs.alignment.levels[reading.metrics.alignment.level].toLowerCase()}`;
  }
  if (high.length) return `${cap(list(high.slice(0, 2)))} stood out`;
  if (low.length >= 3) return 'Calm and even throughout';
  return 'Nothing out of the ordinary';
}
// Word joiners stop a headline breaking inside "under-eye".
const keep = (s) => s.replace('-', '\u2060-\u2060');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
