// Photography: Unsplash License (free to use). Served from Unsplash's image CDN,
// which resizes and picks the best format per browser.
const url = (id, params) => `https://images.unsplash.com/${id}?auto=format&q=78&${params}`;
const srcSet = (id, params, widths) => widths.map((w) => `${url(id, `${params}&w=${w}`)} ${w}w`).join(', ');

const PORTRAIT = 'photo-1747264464985-2bc2e20c739e';
const HAIR = 'photo-1596911647169-7085321c81b8';
const CREAM = 'photo-1585945037805-5fd82c2e60b1';

// Champagne grade, applied by the CDN. Measurements use the untouched original.
const GRADE = 'blend=dcae7c&bm=color&balph=45&bri=6';
const FACE_CROP = 'w=1000&h=1000&fit=facearea&facepad=2.4';

export const photos = {
  hero: { src: url(PORTRAIT, `${GRADE}&w=1800`), srcSet: srcSet(PORTRAIT, GRADE, [900, 1400, 1800, 2400]), ratio: 1.5, focus: [0.56, 0.3] },
  face: { src: url(PORTRAIT, `${GRADE}&${FACE_CROP}`), raw: url(PORTRAIT, FACE_CROP) },
  hair: { src: url(HAIR, 'w=1600'), srcSet: srcSet(HAIR, 'fit=max', [800, 1200, 1600, 2200]) },
  cream: { src: url(CREAM, 'w=1600'), srcSet: srcSet(CREAM, 'fit=max', [800, 1200, 1600, 2200]) },
};

export const credits = [
  { name: 'Himanshu Dewangan', href: 'https://unsplash.com/@himanshudewangan' },
  { name: 'Thalia Ruiz', href: 'https://unsplash.com/@thalia_s_ruiz' },
  { name: 'Kelsey Curtis', href: 'https://unsplash.com/@kelseycurtis' },
];
