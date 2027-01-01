import { blur, clamp01, median, pick, quantiles, round, toLab } from './pixels';

export const HAIR_METRICS = {
  gloss: {
    label: 'Gloss',
    unit: 'ΔL*',
    bands: [14, 28],
    max: 45,
    levels: ['Soft matte', 'Natural sheen', 'High gloss'],
    method: 'How much brighter the highlights are than the body of your hair. Strong, clean highlights mean light is reflecting off a smooth surface.',
  },
  alignment: {
    label: 'Strand alignment',
    unit: '%',
    bands: [52, 68],
    max: 90,
    levels: ['Free-moving', 'Mostly aligned', 'Sleek'],
    method: 'How often neighbouring strands run in the same direction. Curls, coils and frizz all lower it, so compare it with your own past readings.',
  },
  lengthShift: {
    label: 'Root-to-end shift',
    unit: 'ΔL*',
    bands: [5, 12],
    max: 20,
    levels: ['Consistent', 'Gentle shift', 'Clear shift'],
    method: 'The brightness difference between the top and bottom third of your hair. Colour, sun and dryness can all lighten the ends.',
  },
};

/** Structure tensor: per-pixel strand direction agreement, 0..1, and edge energy. */
function strands(L, width, height, radius) {
  const n = width * height;
  const xx = new Float32Array(n), yy = new Float32Array(n), xy = new Float32Array(n);
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const gx = L[i + 1] - L[i - 1];
      const gy = L[i + width] - L[i - width];
      xx[i] = gx * gx; yy[i] = gy * gy; xy[i] = gx * gy;
    }
  }
  const a = blur(xx, width, height, radius), b = blur(yy, width, height, radius), c = blur(xy, width, height, radius);
  const coherence = new Float32Array(n), energy = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    energy[i] = a[i] + b[i];
    coherence[i] = energy[i] > 0.5 ? Math.hypot(a[i] - b[i], 2 * c[i]) / energy[i] : 0;
  }
  return { coherence, energy };
}

const inner = (mask, width, height) => {
  const soft = blur(mask, width, height, Math.max(2, width / 160));
  const px = [];
  for (let i = 0; i < soft.length; i += 1) if (soft[i] > 0.92) px.push(i);
  return px;
};

/** `mask` is one float per pixel: 1 where the model sees hair. */
export function measureHair(image, mask) {
  const { width, height } = image;
  const lab = toLab(image);
  const px = inner(mask, width, height);
  const coverage = px.length / (width * height);
  const checks = [];
  const add = (id, status, title, tip) => checks.push({ id, status, title, tip });

  if (coverage < 0.05) {
    add('size', 'fail', 'Not enough hair in the frame', 'Stand with your back to the camera, or move closer so hair fills at least a third of the photo.');
    return { ok: false, checks };
  }
  if (coverage < 0.15) add('size', 'warn', 'Hair is a small part of the photo', 'Move closer next time so more strands are visible.');
  else add('size', 'ok', 'Plenty of hair in view');

  const [p3, p50, p96] = quantiles(pick(lab.L, px), [0.03, 0.5, 0.96]);
  if (p96 < 14) {
    add('light', 'fail', 'The photo is too dark to read', 'Take it in daylight, facing away from the window so light falls on your hair.');
    return { ok: false, checks };
  }
  if (p50 > 90) add('light', 'warn', 'The photo is very bright', 'Highlights may be blown out, so gloss will read lower than it is.');
  else add('light', 'ok', 'Well exposed');

  const { coherence, energy } = strands(lab.L, width, height, Math.max(2, width / 200));
  let weighted = 0, weight = 0, flat = 0;
  for (const i of px) {
    const e = Math.sqrt(energy[i]);
    weighted += coherence[i] * e;
    weight += e;
    if (energy[i] < 2) flat += 1;
  }
  if (flat / px.length > 0.6) add('focus', 'warn', 'Individual strands are hard to see', 'Tap to focus on your hair and hold still. Alignment is less certain here.');
  else add('focus', 'ok', 'Strands are in focus');

  let top = Infinity, bottom = -Infinity;
  for (const i of px) { const y = (i / width) | 0; if (y < top) top = y; if (y > bottom) bottom = y; }
  const third = (bottom - top) / 3;
  const roots = median(pick(lab.L, px.filter((i) => ((i / width) | 0) < top + third)));
  const ends = median(pick(lab.L, px.filter((i) => ((i / width) | 0) > bottom - third)));

  return {
    ok: true,
    checks,
    coverage: round(coverage * 100),
    metrics: {
      gloss: { value: round(p96 - p50) },
      alignment: { value: round((100 * weighted) / (weight || 1)) },
      lengthShift: { value: round(Math.abs(ends - roots)), direction: ends > roots ? 'lighter' : 'darker' },
    },
    tone: { L: round(p50), a: round(median(pick(lab.a, px))), b: round(median(pick(lab.b, px))), shadow: round(p3), light: round(p96) },
  };
}

export function hairMap(image, mask, key) {
  const { width, height } = image;
  const lab = toLab(image);
  const soft = blur(mask, width, height, Math.max(1, width / 320));
  const px = inner(mask, width, height);
  const [p50, p98] = quantiles(pick(lab.L, px), [0.5, 0.98]);
  let strength;
  let color;
  if (key === 'gloss') {
    strength = (i) => clamp01((lab.L[i] - p50 - 5) / Math.max(8, p98 - p50 - 5));
    color = () => [255, 214, 120];
  } else if (key === 'alignment') {
    const { coherence } = strands(lab.L, width, height, Math.max(3, width / 90));
    strength = () => 0.72;
    // Blush where strands scatter, champagne where they agree.
    color = (i) => { const t = clamp01((coherence[i] - 0.25) / 0.6); return [158 + 54 * t, 62 + 106 * t, 62 + 42 * t]; };
  } else {
    const L = blur(lab.L, width, height, width / 24);
    strength = (i) => 0.25 + 0.6 * clamp01((L[i] - p50 + 8) / 26);
    color = () => [226, 178, 128];
  }
  const out = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < soft.length; i += 1) {
    if (soft[i] < 0.05) continue;
    const c = color(i), p = i * 4;
    out[p] = c[0]; out[p + 1] = c[1]; out[p + 2] = c[2];
    out[p + 3] = 225 * soft[i] * strength(i);
  }
  return { data: out, width, height };
}
