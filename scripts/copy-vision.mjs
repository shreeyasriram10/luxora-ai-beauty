// Copies the MediaPipe and Tesseract runtimes out of node_modules so they are served
// from our own origin. No photo or label ever reaches a third-party server.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const to = join(root, 'public/vision');

mkdirSync(to, { recursive: true });
for (const file of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
  copyFileSync(join(from, file), join(to, file));
}

const ocr = join(root, 'public/ocr');
mkdirSync(ocr, { recursive: true });
copyFileSync(join(root, 'node_modules/tesseract.js/dist/worker.min.js'), join(ocr, 'worker.min.js'));
copyFileSync(join(root, 'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'), join(ocr, 'eng.traineddata.gz'));
// One build per kind of processor; the worker picks the fastest the device supports.
for (const kind of ['lstm', 'simd-lstm', 'relaxedsimd-lstm']) {
  copyFileSync(join(root, `node_modules/tesseract.js-core/tesseract-core-${kind}.wasm.js`), join(ocr, `tesseract-core-${kind}.wasm.js`));
}
