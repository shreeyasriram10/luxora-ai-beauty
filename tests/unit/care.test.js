import { describe, expect, it } from 'vitest';
import { buildSheet, sheetAsText } from '../../src/lib/appointment.js';
import { buildCare, helpfulIngredients } from '../../src/lib/care.js';
import { buildRoutine } from '../../src/lib/routine.js';

const person = (p) => ({ name: '', skinType: 'oily', hairGoal: 'shine', climate: 'humid', sensitive: false, concerns: [], durations: {}, warnings: [], grooming: [], products: '', avoid: [], avoidNotes: '', ...p });
const medicalPlaces = ['dermatologist', 'skin-clinic', 'acne-clinic', 'pigmentation-clinic', 'hair-scalp'];

describe('who to see', () => {
  it('sends lasting medical concerns to a doctor and never to a salon', () => {
    for (const c of ['acne', 'pigmentation', 'dark-spots', 'redness', 'sensitivity', 'hair-fall', 'scalp']) {
      const [need] = buildCare(person({ concerns: [c], durations: { [c]: 'long' } }));
      expect(need.kind, c).toBe('medical');
      expect(need.places.every((p) => medicalPlaces.includes(p)), c).toBe(true);
    }
  });
  it('puts warning signs first', () => {
    const needs = buildCare(person({ concerns: ['dryness'], warnings: ['mark'], grooming: ['facials'] }));
    expect(needs[0]).toMatchObject({ id: 'soon', urgent: true });
  });
  it('suggests nothing when nothing was said', () => expect(buildCare(person())).toEqual([]));
});

describe('the routine', () => {
  it('always ends the morning with sunscreen', () => {
    for (const skinType of ['dry', 'balanced', 'combination', 'oily']) expect(buildRoutine(person({ skinType })).morning.at(-1).name).toMatch(/SPF/);
  });
  it('never contains an ingredient the person avoids', () => {
    for (const a of ['Niacinamide', 'Ceramides', 'Squalane', 'Peptides', 'AHA Blend']) {
      const r = buildRoutine(person({ avoid: [a] }));
      expect([...r.morning, ...r.evening, ...r.weekly, ...r.hair].some((s) => s.active === a), a).toBe(false);
      expect(helpfulIngredients(person({ avoid: [a], concerns: ['acne', 'dryness', 'texture'] }))).not.toContain(a);
    }
  });
  it('leaves acids out for reactive skin', () => {
    const r = buildRoutine(person({ sensitive: true }));
    expect([...r.evening, ...r.weekly].some((s) => s.active === 'AHA Blend')).toBe(false);
  });
});

describe('the appointment sheet', () => {
  const p = person({ concerns: ['dryness', 'acne'], durations: { acne: 'long' }, warnings: ['mark'], avoid: ['Fragrance'], avoidNotes: 'latex' });
  const shelf = [{ id: '1', name: 'Night serum', text: 'Water, Retinol' }, { id: '2', name: 'Peel', text: 'Water, Glycolic Acid' }];
  it('leads with warning signs, then medical concerns', () => {
    const s = buildSheet(p, {}, shelf);
    expect(s.warnings).toHaveLength(1);
    expect(s.reasons.map((r) => r.id)).toEqual(['acne', 'dryness']);
    expect(s.questions[0]).toMatch(/examined/);
  });
  it('names strong ingredients and asks about the clash', () => {
    const s = buildSheet(p, {}, shelf);
    expect(s.using).toEqual([{ id: '1', name: 'Night serum', key: ['Retinol'] }, { id: '2', name: 'Peel', key: ['Glycolic acid'] }]);
    expect(s.questions).toContain('Is it safe to use these products together?');
  });
  it('writes the same facts as text, leaving empty parts out', () => {
    const text = sheetAsText(buildSheet(p, {}, shelf), { name: 'A', skin: 'Oily', questions: ['Q?'], notes: '', medicines: '', date: '1 January 2027' });
    expect(text).toContain('- Acne and breakouts: longer than a few months');
    expect(text).toContain('- latex');
    expect(text).not.toContain('Medicines');
  });
});
