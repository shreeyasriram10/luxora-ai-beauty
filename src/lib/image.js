const MAX_SIDE = 1024;
const MAX_BYTES = 30 * 1024 * 1024;

export class PhotoError extends Error {}

export function loadImage(src, { cors } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (cors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new PhotoError('That file could not be opened as a photo. Try a JPG or PNG.'));
    img.src = src;
  });
}

/** Draw any image source onto a canvas no larger than `max` on its long side. */
export function toCanvas(source, max = MAX_SIDE) {
  const w = source.videoWidth || source.naturalWidth || source.width;
  const h = source.videoHeight || source.naturalHeight || source.height;
  const k = Math.min(1, max / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function fileToCanvas(file, max) {
  if (!file) throw new PhotoError('No file was selected.');
  if (file.type && !file.type.startsWith('image/')) throw new PhotoError('That is not an image. Choose a JPG or PNG photo.');
  if (file.size > MAX_BYTES) throw new PhotoError('That photo is over 30 MB. Choose a smaller copy.');
  const url = URL.createObjectURL(file);
  try {
    const canvas = toCanvas(await loadImage(url), max);
    if (Math.min(canvas.width, canvas.height) < 240) throw new PhotoError('That photo is too small to read. Use one at least 240 pixels wide.');
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const pixelsOf = (canvas) => canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);

/** Hair mask <-> small greyscale JPEG, so a reading can be reopened later. */
export function packMask(mask, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  for (let i = 0; i < mask.length; i += 1) {
    const v = mask[i] * 255;
    image.data[i * 4] = v; image.data[i * 4 + 1] = v; image.data[i * 4 + 2] = v; image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return toCanvas(canvas, 320).toDataURL('image/jpeg', 0.8);
}

export async function unpackMask(url, width, height) {
  const img = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  const mask = new Float32Array(width * height);
  for (let i = 0; i < mask.length; i += 1) mask[i] = data[i * 4] / 255;
  return mask;
}
