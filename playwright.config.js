import { defineConfig, devices } from '@playwright/test';

// The browser tests run the production build against tests/support/upstream.mjs, a
// stand-in for the map and AI services with invented places. No key is needed.
const base = { OVERPASS_URLS: 'http://localhost:4300/o', NOMINATIM_URL: 'http://localhost:4300/n', GOOGLE_PLACES_BASE: 'http://localhost:4300/g', GEMINI_BASE: 'http://localhost:4300/ai', GOOGLE_MAPS_API_KEY: '', GEMINI_API_KEY: '' };
const launchOptions = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) };

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4310', launchOptions, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] }, grep: /@phone/ },
  ],
  webServer: [
    { command: 'node tests/support/upstream.mjs', url: 'http://localhost:4300/log' },
    { command: 'npx vite preview --port 4310 --strictPort', url: 'http://localhost:4310', env: base },
    { command: 'npx vite preview --port 4311 --strictPort', url: 'http://localhost:4311', env: { ...base, GOOGLE_MAPS_API_KEY: 'test-key', GEMINI_API_KEY: 'test-ai' } },
  ],
});
