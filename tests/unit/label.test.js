import { describe, expect, it } from 'vitest';
import { INGREDIENTS, SAMPLE_LABEL } from '../../src/data/ingredients.js';
import { checkLabel, clashes, identify, parseLabel, verdict } from '../../src/lib/label.js';

const nobody = { concerns: [], avoid: [], avoidNotes: '', sensitive: false };
const check = (text, profile = {}, shelf) => checkLabel(parseLabel(text), { ...nobody, ...profile }, shelf);
const ids = (r) => r.findings.map((f) => f.id);
const names = (text) => parseLabel(text).map((i) => i.match?.name ?? i.raw);

describe('reading a label', () => {
  it('keeps the list and drops the directions and address', () => {
    expect(names('KEY. INGREDIENTS: Aqua, Glycerin, Niacinamide. Directions: apply daily, avoid eyes. Mfg by X, Chennai')).toEqual(['Aqua', 'Glycerin', 'Niacinamide']);
  });
  it('does not split 1,2-Hexanediol or drop ingredients with a percentage', () => {
    expect(names('Water, 1,2-Hexanediol, Niacinamide 10%, Salicylic Acid (2% w/w)')).toEqual(['Water', '1,2-hexanediol', 'Niacinamide', 'Salicylic acid']);
  });
  it('joins words broken across lines and reads one-per-line lists', () => {
    expect(names('Water, Cetyl Alcohol, Alcohol\nDenat., Glycerin')).toContain('Alcohol denat');
    expect(names('Water\nGlycerin\nRetinol')).toEqual(['Water', 'Glycerin', 'Retinol']);
  });
  it('forgives a misread letter and says it is a guess', () => {
    expect(identify('Nlacinamide')).toMatchObject({ name: 'Niacinamide', guess: true });
    expect(identify('Salicyllc Acid')).toMatchObject({ name: 'Salicylic acid', guess: true });
  });
  it('separates two ingredients that lost their comma', () => {
    expect(names('Water, Dimethicong Xanthan Gum, Glycerin')).toEqual(['Water', 'Dimethicone', 'Xanthan gum', 'Glycerin']);
    expect(names('Water, Oleyl Alcohol, Glycerin')).toContain('Oleyl Alcohol');
  });
  it('does not confuse similar names', () => {
    expect(identify('Cetearyl Alcohol').entry.tags).not.toContain('drying');
    expect(identify('Alcohol Denat').entry.tags).toContain('drying');
    expect(identify('Glycine')).toBeNull();
    expect(identify('Commercial blend')).toBeNull();
  });
  it('survives empty, huge and strange input', () => {
    expect(parseLabel('')).toEqual([]);
    expect(parseLabel(null)).toEqual([]);
    expect(parseLabel('<script>alert(1)</script>, %%%%, '.repeat(900)).length).toBeLessThan(91);
    expect(verdict(check('my shopping list')).level).toBe('none');
  });
  it('has no spelling claimed by two entries', () => {
    const all = INGREDIENTS.flatMap((e) => e.names.map((n) => n.toLowerCase()));
    expect(all.filter((n, i) => all.indexOf(n) !== i)).toEqual([]);
  });
});

describe('safety', () => {
  it.each(['Calomel', 'Mercurous Chloride', 'Mercuric Iodide', 'Mercury'])('says stop for %s', (m) => {
    const r = check(`Water, ${m}, Glycerin`, { concerns: ['dryness'] });
    expect(verdict(r)).toEqual({ level: 'stop', title: 'Do not use this' });
    expect(r.good).toEqual([]);
  });
  it.each(['Clobetasol Propionate', 'Betamethasone Valerate IP', 'Mometasone Furoate', 'Hydroquinone', 'Tretinoin IP 0.025%'])('sends %s to a doctor', (m) => {
    expect(verdict(check(`${m}, Cream base`)).title).toBe('Ask a doctor about this one');
  });
  it('never recommends a medicine as useful', () => {
    expect(check('Water, Hydroquinone, Tretinoin', { concerns: ['acne', 'pigmentation'] }).good).toEqual([]);
  });
});

it('never gives a clean pass on text that was hard to read', () => {
  const r = check('Water, Glycerin');
  expect(verdict(r).level).toBe('good');
  expect(verdict(r, { unsure: true }).level).toBe('note');
  expect(verdict(r, { avoids: false }).title).toBe('No clashes found');
});

describe('what it means for a person', () => {
  it('finds everything the person avoids, scent hidden under other names included', () => {
    const r = check('Water, Parfum, Linalool, Lavandula Angustifolia Oil', { avoid: ['Fragrance'] });
    expect(r.findings[0]).toMatchObject({ level: 'avoid', about: ['Parfum', 'Linalool', 'Lavandula Angustifolia Oil'] });
  });
  it('checks allergies typed in free text', () => {
    expect(ids(check('Water, Lanolin', { avoidNotes: 'allergic to lanolin and nuts' }))).toContain('avoid');
    expect(ids(check('Water, Nlacinamide', { avoidNotes: 'niacinamide' }))).toContain('avoid');
  });
  it('does not call something useful when the person avoids it', () => {
    expect(check('Water, Niacinamide', { concerns: ['acne'], avoid: ['Niacinamide'] }).good).toEqual([]);
  });
  it('is stricter for reactive skin', () => {
    const plain = check(SAMPLE_LABEL).findings.filter((f) => f.level === 'care');
    const reactive = check(SAMPLE_LABEL, { sensitive: true }).findings.filter((f) => f.level === 'care');
    expect(plain).toHaveLength(0);
    expect(reactive.map((f) => f.id)).toEqual(expect.arrayContaining(['strong', 'fragrance']));
  });
  it('spots a clash with something already in use', () => {
    const r = check('Water, Retinol', {}, [{ id: 'a', name: 'Toner', text: SAMPLE_LABEL }]);
    expect(r.findings[0].title).toBe('Vitamin A and an acid, with Toner');
  });
  it('says dermatologists do pair retinoids with benzoyl peroxide', () => {
    const [c] = clashes(parseLabel('Water, Adapalene'), parseLabel('Water, Benzoyl Peroxide'));
    expect(c.text).toMatch(/do prescribe these together/);
  });
  it('does not warn about a product that has one vitamin A', () => {
    expect(ids(check('Water, Retinol'))).not.toContain('retinoid-twice');
  });
});
