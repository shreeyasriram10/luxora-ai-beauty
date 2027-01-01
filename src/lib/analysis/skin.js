import { blur, clamp01, deviation, fillPolygon, mean, median, pick, quantiles, removeLightingPlane, round, toLab } from './pixels';
import { FACE_OVAL, NOT_SKIN, outline, SKIN_REGIONS } from './regions';

const MIN_FACE_PX = 200;
// Lightness shifts are mostly shadow, so colour counts for more.
const LIGHT_WEIGHT = 0.4;

/** Reading metrics: what each number is, and where low / medium / high begin. */
export const SKIN_METRICS = {
  redness: {
    label: 'Redness',
    unit: 'Δa*',
    bands: [2.5, 5.5],
    max: 9,
    levels: ['Calm', 'Some flush', 'Marked flush'],
    method: 'How much redder your cheeks and nose are than your forehead and chin, on the a* colour axis.',
  },
  shine: {
    label: 'Shine',
    unit: '%',
    bands: [4, 14],
    max: 30,
    levels: ['Matte', 'Natural sheen', 'High shine'],
    method: 'The share of measured skin where light bounces straight back: brighter and paler than the skin around it.',
  },
  evenness: {
    label: 'Tone variation',
    unit: 'ΔE',
    bands: [2.2, 4.2],
    max: 7,
    levels: ['Even', 'Slightly varied', 'Varied'],
    method: 'How far colour drifts within each patch of skin, after removing the fall-off from your light source.',
  },
  texture: {
    label: 'Visible texture',
    unit: '%',
    bands: [0.9, 1.8],
    max: 3,
    levels: ['Smooth', 'Visible', 'Pronounced'],
    method: 'Fine light-and-dark detail at pore scale on the forehead and cheeks, relative to skin brightness.',
  },
  underEye: {
    label: 'Under-eye contrast',
    unit: 'ΔL*',
    bands: [3, 7],
    max: 12,
    levels: ['Low', 'Moderate', 'High'],
    method: 'How much darker the skin under your eyes is than the cheek directly below it.',
  },
};

export function levelOf(metric, value) {
  const [lo, hi] = metric.bands;
  return value < lo ? 0 : value < hi ? 1 : 2;
}

function prepare(image, landmarks) {
  const lab = toLab(image);
  const { width, height } = image;
  const xs = FACE_OVAL.map((i) => landmarks[i][0] * width);
  const faceWidth = Math.max(...xs) - Math.min(...xs);

  const regions = {};
  for (const [key, def] of Object.entries(SKIN_REGIONS)) {
    const raw = fillPolygon(outline(def.points, landmarks, width, height, def.inset), width, height);
    // Stray hair and deep shadow sit well below the patch median: leave them out.
    const mid = median(pick(lab.L, raw));
    const kept = raw.filter((i) => lab.L[i] > mid - 16);
    regions[key] = { px: kept, total: raw.length, L: median(pick(lab.L, kept)), a: median(pick(lab.a, kept)), b: median(pick(lab.b, kept)) };
  }
  const all = Object.values(regions).flatMap((r) => r.px);
  const base = { L: median(pick(lab.L, all)), a: median(pick(lab.a, all)), b: median(pick(lab.b, all)) };
  return { lab, width, height, faceWidth, regions, base };
}

function checkPhoto(image, landmarks, ctx) {
  const { regions, lab, width, height, faceWidth } = ctx;
  const checks = [];
  const add = (id, status, title, tip) => checks.push({ id, status, title, tip });

  if (faceWidth < MIN_FACE_PX) add('size', 'fail', 'Your face is too small in the frame', 'Move closer, or crop the photo so your face fills about half of it.');
  else if (faceWidth < 320) add('size', 'warn', 'Your face is a little far away', 'Fine detail such as texture is less certain. Move closer next time.');
  else add('size', 'ok', 'Face fills the frame');

  const all = Object.values(regions).flatMap((r) => r.px);
  const brightness = median(pick(lab.L, all));
  let clipped = 0;
  for (const i of all) if (lab.L[i] > 98.5) clipped += 1;
  if (brightness < 22) add('light', 'fail', 'The photo is too dark to read', 'Face a window in daylight and turn off the flash.');
  else if (clipped / all.length > 0.12) add('light', 'warn', 'Parts of your face are blown out to white', 'Step back from the light. Shine will read higher than it is.');
  else add('light', 'ok', 'Well exposed');

  const turn = headTurn(landmarks, width);
  if (turn > 0.34) add('pose', 'warn', 'Your head is turned to one side', 'The far cheek is foreshortened, so the near cheek carries more weight.');
  else add('pose', 'ok', 'Facing the camera');

  const gap = Math.abs(regions.leftCheek.L - regions.rightCheek.L);
  if (gap > 9) add('even', 'warn', 'Light is stronger on one side', 'Turn to face your light source. Side light can look like uneven tone.');
  else add('even', 'ok', 'Light falls evenly');

  const sharp = sharpness(lab, landmarks, width, height, faceWidth);
  if (sharp < 0.9) add('focus', 'warn', 'The photo is slightly soft', 'Texture will read smoother than it is. Wipe the lens and hold still.');
  else add('focus', 'ok', 'In focus');

  return checks;
}

/** 0 when square to the camera, towards 1 in profile. */
function headTurn(landmarks, width) {
  const nose = landmarks[1][0] * width;
  const left = Math.abs(nose - landmarks[234][0] * width);
  const right = Math.abs(landmarks[454][0] * width - nose);
  return Math.abs(left - right) / (left + right);
}

// Eyes always hold hard edges, so they show focus better than skin does.
function sharpness(lab, landmarks, width, height, faceWidth) {
  const eyes = [NOT_SKIN[0], NOT_SKIN[1]].flatMap((ring) => fillPolygon(outline(ring, landmarks, width, height, 1.2), width, height));
  const r = Math.max(1, faceWidth / 300);
  const soft = blur(lab.L, width, height, r);
  return mean(eyes.map((i) => Math.abs(lab.L[i] - soft[i])));
}

// Judged against the whole face, so a cheek that is shiny all over still counts.
const isShine = (lab, i, base) => lab.L[i] > base.L + 9 && Math.hypot(lab.a[i], lab.b[i]) < Math.hypot(base.a, base.b) * 0.86;

/**
 * Measure a face. `image` is ImageData, `landmarks` is an array of [x, y]
 * in 0..1. Everything returned is computed from those pixels.
 */
export function measureSkin(image, landmarks) {
  const ctx = prepare(image, landmarks);
  const checks = checkPhoto(image, landmarks, ctx);
  const { lab, width, height, faceWidth, regions: r, base } = ctx;
  if (checks.some((c) => c.status === 'fail')) return { ok: false, checks };

  // A turned head hides one cheek. Weight each by how much of it we can see.
  const lw = r.leftCheek.px.length, rw = r.rightCheek.px.length;
  const cheek = (pickOne) => (pickOne(r.leftCheek) * lw + pickOne(r.rightCheek) * rw) / (lw + rw || 1);
  const turned = checks.some((c) => c.id === 'pose' && c.status === 'warn');
  const near = lw > rw ? 'leftCheek' : 'rightCheek';
  const cheekKeys = turned ? [near] : ['leftCheek', 'rightCheek'];

  const redness = {};
  const calm = (r.forehead.a + r.chin.a) / 2;
  for (const k of ['leftCheek', 'rightCheek', 'nose', 'forehead', 'chin']) redness[k] = r[k].a - calm;
  const rednessValue = Math.max(0, cheek((x) => x.a) * 0.6 + r.nose.a * 0.4 - calm);

  const shine = {};
  let shinePx = 0, shineTotal = 0;
  for (const k of ['forehead', 'nose', 'chin', ...cheekKeys]) {
    const hits = r[k].px.filter((i) => isShine(lab, i, base)).length;
    shine[k] = (100 * hits) / (r[k].px.length || 1);
    shinePx += hits;
    shineTotal += r[k].px.length;
  }

  const wide = Math.max(2, faceWidth / 45);
  const soft = { L: blur(lab.L, width, height, wide), a: blur(lab.a, width, height, wide), b: blur(lab.b, width, height, wide) };
  const evenness = {};
  for (const k of ['forehead', ...cheekKeys, 'chin']) {
    const px = r[k].px.filter((i) => !isShine(lab, i, base));
    if (px.length < 80) continue;
    const d = ['L', 'a', 'b'].map((c) => deviation(removeLightingPlane(soft[c], px, width)));
    evenness[k] = Math.hypot(d[0] * LIGHT_WEIGHT, d[1], d[2]);
  }

  const fine = blur(lab.L, width, height, Math.max(1, faceWidth / 260));
  const mid = blur(lab.L, width, height, Math.max(2, faceWidth / 80));
  const texture = {};
  for (const k of ['forehead', ...cheekKeys]) {
    const band = r[k].px.map((i) => Math.abs(fine[i] - mid[i]));
    const [cap] = quantiles(band, [0.95]); // ignore stray hairs
    texture[k] = (100 * mean(band.filter((v) => v <= cap))) / r[k].L;
  }

  const eyeKeys = turned ? [near === 'leftCheek' ? 'leftUnderEye' : 'rightUnderEye'] : ['leftUnderEye', 'rightUnderEye'];
  const underEye = {};
  for (const k of eyeKeys) underEye[k] = Math.max(0, r[k.startsWith('left') ? 'leftCheek' : 'rightCheek'].L - r[k].L);

  const avg = (o) => mean(Object.values(o));
  const tone = cheekKeys.map((k) => r[k]);
  const L = mean(tone.map((t) => t.L)), a = mean(tone.map((t) => t.a)), b = mean(tone.map((t) => t.b));
  const hue = (Math.atan2(b, a) * 180) / Math.PI;

  const tz = mean([shine.forehead, shine.nose, shine.chin]);
  const ck = mean(cheekKeys.map((k) => shine[k]));

  return {
    ok: true,
    checks,
    metrics: {
      redness: { value: round(rednessValue), by: redness },
      shine: { value: round((100 * shinePx) / shineTotal), by: shine },
      evenness: { value: round(avg(evenness)), by: evenness },
      texture: { value: round(avg(texture), 2), by: texture },
      underEye: { value: round(avg(underEye)), by: underEye },
    },
    tone: { L: round(L), a: round(a), b: round(b), hue: round(hue), undertone: hue > 66 ? 'Golden' : hue < 52 ? 'Rosy' : 'Neutral' },
    shinePattern: tz + ck < 8 ? 'low' : tz > ck * 1.7 ? 'tzone' : 'all',
  };
}

/** RGBA overlay for one metric, drawn only over skin. */
export function skinMap(image, landmarks, key) {
  const ctx = prepare(image, landmarks);
  const { lab, width, height, faceWidth, regions: r, base } = ctx;
  const inside = new Float32Array(width * height);
  for (const i of fillPolygon(outline(FACE_OVAL, landmarks, width, height, 0.96), width, height)) inside[i] = 1;
  for (const ring of NOT_SKIN) for (const i of fillPolygon(outline(ring, landmarks, width, height, 1.14), width, height)) inside[i] = 0;
  for (let i = 0; i < inside.length; i += 1) if (inside[i] && lab.L[i] < base.L - 30) inside[i] = 0;
  const edge = blur(inside, width, height, Math.max(1, faceWidth / 90));

  const s = Math.max(1, faceWidth / 120);
  let strength;
  let color;
  if (key === 'redness') {
    const a = blur(lab.a, width, height, s);
    const calm = (r.forehead.a + r.chin.a) / 2;
    strength = (i) => clamp01((a[i] - calm + 0.5) / 9);
    color = [176, 52, 58];
  } else if (key === 'shine') {
    const Ls = blur(lab.L, width, height, 1);
    const local = blur(lab.L, width, height, faceWidth / 6);
    const colour = Math.hypot(base.a, base.b);
    const pale = (i) => clamp01((colour * 0.98 - Math.hypot(lab.a[i], lab.b[i])) / (colour * 0.24));
    strength = (i) => 0.82 * pale(i) * clamp01((Ls[i] - Math.min(local[i], base.L) - 4) / 16);
    color = [255, 196, 88];
  } else if (key === 'texture') {
    const fine = blur(lab.L, width, height, Math.max(1, faceWidth / 260));
    const mid = blur(lab.L, width, height, Math.max(2, faceWidth / 80));
    const detail = new Float32Array(fine.length);
    for (let i = 0; i < detail.length; i += 1) detail[i] = Math.abs(fine[i] - mid[i]);
    // Hair, creases and edges are long runs of strong detail. Pores are not.
    const busy = blur(detail, width, height, faceWidth / 60);
    strength = (i) => clamp01((detail[i] - 0.7) / 3) * clamp01((2.1 - busy[i]) / 0.7);
    color = [60, 34, 22];
  } else if (key === 'underEye') {
    const mask = new Float32Array(width * height);
    for (const k of ['leftUnderEye', 'rightUnderEye']) for (const i of r[k].px) mask[i] = 1;
    const soft = blur(mask, width, height, s);
    const Ls = blur(lab.L, width, height, s);
    strength = (i) => soft[i] * clamp01(0.25 + (r[i % width < width / 2 ? 'leftCheek' : 'rightCheek'].L - Ls[i]) / 12);
    color = [92, 58, 84];
  } else {
    const wide = faceWidth / 45;
    const a = blur(lab.a, width, height, wide);
    const b = blur(lab.b, width, height, wide);
    const L = blur(lab.L, width, height, wide);
    const light = blur(lab.L, width, height, faceWidth / 5);
    strength = (i) => clamp01((Math.hypot((L[i] - light[i]) * LIGHT_WEIGHT, a[i] - base.a, b[i] - base.b) - 2) / 13);
    color = [150, 92, 44];
  }

  const out = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < edge.length; i += 1) {
    if (edge[i] < 0.02) continue;
    const p = i * 4;
    out[p] = color[0]; out[p + 1] = color[1]; out[p + 2] = color[2];
    out[p + 3] = 235 * clamp01(edge[i] * 1.4 - 0.3) * strength(i);
  }
  return { data: out, width, height };
}
