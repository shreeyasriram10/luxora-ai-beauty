import still1200 from '../assets/hero/still-1200.webp';
import still2400 from '../assets/hero/still-2400.webp';

// Rendered for Luxora by scripts/product-renders/hero.html.
export const still = { src: still2400, srcSet: `${still1200} 1200w, ${still2400} 2400w`, ratio: 1.6, focus: [0.72, 0.62] };

// Unsplash License (free to use), resized by Unsplash's own image CDN.
const url = (id, params) => `https://images.unsplash.com/${id}?auto=format&q=78&${params}`;
const CREAM = 'photo-1585945037805-5fd82c2e60b1';
export const photos = {
  cream: { src: url(CREAM, 'w=1600'), srcSet: [800, 1200, 1600, 2200].map((w) => `${url(CREAM, `fit=max&w=${w}`)} ${w}w`).join(', ') },
};

export const credits = [{ name: 'Kelsey Curtis', href: 'https://unsplash.com/@kelseycurtis' }];
