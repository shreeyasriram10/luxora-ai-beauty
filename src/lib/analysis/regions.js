// Face-mesh landmark indices outlining each patch of skin we measure.
// "left" and "right" are as seen in the photo.
export const SKIN_REGIONS = {
  forehead: { label: 'Forehead', points: [103, 67, 109, 10, 338, 297, 332, 333, 334, 296, 336, 9, 107, 66, 105, 104], inset: 0.82 },
  leftCheek: { label: 'Left cheek', points: [116, 117, 118, 119, 100, 142, 203, 206, 207, 187, 147, 123], inset: 0.84 },
  rightCheek: { label: 'Right cheek', points: [345, 346, 347, 348, 329, 371, 423, 426, 427, 411, 376, 352], inset: 0.84 },
  nose: { label: 'Nose', points: [6, 122, 196, 3, 51, 45, 4, 275, 281, 248, 419, 351], inset: 0.9 },
  chin: { label: 'Chin', points: [83, 182, 194, 32, 140, 171, 175, 396, 369, 262, 418, 406, 313, 18], inset: 0.84 },
  leftUnderEye: { label: 'Left under-eye', points: [228, 229, 230, 231, 232, 120, 119, 118, 117], inset: 0.86 },
  rightUnderEye: { label: 'Right under-eye', points: [448, 449, 450, 451, 452, 349, 348, 347, 346], inset: 0.86 },
};

export const FACE_OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

// Cut out of the face oval so maps never colour eyes, brows or lips.
export const NOT_SKIN = [
  [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7],
  [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249],
  [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
  [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
  [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146],
];

export function outline(indices, landmarks, width, height, scale = 1) {
  const pts = indices.map((i) => [landmarks[i][0] * width, landmarks[i][1] * height]);
  if (scale === 1) return pts;
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [cx + (x - cx) * scale, cy + (y - cy) * scale]);
}
