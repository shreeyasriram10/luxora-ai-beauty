import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/assessment', '/dashboard', '/discover', '/check', '/appointment', '/privacy', '/analysis', '/routine', '/formulas', '/journal', '/profile', '/contact', '/no-such-page'];
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkqPpfDwAD1wHSmgWzKAAAAABJRU5ErkJggg==', 'base64');
const GOOGLE = 'http://localhost:4311';
const CHENNAI = { latitude: 13.03171234, longitude: 80.18171234 };

// Nothing outside this machine is contacted.
test.beforeEach(async ({ context }) => {
  await context.route((u) => u.hostname !== 'localhost' && u.protocol.startsWith('http'), (r) => r.fulfill({ body: PIXEL, contentType: 'image/png', headers: { 'access-control-allow-origin': '*' } }));
});

const answer = async (page, { concerns = ['Acne and breakouts', 'Sensitivity'], avoid = 'Fragrance' } = {}) => {
  await page.goto('/assessment');
  const next = page.getByRole('button', { name: 'Continue' });
  await page.getByRole('radio', { name: /^Oily/ }).click();
  await next.click();
  for (const c of concerns) await page.getByRole('button', { name: c, exact: true }).click();
  await next.click();
  for (const row of await page.locator('fieldset').all()) await row.getByText('Longer').click();
  for (let i = 0; i < 3; i += 1) { await next.click(); await page.waitForTimeout(400); }
  await page.getByRole('button', { name: avoid, exact: true }).click();
  await next.click();
  await page.getByRole('button', { name: 'See my profile' }).click();
  await expect(page).toHaveURL(/dashboard/);
};

test('every page opens, fits the screen and logs no errors @phone', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  for (const r of ROUTES) {
    await page.goto(r);
    await expect(page.locator('h1').first(), r).toBeVisible();
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${r} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test('no secret or test key reaches the browser files', () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(join(d, f.name)) : [join(d, f.name)]));
  const text = walk('dist').filter((f) => /\.(js|html|css)$/.test(f) && !f.includes('ocr') && !f.includes('vision')).map((f) => readFileSync(f, 'utf8')).join();
  for (const bad of ['test-key', 'test-ai', 'GOOGLE_MAPS_API_KEY', 'GEMINI_API_KEY']) expect(text.includes(`${bad}`) && !text.includes(`VITE_${bad}`), bad).toBe(false);
});

test('answers become a profile that survives a reload @phone', async ({ page }) => {
  await answer(page);
  await expect(page.getByRole('heading', { name: 'A dermatologist' })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Acne and breakouts, Sensitivity')).toBeVisible();
});

test.describe('labels', () => {
  test('reads a photo on the device and uploads nothing @phone', async ({ page }) => {
    const sent = [];
    page.on('request', (r) => { if (r.method() !== 'GET') sent.push(r.url()); });
    await page.goto('/check');
    await page.locator('input[type=file]').setInputFiles('tests/support/label.jpg');
    await page.getByRole('button', { name: 'Read the label' }).click();
    const box = page.getByLabel('Ingredients on the label');
    await expect(box).toBeVisible({ timeout: 60_000 });
    const text = (await box.inputValue()).toLowerCase();
    const wanted = ['aqua', 'glycerin', 'niacinamide', 'glycolic acid', 'panthenol', 'dimethicone', 'xanthan gum', 'phenoxyethanol', 'parfum', 'linalool'];
    expect(wanted.filter((w) => text.includes(w)).length).toBeGreaterThanOrEqual(9);
    const list = page.getByRole('region', { name: 'What it means' });
    await expect(list.getByRole('button', { name: /niacinamide/i })).toBeVisible();
    await expect(list.getByText(/eye area/i)).toHaveCount(0);
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => localStorage['luxora:v1'].includes('data:image'))).toBe(false);
  });

  test('says so when there is nothing to read', async ({ page }) => {
    await page.goto('/check');
    await page.locator('input[type=file]').setInputFiles('src/assets/products/serum.webp');
    await page.getByRole('button', { name: 'Read the label' }).click();
    await expect(page.getByRole('alert')).toContainText('No ingredient list could be read', { timeout: 60_000 });
  });

  test('warns about what this person avoids, then checks the next product against the first', async ({ page }) => {
    await answer(page);
    await page.goto('/check');
    await page.getByRole('button', { name: 'Try an example label' }).click();
    await expect(page.getByRole('heading', { name: 'This has something you avoid' })).toBeVisible();
    await page.getByLabel('Product name').fill('Glow toner');
    await page.getByRole('button', { name: 'Add to what I use' }).click();
    await page.getByRole('button', { name: 'Check another' }).click();
    await page.getByRole('button', { name: 'Type or paste it' }).click();
    await page.getByLabel('Ingredients on the label').fill('Water, Retinol, Squalane');
    await expect(page.getByText('Vitamin A and an acid, with Glow toner')).toBeVisible();
    await page.getByLabel('Ingredients on the label').fill('Water, Calomel');
    await expect(page.getByRole('heading', { name: 'Do not use this', exact: true })).toBeVisible();
    await page.goto('/dashboard');
    await expect(page.getByText('Glow toner')).toBeVisible();
  });
});

test.describe('appointment sheet', () => {
  test('asks for a concern first', async ({ page }) => {
    await page.goto('/appointment');
    await expect(page.getByRole('link', { name: 'Answer a few questions' })).toBeVisible();
  });

  test('prints on one page, without the site around it', async ({ page }) => {
    await answer(page, { concerns: ['Acne and breakouts', 'Acne marks', 'Pigmentation', 'Redness', 'Dryness', 'Hair fall or thinning'] });
    await page.getByRole('link', { name: 'Appointment sheet' }).first().click();
    await page.getByLabel('Name on the sheet').fill('Test Person');
    await page.getByLabel('Medicines and health conditions').fill('Iron tablets, one a day');
    await page.getByLabel('Your own question').fill('Can I swim?');
    await page.getByRole('button', { name: 'Add question' }).click();
    await page.getByLabel('Anything else').fill('Worse in summer, and after threading.');
    const sheet = page.getByRole('article', { name: 'Your appointment sheet' });
    for (const t of ['Test Person', 'Iron tablets, one a day', 'Can I swim?', 'Worse in summer', 'Fragrance']) await expect(sheet).toContainText(t);
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByRole('contentinfo')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Appointment sheet', level: 1 })).toBeHidden();
    const pdf = await page.pdf({ preferCSSPageSize: true });
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
    expect(await page.evaluate(() => localStorage['luxora:v1'].includes('Iron tablets'))).toBe(false);
  });
});

test.describe('discover', () => {
  const places = (page) => page.locator('article h3');

  test('works by PIN code when location is refused @phone', async ({ page }) => {
    await page.addInitScript(() => { navigator.geolocation.getCurrentPosition = (_, no) => no({ code: 1 }); });
    await page.goto('/discover');
    await page.getByRole('button', { name: 'Use my location' }).click();
    await expect(page.getByRole('alert')).toContainText('Location is switched off');
    await page.getByLabel('Or search for a place').fill('600089');
    await page.keyboard.press('Enter');
    await expect(places(page).first()).toHaveText('Test Derma Clinic');
    await page.getByRole('button', { name: 'Beauty and grooming' }).click();
    await expect(places(page)).toHaveText(['Test Parlour', 'Test Hair']);
    await expect(page.locator('.map-pin')).toHaveCount(2);
  });

  test('sorts by rating without letting one review win, and stores no location', async ({ browser }) => {
    const context = await browser.newContext({ permissions: ['geolocation'], geolocation: CHENNAI, baseURL: GOOGLE });
    await context.route((u) => u.hostname !== 'localhost' && u.protocol.startsWith('http'), (r) => r.fulfill({ body: PIXEL, contentType: 'image/png' }));
    const page = await context.newPage();
    await page.goto('/discover');
    await page.getByRole('button', { name: 'Use my location' }).click();
    await expect(places(page).first()).toBeVisible();
    await page.getByLabel('Sort by').selectOption('rating');
    await expect(places(page).first()).not.toHaveText('Test One Review Clinic');
    await expect(places(page).filter({ hasText: 'Too Far' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Dermatologists' }).click();
    await expect(places(page).first()).toBeVisible();
    await expect(places(page).filter({ hasText: 'Test Glow Salon' })).toHaveCount(0);
    expect(await page.evaluate(() => localStorage['luxora:v1'])).not.toContain('13.03');
    await context.close();
  });

  test('says when nothing is found', async ({ page }) => {
    await page.goto('/discover');
    await page.getByLabel('Or search for a place').fill('600089');
    await page.keyboard.press('Enter');
    await expect(places(page).first()).toBeVisible();
    await page.getByRole('searchbox').fill('zzz');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: /Nothing found/ })).toBeVisible();
  });
});
