// Turns a profile into who to see and why. Plain rules rather than a model,
// because sending someone to the wrong professional is the costliest mistake here.
import { concernBy, CONCERNS, GROOMING, WARNINGS } from '../data/concerns.js';

const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '');
const lower = (s) => s[0].toLowerCase() + s.slice(1);
const unique = (a) => [...new Set(a)];

export const hasProfile = (p) => p.concerns.length > 0 || p.grooming.length > 0 || p.warnings.length > 0;

/** Ordered needs, most important first. Each one maps to place categories. */
export function buildCare(profile) {
  const chosen = profile.concerns.map((c) => concernBy[c]).filter(Boolean);
  const needs = [];
  const lasted = (c) => profile.durations[c.value] === 'months' || profile.durations[c.value] === 'long';
  const names = (cs) => list(cs.map((c) => lower(c.label)));

  const warnings = WARNINGS.filter((w) => profile.warnings.includes(w.value));
  if (warnings.length) {
    needs.push({
      id: 'soon', kind: 'medical', urgent: true, title: 'See a doctor soon', professional: 'doctor soon',
      why: `You mentioned ${list(warnings.map((w) => lower(w.label)))}. That needs an examination, not a product or a salon. If it is severe or you feel unwell, do not wait for an appointment.`,
      places: ['dermatologist', 'skin-clinic'], concerns: [],
    });
  }

  const medical = chosen.filter((c) => c.care === 'medical');
  const persistent = medical.filter(lasted);
  const recent = medical.filter((c) => !lasted(c));
  for (const area of ['skin', 'hair']) {
    const mine = persistent.filter((c) => c.area === area);
    if (!mine.length) continue;
    needs.push({
      id: `doctor-${area}`, kind: 'medical', professional: 'dermatologist',
      title: area === 'hair' ? 'A hair and scalp specialist' : 'A dermatologist',
      why: `Based on what you told us, a dermatologist may be the most appropriate person to ask about ${names(mine)}, since ${mine.length > 1 ? 'they have' : 'it has'} lasted for months.`,
      places: unique(mine.flatMap((c) => c.places)), concerns: mine.map((c) => c.value),
    });
  }
  if (recent.length) {
    needs.push({
      id: 'watch', kind: 'watch', professional: 'skincare professional', title: 'Gentle care first',
      why: `${names(recent)[0].toUpperCase()}${names(recent).slice(1)} ${recent.length > 1 ? 'are' : 'is'} recent. A simple routine is a fair start. If ${recent.length > 1 ? 'they are' : 'it is'} still there in 8 to 12 weeks, or getting worse, see a dermatologist.`,
      places: unique(recent.flatMap((c) => c.places)), concerns: recent.map((c) => c.value),
    });
  }

  const cosmetic = chosen.filter((c) => c.care === 'cosmetic');
  for (const area of ['skin', 'hair']) {
    const mine = cosmetic.filter((c) => c.area === area);
    if (!mine.length) continue;
    const wait = medical.length && area === 'skin';
    needs.push({
      id: `cosmetic-${area}`, kind: 'cosmetic', professional: 'skincare professional',
      title: area === 'hair' ? 'A hair treatment specialist' : 'A cosmetologist or skincare centre',
      why: `For ${names(mine)}, which ${mine.length > 1 ? 'are' : 'is'} usually a cosmetic matter.${wait ? ' Ask a dermatologist before booking facials or peels while your other concerns are active.' : ''}`,
      places: unique(mine.flatMap((c) => c.places)), concerns: mine.map((c) => c.value),
    });
  }

  const wants = GROOMING.filter((g) => profile.grooming.includes(g.value));
  if (wants.length) {
    needs.push({
      id: 'grooming', kind: 'grooming', professional: 'salon or self-care', title: 'Salons and studios you will enjoy',
      why: `For ${list(wants.map((g) => lower(g.label)))}.`,
      places: unique(wants.flatMap((g) => g.places)), concerns: [],
    });
  }
  return needs;
}

/** What the profile says, kept apart from what a photo showed. */
export function describeProfile(profile, { skin } = {}) {
  const told = CONCERNS.filter((c) => profile.concerns.includes(c.value)).map((c) => c.label);
  const seen = [];
  const level = (k) => skin?.metrics?.[k]?.level;
  if (level('redness') === 2) seen.push('marked redness across the cheeks and nose');
  if (level('shine') === 2) seen.push(skin.shinePattern === 'tzone' ? 'high shine through the T-zone' : 'high shine');
  if (level('evenness') === 2) seen.push('varied tone');
  if (level('texture') === 2) seen.push('pronounced fine texture');
  if (level('underEye') === 2) seen.push('contrast under the eyes');
  return { told, seen };
}

/** Ingredients worth a look, minus anything the visitor avoids. */
export function helpfulIngredients(profile) {
  const gentle = profile.sensitive || profile.concerns.includes('sensitivity') || profile.concerns.includes('redness');
  return unique(profile.concerns.flatMap((c) => concernBy[c]?.helps ?? [])).filter((i) => !avoids(profile, i) && !(gentle && i === 'AHA Blend'));
}

export function avoids(profile, ingredient) {
  if (!ingredient) return false;
  const first = ingredient.toLowerCase().split(' ')[0];
  return profile.avoid.includes(ingredient) || profile.avoidNotes.toLowerCase().includes(first);
}
