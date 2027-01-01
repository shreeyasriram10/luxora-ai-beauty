import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import localApi from './server/dev.js';

// `npm run preview` sends the same security headers as production.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url)));

export default defineConfig({
  plugins: [react(), localApi()],
  preview: {
    headers: Object.fromEntries(vercel.headers.at(-1).headers.map((h) => [h.key, h.value])),
  },
  build: {
    // three.js is its own lazy chunk, loaded after the hero photo has painted.
    chunkSizeWarningLimit: 900,
  },
});
