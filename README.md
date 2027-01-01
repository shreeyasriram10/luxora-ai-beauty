# Luxora AI Beauty

Tell it what your skin and hair are doing. Luxora works out what matters, who is the right person to see, and finds real clinics, salons and shops near you. A photo is optional and never leaves your device.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r179-000000?style=flat-square&logo=threedotjs&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-on--device-0097A7?style=flat-square)

**Live demo:** https://luxora-ai-beauty.vercel.app/

## What it does

| Page | What happens there |
| --- | --- |
| `/` | A WebGL drop of liquid glass that bends the headline and an original product still life |
| `/assessment` | Skin type, concerns and how long they have lasted, warning signs, hair, grooming, current products, things to avoid |
| `/check` | Photograph an ingredient list: what you avoid, what clashes with what you already use, what suits you |
| `/appointment` | One printable page for a doctor: concerns, how long, products, allergies, questions |
| `/discover` | Nearby places in 26 categories: distance, filters, sorting, map and list. Works by location, area or PIN code |
| `/place/:provider/:id` | One place: contact, hours, directions, and a plain list of what could not be verified |
| `/dashboard` | Profile, recommendations, routine, readings, saved places and products, progress |
| `/analysis` | Upload, paste, drop or take a photo of your face or hair. The photo is checked first and refused, with a reason, if it cannot be read |
| `/reading/:id` | Each measurement with its map, its value per area, what it means, how far to trust it, and what it changes in the routine |
| `/routine` | Rule-based morning, evening, weekly and hair steps, adjusted by your latest readings |
| `/formulas` | Concept products and an ingredient explorer |
| `/journal` | Trends, today's checklist, past readings, a side-by-side comparison of two of your photos, saved items |
| `/profile` | Preferences, reduced motion, export and delete |
| `/privacy` | Privacy and terms |
| `/contact` | Opens a pre-filled GitHub issue, or your mail app if `VITE_CONTACT_EMAIL` is set |

## Finding places

```mermaid
flowchart LR
    B[Browser<br/>position rounded to about 100 m] -->|POST| A[Vercel Functions /api]
    A -->|GOOGLE_MAPS_API_KEY set| G[Google Places API New]
    A -->|no key| O[OpenStreetMap<br/>Overpass and Nominatim]
    G --> A
    O --> A
    A --> S[Exact distance, filters and ranking<br/>in the browser]
```

- **No key needed to start.** OpenStreetMap gives real places with no ratings, and the page says so. Coverage depends on volunteers. It uses two free public servers whose rules allow apps, with no uptime promise, so connect Google before real traffic.
- **Nothing is invented.** A missing phone number, rating or opening time is shown as not listed.
- **Best match** combines the kind of care, the name, distance and a weighted rating: each place starts with 40 imaginary ratings of 4.0, so one 5-star review cannot win.
- **Doctor or salon** is decided by fixed rules in `src/lib/care.js`, not by AI. A salon or shop is left out of medical searches.
- **Location** is asked for once, when pressed, kept in memory only, and gone on reload.

### Connecting the services

Everything is optional. Copy `.env.example` to `.env.local`, or add the variables in Vercel under Settings > Environment Variables, then redeploy.

| Variable | Where it is used | What it adds |
| --- | --- | --- |
| `GOOGLE_MAPS_API_KEY` | Server | Ratings, reviews, photos, live opening status |
| `VITE_GOOGLE_MAPS_BROWSER_KEY` | Browser | The map beside Google results. Google's terms do not allow them on another map |
| `VITE_GOOGLE_MAPS_MAP_ID` | Browser | Your own map style |
| `GEMINI_API_KEY` | Server | "Put this into words" on the dashboard |
| `GEMINI_MODEL` | Server | Defaults to `gemini-3.8-flash` |
| `VITE_CONTACT_EMAIL` | Browser | Email as a contact option |

1. In Google Cloud, create a project and turn on billing. Set a budget alert and a daily quota.
2. Enable **Places API (New)**. Create a key and restrict it to that API. This is `GOOGLE_MAPS_API_KEY`. Never give it a `VITE_` prefix.
3. Enable **Maps JavaScript API**. Create a second key, restricted to that API and to your website addresses. This is `VITE_GOOGLE_MAPS_BROWSER_KEY`.
4. For Gemini, create a key in Google AI Studio.

Ratings, phone numbers and hours are billed at Google's Enterprise rate, and reviews one level higher, so reviews are only requested when someone opens a place. The rate limit in `server/http.js` is per server instance; add a Vercel Firewall rule before heavy traffic.

## Checking a label

The photo is straightened in light and contrast, then read by [Tesseract](https://github.com/naptha/tesseract.js) inside the browser. It is never uploaded or saved. The text is split into ingredients, each one is looked up in `src/data/ingredients.js` with allowance for a misread letter, and the rules in `src/lib/label.js` say what matters for this person. The same label always gets the same answer.

- Mercury, steroid creams and hydroquinone come first, whatever else is on the label.
- Warnings link to their source: the US FDA, the NHS, Mayo Clinic, the American Academy of Dermatology or the European Commission.
- There is no score. Unknown ingredients are shown as unknown.
- **Limits.** English labels only. Curved bottles and glare lose words, so the page asks you to compare the text with the pack. A label never shows how much of an ingredient is inside.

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

Photos are processed on the device and never uploaded, and only after you agree. The runtime and models are served from this site. Answers, readings and saved places stay in this browser. For a Google place only its ID is saved, as Google's terms require.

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

`dev` and `build` first copy the MediaPipe and Tesseract runtimes from `node_modules` to `public/vision` and `public/ocr`.

## Tests

```bash
npm test                          # rules and server: labels, care, routine, place search
npx playwright install chromium   # once
npm run test:e2e                  # the production build in a real browser, desktop and phone
```

Browser tests use a stand-in for the map and AI services (`tests/support/upstream.mjs`, invented places), so they need no keys. GitHub runs everything on each pull request and each push to `main`.

## Project structure

```
api/                  # Vercel Functions: search, details, photo, area, insight, status
server/               # Google, OpenStreetMap and Gemini clients, limits, local dev server
src/
├── lib/analysis/     # pixel maths, skin and hair measurements, model loading
├── lib/              # store, routine rules, insights, motion, images, photos
├── components/       # ui/ (glass controls), home/, discover/, reading/, navigation
├── pages/            # one file per route, lazy-loaded
├── data/             # concerns, place categories, product, plan and FAQ content
└── index.css         # design tokens and the glass system
tests/                # unit tests, browser tests, stand-in services
scripts/product-renders/  # Three.js studio scene behind the product images
public/models/            # Google's face and hair models (Apache 2.0)
```

## Credits

- Places: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), or Google Maps when connected
- Photography from Unsplash: [Kelsey Curtis](https://unsplash.com/@kelseycurtis)
- Typefaces: Imbue and Hanken Grotesk, SIL Open Font License
- Models: MediaPipe Face Landmarker and Hair Segmenter, Google; Tesseract text reader (Apache 2.0)

## Author

Built by [Shreeya S](https://github.com/shreeyasriram10), with help.

## License

Code: [MIT](LICENSE). Photos, fonts and models keep their own licenses.
