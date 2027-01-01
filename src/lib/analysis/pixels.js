// Pixel maths shared by the skin and hair readings. Pure functions, no DOM.

const LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i += 1) {
  const c = i / 255;
  LINEAR[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

/** sRGB ImageData -> planar CIELAB (D65). */
export function toLab({ data, width, height }) {
  const n = width * height;
  const L = new Float32Array(n);
  const a = new Float32Array(n);
  const b = new Float32Array(n);
  for (let i = 0, p = 0; i < n; i += 1, p += 4) {
    const r = LINEAR[data[p]];
    const g = LINEAR[data[p + 1]];
    const bl = LINEAR[data[p + 2]];
    const x = f((0.4124 * r + 0.3576 * g + 0.1805 * bl) / 0.95047);
    const y = f(0.2126 * r + 0.7152 * g + 0.0722 * bl);
    const z = f((0.0193 * r + 0.1192 * g + 0.9505 * bl) / 1.08883);
    L[i] = 116 * y - 16;
    a[i] = 500 * (x - y);
    b[i] = 200 * (y - z);
  }
  return { L, a, b, width, height };
}

/** Separable box blur run twice, close enough to a Gaussian and O(n). */
export function blur(src, width, height, radius) {
  const r = Math.max(1, Math.round(radius));
  let input = src;
  for (let pass = 0; pass < 2; pass += 1) {
    const tmp = new Float32Array(src.length);
    const out = new Float32Array(src.length);
    const span = 2 * r + 1;
    for (let y = 0; y < height; y += 1) {
      const row = y * width;
      let sum = 0;
      for (let k = -r; k <= r; k += 1) sum += input[row + Math.min(width - 1, Math.max(0, k))];
      for (let x = 0; x < width; x += 1) {
        tmp[row + x] = sum / span;
        sum += input[row + Math.min(width - 1, x + r + 1)] - input[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < width; x += 1) {
      let sum = 0;
      for (let k = -r; k <= r; k += 1) sum += tmp[Math.min(height - 1, Math.max(0, k)) * width + x];
      for (let y = 0; y < height; y += 1) {
        out[y * width + x] = sum / span;
        sum += tmp[Math.min(height - 1, y + r + 1) * width + x] - tmp[Math.max(0, y - r) * width + x];
      }
    }
    input = out;
  }
  return input;
}

export function pick(channel, indices) {
  const out = new Float32Array(indices.length);
  for (let i = 0; i < indices.length; i += 1) out[i] = channel[indices[i]];
  return out;
}

export function quantiles(values, qs) {
  if (!values.length) return qs.map(() => 0);
  const sorted = Float32Array.from(values).sort();
  return qs.map((q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]);
}

export const median = (values) => quantiles(values, [0.5])[0];

export function mean(values) {
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) sum += values[i];
  return values.length ? sum / values.length : 0;
}

export function deviation(values) {
  const m = mean(values);
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) sum += (values[i] - m) ** 2;
  return values.length ? Math.sqrt(sum / values.length) : 0;
}

/** Indices of pixels inside a polygon given as [x, y] pixel pairs. */
export function fillPolygon(points, width, height) {
  const ys = points.map((p) => p[1]);
  const top = Math.max(0, Math.floor(Math.min(...ys)));
  const bottom = Math.min(height - 1, Math.ceil(Math.max(...ys)));
  const out = [];
  for (let y = top; y <= bottom; y += 1) {
    const hits = [];
    for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if (yi > y !== yj > y) hits.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
    }
    hits.sort((m, n) => m - n);
    for (let k = 0; k + 1 < hits.length; k += 2) {
      const from = Math.max(0, Math.ceil(hits[k]));
      const to = Math.min(width - 1, Math.floor(hits[k + 1]));
      for (let x = from; x <= to; x += 1) out.push(y * width + x);
    }
  }
  return out;
}

/** Residual of values after removing a best-fit lighting plane. */
export function removeLightingPlane(channel, indices, width) {
  const n = indices.length;
  let sx = 0, sy = 0, sv = 0;
  for (const i of indices) { sx += i % width; sy += (i / width) | 0; sv += channel[i]; }
  const mx = sx / n, my = sy / n, mv = sv / n;
  let xx = 0, yy = 0, xy = 0, xv = 0, yv = 0;
  for (const i of indices) {
    const x = (i % width) - mx, y = ((i / width) | 0) - my, v = channel[i] - mv;
    xx += x * x; yy += y * y; xy += x * y; xv += x * v; yv += y * v;
  }
  const det = xx * yy - xy * xy || 1;
  const gx = (xv * yy - yv * xy) / det, gy = (yv * xx - xv * xy) / det;
  const out = new Float32Array(n);
  for (let k = 0; k < n; k += 1) {
    const i = indices[k];
    out[k] = channel[i] - mv - gx * ((i % width) - mx) - gy * (((i / width) | 0) - my);
  }
  return out;
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
