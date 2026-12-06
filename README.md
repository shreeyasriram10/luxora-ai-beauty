# Luxora AI Beauty

Landing page and product concept for a personalised skin- and hair-care platform, with a rule-based routine builder, image-upload preview and a 3D hero. Built with React, Tailwind and React Three Fiber.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r179-000000?style=flat-square&logo=threedotjs&logoColor=white)

**Live demo:** https://luxora-ai-beauty.vercel.app/

## Overview

Skincare advice online is mostly generic, while one-to-one consultations cost a lot. Luxora is a concept for a premium beauty brand that would scan a face or hair photo, read signals like hydration, barrier health and scalp balance, and turn them into a routine and a product shelf.

This repository is the **front-end concept**: a single, highly styled marketing and product page. There is no image-analysis model or backend. Upload cards show a local preview of the chosen photo; the "skin" and "hair" readouts, testimonials and pricing are static content in `src/data/siteContent.js`.

## Features

| Section | What it does | Status |
| --- | --- | --- |
| 3D hero | Animated scene of serum bottles, cream jars, leaves and droplets built from Three.js primitives with physical materials | Working |
| Skin and hair analysis panels | Display glow, barrier, strand and scalp signals | Static sample values |
| Face / hair image upload | File picker with an in-browser preview (`URL.createObjectURL`). The image never leaves the browser | Working (no analysis) |
| Routine generator | Choose skin type, hair goal and climate to get a morning/evening routine, a weekly tip and a hair step | Working, rule-based (lookup tables in `RoutineGenerator.jsx`) |
| Product recommendations, ingredient explorer | Cards for products and active ingredients | Static content |
| Before/after slider | Range input that reveals the "after" panel | Working (illustrative text, no images) |
| Testimonials, pricing (INR tiers), FAQ accordion | Marketing sections | Static content; FAQ toggles work |
| Contact form | Name, email and message fields | UI only, not submitted anywhere |
| Scroll reveals, hover motion | GSAP (`useGsapReveal` hook) and Framer Motion | Working |

## Architecture

```mermaid
flowchart LR
    M[main.jsx] --> A[App] --> H[HomePage]
    H --> HS[Hero + HeroScene 3D]
    H --> SA[SkinAnalysis / HairAnalysis]
    H --> UP[FileUploadCard x2]
    H --> RG[RoutineGenerator]
    H --> PC[ProductCards / Ingredients / Pricing / FAQ / Contact]
    D[(siteContent.js)] --> SA
    D --> PC
```

Everything renders on one page. No router, global state or network calls.

## Tech stack

- **UI:** React 18 (JSX), Tailwind CSS 3, lucide-react icons, clsx
- **Motion and 3D:** Framer Motion, GSAP, Three.js with @react-three/fiber and @react-three/drei
- **Build:** Vite 7, PostCSS + Autoprefixer
- **Hosting:** Vercel (builds from source with the Vite preset)

## Running locally

Vite 7 needs **Node.js 20.19+ or 22.12+**.

```bash
git clone https://github.com/shreeyasriram10/luxora-ai-beauty.git
cd luxora-ai-beauty
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve dist/ locally
```

No environment variables are required.

## Project structure

```
src/
├── App.jsx
├── main.jsx
├── index.css
├── pages/HomePage.jsx         # page layout + upload, before/after, testimonials, pricing, FAQ, contact
├── components/
│   ├── Hero.jsx, HeroScene.jsx
│   ├── SkinAnalysis.jsx, HairAnalysis.jsx
│   ├── RoutineGenerator.jsx
│   ├── ProductCards.jsx
│   ├── Navbar.jsx, Footer.jsx, SectionHeader.jsx
├── data/siteContent.js        # copy, products, ingredients, pricing, FAQ
└── hooks/useGsapReveal.js
```

## Future work

- Connect the upload cards to a real analysis service (for example, a face-landmark or skin-attribute model behind an API) and feed results into the analysis panels
- Wire the contact form to an email or form backend, with validation
- Lazy-load the 3D hero; the main bundle is about 1.35 MB minified
- Replace placeholder testimonials and before/after copy with real, consented content

## Author

Built by [Shreeya S](https://github.com/shreeyasriram10).

## License

License: not yet specified.
