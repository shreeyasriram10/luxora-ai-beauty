// What a visitor can tell us. Shared with the API, so keep it free of React.
export const SKIN_TYPES = [
  { value: 'dry', label: 'Dry', hint: 'Feels tight after washing' },
  { value: 'balanced', label: 'Balanced', hint: 'Comfortable most days' },
  { value: 'combination', label: 'Combination', hint: 'Oily centre, drier cheeks' },
  { value: 'oily', label: 'Oily', hint: 'Shiny again by midday' },
];

// `lasting`: how long it has gone on changes who should look at it.
// `care`: who can help. `medical` needs a doctor once it persists.
export const CONCERNS = [
  { value: 'acne', label: 'Acne and breakouts', area: 'skin', care: 'medical', lasting: true, places: ['dermatologist', 'acne-clinic'], helps: ['Niacinamide'] },
  { value: 'acne-marks', label: 'Acne marks', area: 'skin', care: 'medical', lasting: true, places: ['dermatologist', 'acne-clinic'], helps: ['Niacinamide', 'AHA Blend'] },
  { value: 'pigmentation', label: 'Pigmentation', area: 'skin', care: 'medical', lasting: true, places: ['dermatologist', 'pigmentation-clinic'], helps: ['Niacinamide'] },
  { value: 'dark-spots', label: 'Dark spots', area: 'skin', care: 'medical', lasting: true, places: ['dermatologist', 'pigmentation-clinic'], helps: ['Niacinamide'] },
  { value: 'uneven-tone', label: 'Uneven tone', area: 'skin', care: 'cosmetic', places: ['facial', 'cosmetologist'], helps: ['Niacinamide', 'AHA Blend'] },
  { value: 'texture', label: 'Rough texture', area: 'skin', care: 'cosmetic', places: ['facial', 'cosmetologist'], helps: ['AHA Blend', 'Peptides'] },
  { value: 'pores', label: 'Visible pores', area: 'skin', care: 'cosmetic', places: ['facial', 'cosmetologist'], helps: ['Niacinamide'] },
  { value: 'dryness', label: 'Dryness', area: 'skin', care: 'cosmetic', places: ['facial', 'skincare-store'], helps: ['Ceramides', 'Squalane'] },
  { value: 'sensitivity', label: 'Sensitivity', area: 'skin', care: 'medical', lasting: true, places: ['dermatologist'], helps: ['Ceramides'] },
  { value: 'redness', label: 'Redness', area: 'skin', care: 'medical', lasting: true, places: ['dermatologist'], helps: ['Ceramides'] },
  { value: 'hair-fall', label: 'Hair fall or thinning', area: 'hair', care: 'medical', lasting: true, places: ['hair-scalp', 'dermatologist'], helps: ['Rosemary Peptide'] },
  { value: 'scalp', label: 'Dandruff or itchy scalp', area: 'hair', care: 'medical', lasting: true, places: ['hair-scalp', 'dermatologist'], helps: [] },
  { value: 'hair-dry', label: 'Dry or frizzy hair', area: 'hair', care: 'cosmetic', places: ['hair-treatment', 'hair-salon'], helps: ['Squalane'] },
  { value: 'hair-damage', label: 'Colour or heat damage', area: 'hair', care: 'cosmetic', places: ['hair-treatment', 'hair-salon'], helps: ['Peptides'] },
];

export const DURATIONS = [
  { value: 'new', label: 'A few weeks' },
  { value: 'months', label: 'A few months' },
  { value: 'long', label: 'Longer' },
];

export const WARNINGS = [
  { value: 'mark', label: 'A mole or mark that is changing, bleeding or not healing' },
  { value: 'painful', label: 'Painful, deep or scarring spots' },
  { value: 'spreading', label: 'A rash that is spreading, blistering or swelling' },
  { value: 'patches', label: 'Sudden bald patches' },
];

export const GROOMING = [
  { value: 'haircut', label: 'Haircut and styling', places: ['hair-salon', 'salon'] },
  { value: 'facials', label: 'Facials', places: ['facial', 'parlour'] },
  { value: 'threading', label: 'Waxing and threading', places: ['waxing', 'parlour'] },
  { value: 'nails', label: 'Nails', places: ['nail-studio'] },
  { value: 'makeup', label: 'Makeup', places: ['makeup-studio'] },
  { value: 'bridal', label: 'Bridal', places: ['bridal', 'makeup-studio'] },
  { value: 'spa', label: 'Spa and massage', places: ['spa'] },
  { value: 'shopping', label: 'Shopping for products', places: ['beauty-store', 'skincare-store'] },
];

export const AVOIDABLE = ['Niacinamide', 'Ceramides', 'Peptides', 'Squalane', 'AHA Blend', 'Rosemary Peptide', 'Fragrance', 'Essential oils'];
export const concernBy = Object.fromEntries(CONCERNS.map((c) => [c.value, c]));
