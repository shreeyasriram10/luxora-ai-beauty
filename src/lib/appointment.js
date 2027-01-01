// Turns a profile into one page a doctor can read in a minute. It repeats what the
// person said, in their words, and never suggests what the cause might be.
import { CONCERNS, WARNINGS } from '../data/concerns.js';
import { clashes, parseLabel } from './label.js';

const lasted = { new: 'A few weeks', months: 'A few months', long: 'Longer than a few months' };
const ASK = {
  acne: ['What kind of acne is this, and how long should treatment take?'],
  'acne-marks': ['Will these marks fade alone, or do they need treatment?'],
  pigmentation: ['What is causing this pigmentation, and will it come back?'],
  'dark-spots': ['Do any of these spots need a closer look?'],
  sensitivity: ['Should I have a patch test?'],
  redness: ['What is making my skin red, and what sets it off?'],
  'hair-fall': ['Do I need blood tests to find out why my hair is falling?'],
  scalp: ['Which shampoo should I use, how often, and for how long?'],
  dryness: ['Is this plain dryness, or something like eczema?'],
};

export function buildSheet(profile, { skin } = {}, shelf = []) {
  const warnings = WARNINGS.filter((w) => profile.warnings.includes(w.value)).map((w) => w.label);
  const reasons = CONCERNS.filter((c) => profile.concerns.includes(c.value)).map((c) => ({ id: c.value, label: c.label, lasted: lasted[profile.durations[c.value]] ?? '', medical: c.care === 'medical' }))
    .sort((a, b) => b.medical - a.medical);
  const products = shelf.map((p) => ({ ...p, items: parseLabel(p.text) }));
  const strong = ['retinoid', 'aha', 'bha', 'bpo', 'steroid', 'hydroquinone', 'medicine', 'vitc'];
  const using = products.map((p) => ({ id: p.id, name: p.name, key: p.items.filter((i) => i.match?.entry.tags.some((t) => strong.includes(t))).map((i) => i.match.name).slice(0, 4) }));
  const mixes = products.some((p, i) => products.slice(i + 1).some((q) => clashes(p.items, q.items).length));

  const questions = [
    ...(warnings.length ? ['Does this need to be examined or tested now?'] : []),
    ...reasons.flatMap((r) => ASK[r.id] ?? []).slice(0, 4),
    ...(using.length || profile.products ? ['Which of my products should I stop, and which can I keep?'] : ['What simple routine should I follow?']),
    ...(mixes ? ['Is it safe to use these products together?'] : []),
    'What side effects should I watch for, and when should I call you?',
    'When will I see a change, and when should I come back?',
  ];
  const seen = skin ? Object.entries(skin.metrics).filter(([, m]) => m.level === 2).map(([k]) => ({ redness: 'redness', shine: 'shine', evenness: 'uneven tone', texture: 'visible texture', underEye: 'under-eye contrast' })[k]).filter(Boolean) : [];
  return {
    warnings, reasons, using, questions,
    typed: profile.products?.trim() ?? '',
    avoids: [...profile.avoid, profile.avoidNotes?.trim()].filter(Boolean),
    photo: skin ? { at: skin.at, seen } : null,
    empty: !warnings.length && !reasons.length,
  };
}

/** Plain text, for a message to the clinic. */
export function sheetAsText(s, { name, skin, questions, notes, medicines, date }) {
  const part = (title, lines) => (lines.length ? [title, ...lines.map((l) => `- ${l}`), ''] : []);
  return [
    `Notes for my appointment${name ? `, ${name}` : ''} (${date})`, '',
    ...part('Please look at this first', s.warnings),
    ...part('Why I am here', s.reasons.map((r) => `${r.label}${r.lasted ? `: ${r.lasted.toLowerCase()}` : ''}`)),
    ...part('My skin', [skin]),
    ...part('What I use now', [...s.using.map((u) => `${u.name}${u.key.length ? ` (${u.key.join(', ')})` : ''}`), ...(s.typed ? [s.typed] : [])]),
    ...part('Medicines and health conditions', medicines ? [medicines] : []),
    ...part('Allergies and things I avoid', s.avoids),
    ...part('My questions', questions),
    ...part('Also', notes ? [notes] : []),
  ].join('\n').trim();
}

