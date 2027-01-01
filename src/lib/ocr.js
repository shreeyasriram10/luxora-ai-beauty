// Reads printed text from a photo on this device. Everything is served from /ocr.
let worker;
let report = () => {};

export async function loadReader(onProgress) {
  report = onProgress ?? report;
  worker ??= (async () => {
    const { createWorker } = await import('tesseract.js');
    const w = await createWorker('eng', 1, {
      workerPath: '/ocr/worker.min.js', corePath: '/ocr', langPath: '/ocr', workerBlobURL: false,
      logger: (m) => report(m.status === 'recognizing text' ? { stage: 'read', part: m.progress } : { stage: 'load' }),
      errorHandler: () => {},
    });
    await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '0' });
    return w;
  })().catch((e) => { worker = undefined; throw e; });
  return worker;
}

/** Grey, evened light and stretched contrast: shiny, curved packs are hard to read. */
export function prepare(source) {
  const k = Math.min(3, Math.max(1, 1800 / Math.max(source.width, source.height)));
  const c = document.createElement('canvas');
  c.width = Math.round(source.width * k);
  c.height = Math.round(source.height * k);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, c.width, c.height);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const n = c.width * c.height;
  const grey = new Float32Array(n);
  for (let i = 0; i < n; i += 1) grey[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];

  // Local average light, from coarse tiles, so a shadow or glare does not hide text.
  const T = 32;
  const tw = Math.ceil(c.width / T);
  const th = Math.ceil(c.height / T);
  const sum = new Float32Array(tw * th);
  const count = new Float32Array(tw * th);
  let whole = 0;
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) { const t = ((y / T) | 0) * tw + ((x / T) | 0); const v = grey[y * c.width + x]; sum[t] += v; count[t] += 1; whole += v; }
  const mean = (tx, ty) => { let s = 0, m = 0; for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) { const X = tx + i, Y = ty + j; if (X >= 0 && Y >= 0 && X < tw && Y < th) { s += sum[Y * tw + X]; m += count[Y * tw + X]; } } return s / m; };
  const local = Float32Array.from({ length: tw * th }, (_, i) => mean(i % tw, (i / tw) | 0));
  const at = (x, y) => {
    const fx = Math.max(0, Math.min(tw - 1, x / T - 0.5)), fy = Math.max(0, Math.min(th - 1, y / T - 0.5));
    const x0 = fx | 0, y0 = fy | 0, x1 = Math.min(tw - 1, x0 + 1), y1 = Math.min(th - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
    return (local[y0 * tw + x0] * (1 - ax) + local[y0 * tw + x1] * ax) * (1 - ay) + (local[y1 * tw + x0] * (1 - ax) + local[y1 * tw + x1] * ax) * ay;
  };
  const light = whole / n < 110; // pale print on a dark pack is turned round
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) {
    const i = y * c.width + x;
    const diff = (grey[i] - at(x, y)) * (light ? -1 : 1);
    const v = Math.max(0, Math.min(255, 205 + diff * 2.2));
    d[i * 4] = v; d[i * 4 + 1] = v; d[i * 4 + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export function turn(source) {
  const c = document.createElement('canvas');
  c.width = source.height;
  c.height = source.width;
  const ctx = c.getContext('2d');
  ctx.translate(c.width, 0);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(source, 0, 0);
  return c;
}

export async function readText(canvas, onProgress) {
  const w = await loadReader(onProgress);
  const { data } = await w.recognize(prepare(canvas));
  return { text: data.text.trim(), confidence: data.confidence };
}
