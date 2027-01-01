import { SKIN_TYPES } from '../data/concerns';
import { avoids } from './care';

// The routine engine. Plain rules, so every suggestion can say why it is there.

export { SKIN_TYPES };
export const HAIR_GOALS = [
  { value: 'shine', label: 'Shine', hint: 'More light, less dullness' },
  { value: 'volume', label: 'Volume', hint: 'Lift at the roots' },
  { value: 'repair', label: 'Repair', hint: 'Dry or snapping ends' },
];
export const CLIMATES = [
  { value: 'humid', label: 'Humid', hint: 'Sticky air, warm nights' },
  { value: 'dry', label: 'Dry', hint: 'Air con, desert or winter' },
  { value: 'temperate', label: 'Temperate', hint: 'Mild most of the year' },
];
export const labelOf = (list, value) => list.find((o) => o.value === value)?.label ?? value;

const routineBases = {
  dry: { morning: ['Cream cleanser', 'Barrier serum', 'Gold-finish SPF'], evening: ['Soft cleanse', 'Peptide essence', 'Velvet repair cream'] },
  balanced: { morning: ['Gentle gel cleanse', 'Glow serum', 'Silk SPF veil'], evening: ['Reset cleanse', 'Hydration mask', 'Barrier cream'] },
  combination: { morning: ['Gentle gel cleanse', 'Niacinamide serum', 'Silk SPF veil'], evening: ['Reset cleanse', 'Hydration mask', 'Gel-cream moisturizer'] },
  oily: { morning: ['Foaming cleanse', 'Niacinamide serum', 'Lightweight SPF'], evening: ['Balancing cleanse', 'Pore refine toner', 'Gel-cream moisturizer'] },
};

const STEPS = {
  'Cream cleanser': { how: 'Massage onto dry skin for 30 seconds, then rinse with lukewarm water.', why: 'Lifts overnight residue without stripping oil you need.', active: 'Squalane' },
  'Barrier serum': { how: 'Press two drops into damp skin.', why: 'Ceramides fill the gaps that let water escape.', active: 'Ceramides' },
  'Gold-finish SPF': { how: 'Two finger-lengths for face and neck, every morning.', why: 'Daily sun protection does more for even tone than any serum.' },
  'Soft cleanse': { how: 'One gentle pass. Two if you wore sunscreen or make-up.', why: 'Clears the day so what follows can reach your skin.', active: 'Squalane' },
  'Peptide essence': { how: 'Pat in with flat palms and wait a minute.', why: 'A light layer of water and peptides before cream.', active: 'Peptides' },
  'Velvet repair cream': { how: 'Warm a pea-sized amount, then press in, cheeks first.', why: 'A richer seal for skin that loses water overnight.', active: 'Ceramides' },
  'Gentle gel cleanse': { how: 'Lather in your hands, 30 seconds on skin, rinse.', why: 'Balanced skin needs very little in the morning.' },
  'Glow serum': { how: 'Three drops over face and neck, before sunscreen.', why: 'Supports an even, rested look.', active: 'Niacinamide' },
  'Silk SPF veil': { how: 'Two finger-lengths for face and neck, every morning.', why: 'Daily sun protection does more for even tone than any serum.' },
  'Reset cleanse': { how: 'One gentle pass. Two if you wore sunscreen or make-up.', why: 'Clears sunscreen, city dust and sweat.' },
  'Hydration mask': { how: 'A thin layer for ten minutes, then press in what remains.', why: 'Tops up water so cream has something to hold.', active: 'Squalane' },
  'Barrier cream': { how: 'Press a pea-sized amount into slightly damp skin.', why: 'Keeps a comfortable barrier comfortable.', active: 'Ceramides' },
  'Foaming cleanse': { how: 'Lather well, 45 seconds, mostly on the T-zone.', why: 'Removes overnight oil without a tight after-feel.' },
  'Niacinamide serum': { how: 'Two drops, pressed in from the nose outwards.', why: 'Helps steady surface oil and the look of pores.', active: 'Niacinamide' },
  'Lightweight SPF': { how: 'Two finger-lengths of a fluid or gel, every morning.', why: 'A fluid you enjoy wearing is the one you will wear.' },
  'Balancing cleanse': { how: 'One minute, then pat dry.', why: 'Oil binds sunscreen and dust. This clears both.' },
  'Pore refine toner': { how: 'Sweep across the T-zone on two or three evenings a week.', why: 'Loosens the build-up that makes pores look larger.', active: 'AHA Blend' },
  'Hydrating mist': { how: 'A light layer of plain hydration, pressed in.', why: 'Keeps the step without the ingredient you avoid. Check the label before you buy.' },
  'Plain moisturiser': { how: 'A fragrance-free moisturiser you already tolerate.', why: 'Keeps the step without the ingredient you avoid. Check the label before you buy.' },
  'Gel-cream moisturizer': { how: 'A thin layer, even on oily days.', why: 'Skipping moisture can leave oily skin tight and shinier.', active: 'Niacinamide' },
};

const step = (name, extra) => ({ id: name.toLowerCase().replace(/\W+/g, '-'), name, ...STEPS[name], ...extra });
const level = (reading, key) => reading?.metrics?.[key]?.level ?? null;

export function buildRoutine(profile, { skin, hair } = {}) {
  const { skinType, hairGoal, climate } = profile;
  const has = (c) => profile.concerns.includes(c);
  const sensitive = profile.sensitive || has('sensitivity');
  const base = routineBases[skinType] ?? routineBases.balanced;
  const morning = base.morning.map((n) => step(n));
  const evening = base.evening.map((n) => step(n));
  const changes = [];
  const change = (because, did) => changes.push({ because, did });

  const red = level(skin, 'redness') === 2;
  const gentle = sensitive || red || has('redness');

  if (red && skinType !== 'dry') {
    evening[1] = step('Barrier serum', { adjusted: true });
    change('Your last reading showed marked redness', `Barrier serum replaces ${base.evening[1].toLowerCase()} in the evening.`);
  } else if (sensitive && base.evening[1] === 'Pore refine toner') {
    evening[1] = step('Peptide essence', { adjusted: true });
    change('You told us your skin is sensitive', 'Peptide essence replaces the acid toner.');
  }
  if (level(skin, 'shine') === 2 && !morning.some((m) => m.name === 'Niacinamide serum')) {
    const tzone = skin.shinePattern === 'tzone';
    morning.splice(1, 0, step('Niacinamide serum', { adjusted: true, how: tzone ? 'One drop on the forehead, nose and chin only.' : 'Two drops, pressed in from the nose outwards.' }));
    change(`Shine was high ${tzone ? 'through your T-zone' : 'across your face'}`, 'Niacinamide serum joins the morning.');
  }
  if (level(skin, 'evenness') === 2) {
    const spf = morning.at(-1);
    morning[morning.length - 1] = { ...spf, adjusted: true, how: `${spf.how} Top up at midday.` };
    change('Your tone varied across your face', 'A midday sunscreen top-up is added. Sun deepens uneven tone fastest.');
  }

  if ((has('pigmentation') || has('dark-spots') || has('acne-marks')) && level(skin, 'evenness') !== 2) {
    const spf = morning.at(-1);
    morning[morning.length - 1] = { ...spf, adjusted: true, how: `${spf.how} Top up at midday.` };
    change('You want to care for marks or pigmentation', 'A midday sunscreen top-up is added. Sun makes marks last longer.');
  }

  const weeklyByClimate = {
    dry: { name: 'Overnight cushion', how: 'Use a rich sleeping mask twice a week to support comfort.' },
    humid: { name: 'Lighter night', how: 'Swap one evening step for a lighter texture and a scalp reset.' },
    temperate: { name: 'Polish and replenish', how: 'Balance hydration with one polish step per week for clarity.' },
  };
  const weekly = [{ id: 'weekly-climate', ...weeklyByClimate[climate], why: `Chosen for a ${climate} climate.` }];
  if (gentle && climate === 'temperate') {
    weekly[0] = { id: 'weekly-climate', name: 'Rest night', how: 'Cleanse, moisturise, nothing else.', why: 'Skips the polish while your skin is reactive.' };
  }
  if (level(skin, 'texture') === 2 && !gentle && !has('acne')) {
    weekly.push({ id: 'weekly-aha', name: 'AHA evening', how: 'One evening a week, in place of your serum. Sunscreen the next morning matters most.', why: 'Your reading showed pronounced texture.', active: 'AHA Blend', adjusted: true });
    change('Texture read as pronounced', 'One AHA evening a week is added.');
  }

  const hairByGoal = {
    shine: { name: 'Glossing oil', how: 'Add a glossing oil through the mid-lengths and ends after washing.', why: 'Flattens the surface so light reflects in a clean band.', active: 'Squalane' },
    volume: { name: 'Root lift', how: 'Use a root-lift mist and a lightweight density spray.', why: 'Lift comes from the root. Keep oils away from it.', active: 'Rosemary Peptide' },
    repair: { name: 'Bond mask', how: 'Add a bond-supporting mask and minimize heat frequency.', why: 'Worn strands need fewer hot tools before they need more product.', active: 'Peptides' },
  };
  const hairSteps = [{ id: `hair-${hairGoal}`, ...hairByGoal[hairGoal] }];
  if (level(hair, 'gloss') === 0 && hairGoal !== 'shine') {
    hairSteps.push({ id: 'hair-gloss', name: 'Two drops of oil', how: 'Smooth over the ends once hair is fully dry.', why: 'Your hair reading was matte.', active: 'Squalane', adjusted: true });
    change('Your hair reading was matte', 'A light finishing oil is added.');
  }
  if (level(hair, 'lengthShift') === 2) {
    hairSteps.push({ id: 'hair-ends', name: 'Condition the ends', how: 'Leave conditioner on the last third of your hair for five minutes at each wash.', why: 'Your ends read differently from your roots.', adjusted: true });
    change('Your ends read differently from your roots', 'A longer condition for the last third is added.');
  }

  // Anything the visitor avoids comes out, and something plain takes its place.
  const plain = { morning: 'Hydrating mist', evening: 'Plain moisturiser' };
  const clear = (steps, swap) => steps.flatMap((s) => {
    if (!avoids(profile, s.active)) return [s];
    change(`You avoid ${s.active}`, swap ? `${s.name} is replaced with something without it.` : `${s.name} is left out.`);
    return swap ? [{ ...step(swap, { adjusted: true }), id: `${s.id}-plain` }] : [];
  });
  return { morning: clear(morning, plain.morning), evening: clear(evening, plain.evening), weekly: clear(weekly), hair: clear(hairSteps), changes };
}

/** What a skin reading suggests. Only a starting point: you know your skin. */
export function suggestSkinType(reading) {
  const shine = level(reading, 'shine');
  if (shine === 2 && reading.shinePattern === 'all') return 'oily';
  if (shine === 0 && level(reading, 'texture') === 2) return 'dry';
  return null;
}

export function routineAsText(r) {
  const block = (title, steps) => [title, ...steps.map((s, i) => `${i + 1}. ${s.name}: ${s.how}`), ''].join('\n');
  return [block('Morning', r.morning), block('Evening', r.evening), block('Weekly', r.weekly), block('Hair', r.hair)].join('\n').trim();
}
