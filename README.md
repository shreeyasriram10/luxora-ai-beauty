# Luxora AI Beauty

Skin and hair readings from one photo, made entirely in the browser, and a routine that explains every step it suggests.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r179-000000?style=flat-square&logo=threedotjs&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-on--device-0097A7?style=flat-square)

**Live demo:** https://luxora-ai-beauty.vercel.app/

## What it does

| Page | What happens there |
| --- | --- |
| `/` | A WebGL glass lens over a portrait, and a sample reading computed live with the same code your own photo goes through |
| `/analysis` | Upload, paste, drop or take a photo of your face or hair. The photo is checked first and refused, with a reason, if it cannot be read |
| `/reading/:id` | Each measurement with its map, its value per area, what it means, how far to trust it, and what it changes in the routine |
| `/routine` | Rule-based morning, evening, weekly and hair steps, adjusted by your latest readings |
| `/formulas` | Concept products and an ingredient explorer |
| `/journal` | Trends, today's checklist, past readings, a side-by-side comparison of two of your photos, saved items |
| `/profile` | Preferences, reduced motion, export and delete |
| `/contact` | Opens a pre-filled GitHub issue, or your mail app if `VITE_CONTACT_EMAIL` is set |

## How the analysis works

```mermaid
flowchart LR
    P[Photo] --> C{Face or hair?}
    C -->|face| F[MediaPipe Face Landmarker<br/>478 points] --> R[7 skin patches]
    C -->|hair| H[MediaPipe Hair Segmenter<br/>mask] --> HM[Hair pixels]
    R --> Q{Good enough?<br/>size, light, pose, focus}
    HM --> Q
    Q -->|no| X[Say why, save nothing]
    Q -->|yes| M[Measure in CIELAB] --> J[(Journal in localStorage)] --> RT[Routine rules]
```

The models only *locate* skin and hair. The measurements are plain image maths in `src/lib/analysis`, so each one can be explained:

| Measurement | Method |
| --- | --- |
| Redness | a* of cheeks and nose minus a* of forehead and chin |
| Shine | Share of skin that is brighter and less saturated than the face's median |
| Tone variation | Spread of L\*a\*b\* within each patch after removing a fitted lighting plane |
| Visible texture | Band-passed lightness at pore scale, relative to skin brightness |
| Under-eye contrast | Cheek L* minus under-eye L* |
| Gloss | 96th percentile minus median L* inside the hair mask |
| Strand alignment | Structure-tensor coherence, weighted by edge energy |
| Root-to-end shift | Difference in median L* between the top and bottom third of the hair |

**Limits.** Low, medium and high are Luxora's own bands. They have not been clinically validated. Lighting can move the numbers more than skin does, and only a small number of photos have been used to tune them. This is not a medical tool.

### Privacy

Photos are processed on the device and never uploaded. The runtime and models are served from this site.

`@mediapipe/tasks-vision` is **pinned to 0.10.35**: versions from 1.x send usage metrics to Google. A `connect-src` policy in `vercel.json` blocks that as a second safeguard. Check both before upgrading.

## Running locally

Vite 7 needs **Node.js 20.19+ or 22.12+**.

```bash
git clone https://github.com/shreeyasriram10/luxora-ai-beauty.git
cd luxora-ai-beauty
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve dist/ with the production security headers
```

`dev` and `build` first copy the MediaPipe runtime from `node_modules` to `public/vision`.

## Project structure

```
src/
├── lib/analysis/     # pixel maths, skin and hair measurements, model loading
├── lib/              # store, routine rules, insights, motion, images, photos
├── components/       # ui/ (glass controls), home/, reading/, navigation
├── pages/            # one file per route, lazy-loaded
├── data/             # product, plan, FAQ content; landmarks for the sample portrait
└── index.css         # design tokens and the glass system
scripts/product-renders/  # Three.js studio scene behind the product images
public/models/            # Google's face and hair models (Apache 2.0)
```

## Credits

- Photography from Unsplash: [Himanshu Dewangan](https://unsplash.com/@himanshudewangan), [Thalia Ruiz](https://unsplash.com/@thalia_s_ruiz), [Kelsey Curtis](https://unsplash.com/@kelseycurtis)
- Typefaces: Imbue and Hanken Grotesk, SIL Open Font License
- Models: MediaPipe Face Landmarker and Hair Segmenter, Google

## Author

Built by [Shreeya S](https://github.com/shreeyasriram10), with help.

## License

Code: [MIT](LICENSE). Photos, fonts and models keep their own licenses.
