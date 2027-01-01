// Loads the on-device models. Both the runtime and the weights are served from
// this site, so a photo is never sent anywhere.
//
// @mediapipe/tasks-vision is pinned to 0.10.35 on purpose. From 1.x it sends
// usage metrics to Google, which would break the promise made on the homepage.
// The connect-src rule in vercel.json blocks that as a second line of defence.
const base = import.meta.env.BASE_URL;
let fileset;
let faceModel;
let hairModel;

async function runtime() {
  const vision = await import('@mediapipe/tasks-vision');
  fileset ??= vision.FilesetResolver.forVisionTasks(`${base}vision`);
  return { vision, files: await fileset.catch((e) => { fileset = undefined; throw e; }) };
}

const retryable = (promise, reset) => promise.catch((e) => { reset(); throw e; });

export function loadFaceModel() {
  faceModel ??= retryable(
    runtime().then(({ vision, files }) =>
      vision.FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: `${base}models/face_landmarker.task`, delegate: 'CPU' },
        runningMode: 'IMAGE',
        numFaces: 2,
      }),
    ),
    () => { faceModel = undefined; },
  );
  return faceModel;
}

export function loadHairModel() {
  hairModel ??= retryable(
    runtime().then(({ vision, files }) =>
      vision.ImageSegmenter.createFromOptions(files, {
        baseOptions: { modelAssetPath: `${base}models/hair_segmenter.tflite`, delegate: 'CPU' },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      }),
    ),
    () => { hairModel = undefined; },
  );
  return hairModel;
}

/** Returns every face found, each as [[x, y], ...] in 0..1. */
export async function findFaces(canvas) {
  const model = await loadFaceModel();
  const round4 = (v) => Math.round(v * 1e4) / 1e4;
  return model.detect(canvas).faceLandmarks.map((face) => face.map((p) => [round4(p.x), round4(p.y)]));
}

/** Hair mask at canvas resolution, one float per pixel. */
export async function findHair(canvas) {
  const model = await loadHairModel();
  const result = model.segment(canvas);
  const mask = result.confidenceMasks[1] ?? result.confidenceMasks[0];
  const src = mask.getAsFloat32Array();
  const { width, height } = canvas;
  let out;
  if (mask.width === width && mask.height === height) out = Float32Array.from(src);
  else {
    out = new Float32Array(width * height);
    for (let y = 0; y < height; y += 1) {
      const sy = Math.min(mask.height - 1, Math.floor((y * mask.height) / height));
      for (let x = 0; x < width; x += 1) out[y * width + x] = src[sy * mask.width + Math.min(mask.width - 1, Math.floor((x * mask.width) / width))];
    }
  }
  result.close();
  return out;
}
