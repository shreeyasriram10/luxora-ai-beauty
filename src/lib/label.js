// Reads an ingredient list and says what matters for this person. Fixed rules with
// their sources, so the same label always gets the same answer.
import { concernBy } from '../data/concerns.js';
import { INGREDIENTS } from '../data/ingredients.js';

export const SOURCES = {
  mercury: { label: 'US FDA on mercury in skin products', href: 'https://www.fda.gov/consumers/consumer-updates/mercury-poisoning-linked-skin-products' },
  hydroquinone: { label: 'US FDA on hydroquinone', href: 'https://fda.gov/media/161034/download' },
  steroid: { label: 'Indian study of steroid cream misuse', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5296447' },
  peel: { label: 'Mayo Clinic on salicylic acid', href: 'https://www.mayoclinic.org/drugs-supplements/salicylic-acid-topical-route/description/drg-20066030' },
  retinoid: { label: 'Mayo Clinic on tretinoin', href: 'https://www.mayoclinic.org/drugs-supplements/tretinoin-topical-route/description/drg-20066521' },
  bpo: { label: 'NHS on benzoyl peroxide', href: 'https://www.nhs.uk/medicines/benzoyl-peroxide/using-benzoyl-peroxide-with-other-medicines-and-herbal-supplements/' },
  acne: { label: 'American Academy of Dermatology on acne treatment', href: 'https://www.aad.org/public/diseases/acne/derm-treat/treat' },
  fragrance: { label: 'European Commission on fragrance allergens', href: 'https://single-market-economy.ec.europa.eu/sectors/cosmetics/cosmetic-products-specific-topics/fragrance-allergens-labelling_en' },
};

const plain = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '');
const INDEX = new Map(INGREDIENTS.flatMap((entry) => entry.names.map((n) => [plain(n), { entry, name: n }])));
const FAMILIES = INGREDIENTS.filter((e) => e.like);
const LONG = [...INDEX].filter(([k]) => k.length >= 7);

/** Edit distance, giving up once it passes `max`. */
function apart(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    let best = i;
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, next[j]);
    }
    if (best > max) return max + 1;
    row = next;
  }
  return row[b.length];
}

/** Looks up one label entry. `guess` means a letter or two was misread. */
export function identify(raw) {
  const parts = [raw, raw.replace(/\(.*?\)/g, ' '), ...raw.split(/[()/[\]]/)].map((s) => s.trim()).filter(Boolean);
  for (const p of parts) { const hit = INDEX.get(plain(p)); if (hit) return { ...hit, guess: false }; }
  for (const entry of FAMILIES) if (entry.like.test(raw)) return { entry, name: raw, guess: false };
  for (const p of parts) {
    const key = plain(p);
    if (key.length < 7) continue;
    const max = key.length >= 14 ? 2 : 1;
    let found = null;
    let best = max + 1;
    for (const [k, hit] of LONG) { const d = apart(key, k, max); if (d < best) { best = d; found = hit; } }
    if (found) return { ...found, guess: true };
  }
  return null;
}

/** A comma lost in the photo joins two ingredients. Only split when both halves are known. */
function unstick(raw) {
  const words = raw.split(' ');
  for (let k = 1; k < words.length; k += 1) {
    const pair = [words.slice(0, k).join(' '), words.slice(k).join(' ')].map((r) => ({ raw: r, match: identify(r) }));
    if (pair.every((p) => p.match)) return pair;
  }
  return null;
}

/** Splits label text into ingredients, leaving out directions and addresses. */
export function parseLabel(text) {
  let body = String(text ?? '').slice(0, 6000).replace(/\r/g, '').replace(/[|•·●▪]/g, ',').replace(/-\n\s*(?=[a-z])/g, '-');
  const start = body.search(/\b(key )?ingr?edi?ents?\b\s*[:;.\-–]?/i);
  if (start >= 0) body = body.slice(start).replace(/^\b(key )?ingr?edi?ents?\b\s*(\(.{0,20}?\))?\s*[:;.\-–]?/i, '');
  const end = body.search(/\b(directions?( for use)?|how to use|warnings?|cautions?|precautions?|mfg|mfd|manufactured|marketed by|net (wt|vol|qty|content)|batch|b\. ?no|best before|use before|expiry|exp\. ?date|store in|for external use|keep out of|customer care|m\.?r\.?p)\b/i);
  if (end > 8) body = body.slice(0, end);
  // Commas separate; a line break is usually just the text wrapping, unless there
  // are more breaks than commas, which means one ingredient per line.
  const commas = (body.match(/;|,(?!\d)/g) ?? []).length;
  const breaks = (body.trim().match(/\n+/g) ?? []).length;
  const lines = commas === 0 ? /\n+/ : breaks > commas ? /\n+|;|,(?!\d)|\.(?=\s|$)/ : /;|,(?!\d)|\.(?=\s|$)/;
  const seen = new Set();
  return body.split(lines).map((s) => s.replace(/\s+/g, ' ').replace(/^[\s*.:\-–]+|[\s*.:\-–]+$/g, '').replace(/\s*\(?\d+(\.\d+)? ?%( ?w\/w)?\)?/g, '').replace(/\s+(ip|bp|usp)$/i, '').trim())
    .filter((s) => s.length > 1 && s.length < 90 && /[a-z]{2}/i.test(s) && !seen.has(plain(s)) && seen.add(plain(s)))
    .slice(0, 90)
    .flatMap((raw) => { const match = identify(raw); return match ? [{ raw, match }] : unstick(raw) ?? [{ raw, match: null }]; });
}

const AVOID_TAGS = { Niacinamide: 'niacinamide', Ceramides: 'ceramide', Peptides: 'peptide', Squalane: 'squalane', 'AHA Blend': 'aha', 'Rosemary Peptide': 'rosemary', Fragrance: 'fragrance', 'Essential oils': 'essential-oil' };
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '');
const shown = (i) => (i.match?.guess ? i.match.name : i.raw).replace(/\s*\(.*?\)/g, '').toLowerCase().replace(/^./, (c) => c.toUpperCase());

/** What someone typed about allergies, as separate words or phrases. */
export const notesOf = (profile) => (profile.avoidNotes ?? '').split(/[,;\n]|\band\b/i).map((s) => s.trim().toLowerCase().replace(/^(allergic to|allergy to|no|avoid)\s+/, '')).filter((s) => s.length > 2);

const tagsOf = (items) => new Set(items.flatMap((i) => i.match?.entry.tags ?? []));
const withTag = (items, tag) => items.filter((i) => i.match?.entry.tags.includes(tag));

/** Pairs that ask for care, whether inside one product or across a shelf. */
export function clashes(a, b) {
  const A = tagsOf(a);
  const B = tagsOf(b);
  const pair = (x, y) => (A.has(x) && B.has(y)) || (A.has(y) && B.has(x));
  const out = [];
  if (pair('retinoid', 'aha') || pair('retinoid', 'bha')) out.push({ id: 'retinoid-acid', title: 'Vitamin A and an acid', text: 'Together they can leave skin red and peeling. Use them on different evenings, and stop both if your skin burns.', source: SOURCES.retinoid });
  if (pair('retinoid', 'retinoid')) out.push({ id: 'retinoid-twice', title: 'Two kinds of vitamin A', text: 'One is enough. Two at once adds irritation, not results.', source: SOURCES.retinoid });
  if (pair('retinoid', 'bpo')) out.push({ id: 'retinoid-bpo', title: 'Vitamin A and benzoyl peroxide', text: 'Dermatologists do prescribe these together, but the pair can irritate. If nobody prescribed it for you, ask before combining them.', source: SOURCES.acne });
  if (pair('bpo', 'bha') || pair('bpo', 'aha') || pair('bpo', 'drying')) out.push({ id: 'bpo-drying', title: 'Benzoyl peroxide and something drying', text: 'Both dry the skin. Together they can make it very sore.', source: SOURCES.bpo });
  if (pair('aha', 'bha')) out.push({ id: 'two-acids', title: 'Two exfoliating acids', text: 'Use one or the other on any one day.', source: SOURCES.peel });
  return out;
}

/** Everything worth saying about one label, most serious first. */
export function checkLabel(items, profile, shelf = []) {
  const out = [];
  const say = (level, id, title, text, source, about = []) => out.push({ level, id, title, text, source, about: about.map((i) => i.raw) });
  const names = (found) => list(found.map(shown));
  const has = (tag) => withTag(items, tag);

  let f = has('mercury');
  if (f.length) say('stop', 'mercury', 'Do not use this product', `The label lists ${names(f).toLowerCase()}. Mercury can harm your kidneys, nerves and skin, and the people you live with. Stop now, and see a doctor if you have been using it.`, SOURCES.mercury, f);
  f = has('steroid');
  if (f.length) say('stop', 'steroid', `${names(f)} is a steroid medicine`, 'Use it only if a doctor prescribed it for you, for this problem, for a set time. It is not a fairness or everyday cream. If you have used it on your face for weeks, ask a doctor how to stop.', SOURCES.steroid, f);
  f = has('hydroquinone');
  if (f.length) say('stop', 'hydroquinone', 'Hydroquinone is a medicine', 'Use it only when a doctor prescribes it. It can cause rashes and a darkening that may be permanent.', SOURCES.hydroquinone, f);
  f = has('medicine');
  if (f.length) say('stop', 'medicine', `${names(f)} ${f.length > 1 ? 'are medicines' : 'is a medicine'}`, 'Use it the way your doctor or pharmacist told you to, and tell them what else you put on your skin.', null, f);

  const avoided = new Map();
  for (const a of profile.avoid ?? []) for (const i of withTag(items, AVOID_TAGS[a])) avoided.set(i, a);
  for (const n of notesOf(profile)) {
    const meant = identify(n)?.entry;
    for (const i of items) if ((meant && i.match?.entry === meant && meant.names.length < 9) || i.raw.toLowerCase().includes(n) || i.match?.name.toLowerCase().includes(n)) avoided.set(i, n);
  }
  if (avoided.size) say('avoid', 'avoid', `Contains ${names([...avoided.keys()])}`, `You asked to avoid ${list([...new Set(avoided.values())]).toLowerCase()}.`, null, [...avoided.keys()]);

  const reactive = profile.sensitive || ['sensitivity', 'redness'].some((c) => profile.concerns?.includes(c));
  for (const c of clashes(items, items).filter((x) => x.id !== 'retinoid-twice')) say('care', c.id, c.title, c.text, c.source);
  for (const p of shelf) {
    const other = p.items ?? parseLabel(p.text);
    for (const c of clashes(items, other)) say('care', `${c.id}-${p.id}`, `${c.title}, with ${p.name}`, c.text, c.source);
  }
  f = [...has('aha'), ...has('bha'), ...has('retinoid')];
  if (reactive && f.length) say('care', 'strong', `${names(f)} can sting reactive skin`, 'Patch test for a few days, then start with one evening a week.', null, f);
  f = [...has('drying'), ...has('harsh')];
  if (reactive && f.length) say('care', 'harsh', `${names(f)} can irritate reactive skin`, 'The further down the list, the less there is.', null, f);
  f = has('fragrance').filter((i) => !avoided.has(i));
  if (f.length) say(reactive ? 'care' : 'note', 'fragrance', f.length > 1 ? `Scented, with ${f.length} fragrance ingredients` : `${names(f)} adds scent`, reactive ? 'Scent is a common trigger for reactive skin. A fragrance-free version is the safer choice.' : 'Fine for most people. Skip it if scented products have given you a rash.', SOURCES.fragrance, f);
  f = has('preservative-allergen');
  if (f.length) say(reactive ? 'care' : 'note', 'preservative', `${names(f)} is a known allergen`, 'Avoid it in anything that stays on your skin if you have had contact allergy.', null, f);
  f = has('retinoid');
  if (f.length) say('note', 'pregnancy', 'Vitamin A and pregnancy', 'Retinoids are generally not advised during pregnancy or while trying for a baby. Ask your doctor first.', null, f);
  f = [...has('aha'), ...has('retinoid')];
  if (f.length) say('note', 'sun', 'Wear sunscreen with this', 'It can make skin burn more easily. Use it in the evening and wear SPF 30 or more by day.', null, f);

  const order = { stop: 0, avoid: 1, care: 2, note: 3 };
  out.sort((x, y) => order[x.level] - order[y.level]);

  const good = (out[0]?.level === 'stop' ? [] : profile.concerns ?? []).map((c) => ({ concern: concernBy[c]?.label, by: items.filter((i) => i.match?.entry.helps.includes(c) && !avoided.has(i) && !i.match.entry.tags.some((t) => ['medicine', 'steroid', 'hydroquinone', 'mercury'].includes(t))) }))
    .filter((g) => g.concern && g.by.length).map((g) => ({ concern: g.concern, by: g.by.map(shown) }));
  return { findings: out, good, known: items.filter((i) => i.match).length, total: items.length };
}

/** One line that sums it up, never a score. */
export function verdict({ findings, total, known }, { unsure = false, avoids = true } = {}) {
  if (!total || !known) return { level: 'none', title: 'No known ingredients found' };
  const top = findings[0]?.level;
  if (top === 'stop') return { level: 'stop', title: findings.some((f) => f.id === 'mercury') ? 'Do not use this' : 'Ask a doctor about this one' };
  if (top === 'avoid') return { level: 'avoid', title: 'This has something you avoid' };
  if (top === 'care') return { level: 'care', title: 'Usable, with care' };
  if (known < total / 2) return { level: 'note', title: 'Nothing flagged, but much of it is unknown' };
  // Never a clean pass on text that was hard to read: a missed word could be the allergen.
  if (unsure) return { level: 'note', title: 'Nothing found, but check the text first' };
  return { level: 'good', title: avoids ? 'Nothing you avoid, no clashes found' : 'No clashes found' };
}
