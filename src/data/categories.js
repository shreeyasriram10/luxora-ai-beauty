// Every kind of place Luxora can look for. Shared by the browser and the API.
// `google` is the text query sent to Places. `osm` lists OpenStreetMap tag filters.
// `medical` marks places where a doctor should be the one to assess you.
const clinic = '["amenity"~"^(clinic|doctors|hospital)$"]';
const beauty = '["shop"~"^(beauty|hairdresser|cosmetics|massage)$"]';
const named = (words, kind = '') => `${kind}["name"~"${words}",i]`;
const derm = ['["healthcare:speciality"~"dermatology",i]', named('dermat|skin (clinic|care|hospital|cent)', clinic), named('dermat|skin (clinic|hospital)', '["healthcare"]')];

export const GROUPS = [
  { id: 'skincare', label: 'Professional skincare', google: 'dermatologist or skin clinic' },
  { id: 'beauty', label: 'Beauty and grooming', google: 'beauty salon or parlour' },
  { id: 'specialist', label: 'Specialised care', google: 'skin and hair treatment clinic' },
  { id: 'shops', label: 'Shops', google: 'cosmetics and skincare store' },
];

export const CATEGORIES = [
  { id: 'dermatologist', group: 'skincare', label: 'Dermatologists', google: 'dermatologist', medical: true, osm: derm },
  { id: 'cosmetologist', group: 'skincare', label: 'Cosmetologists', google: 'cosmetologist', osm: [named('cosmetolog')] },
  { id: 'skin-clinic', group: 'skincare', label: 'Skin clinics', google: 'skin clinic', medical: true, osm: derm },
  { id: 'aesthetic-clinic', group: 'skincare', label: 'Aesthetic clinics', google: 'aesthetic clinic', osm: [named('aesthetic|esthetic|cosmetic (clinic|surg)')] },
  { id: 'cosmetic-dermatology', group: 'skincare', label: 'Cosmetic dermatology', google: 'cosmetic dermatology centre', medical: true, osm: [named('cosmetic.*derm|derm.*cosmetic|cosmo.*derm'), ...derm.slice(0, 1)] },
  { id: 'skincare-consultant', group: 'skincare', label: 'Skincare consultants', google: 'skincare consultant', osm: ['["shop"="beauty"]["beauty"~"skin_care|cosmetics",i]', named('skin ?care', beauty)] },

  { id: 'parlour', group: 'beauty', label: 'Beauty parlours', google: 'beauty parlour', osm: ['["shop"="beauty"]'] },
  { id: 'salon', group: 'beauty', label: 'Premium salons', google: 'premium unisex salon', osm: [named('salon|studio|lounge', beauty)] },
  { id: 'hair-salon', group: 'beauty', label: 'Hair salons', google: 'hair salon', osm: ['["shop"="hairdresser"]'] },
  { id: 'makeup-studio', group: 'beauty', label: 'Makeup studios', google: 'makeup studio', osm: [named('make ?-?up'), '["beauty"~"make_?up",i]'] },
  { id: 'nail-studio', group: 'beauty', label: 'Nail studios', google: 'nail studio', osm: ['["beauty"~"nails",i]', named('\\\\bnails?\\\\b', beauty)] },
  { id: 'bridal', group: 'beauty', label: 'Bridal makeup', google: 'bridal makeup artist', osm: [named('bridal|bride', beauty)] },
  { id: 'hair-treatment', group: 'beauty', label: 'Hair treatments', google: 'hair spa and hair treatment centre', osm: [named('hair (spa|treat|care|studio)')] },
  { id: 'facial', group: 'beauty', label: 'Facials', google: 'facial and skincare centre', osm: [named('facial|skin ?care', beauty), '["beauty"~"skin_care|facial",i]'] },
  { id: 'spa', group: 'beauty', label: 'Spas', google: 'day spa', osm: ['["leisure"="spa"]', '["amenity"="spa"]', '["shop"="massage"]', '["beauty"~"spa",i]'] },
  { id: 'waxing', group: 'beauty', label: 'Waxing and threading', google: 'waxing and threading salon', osm: ['["beauty"~"waxing|threading|hair_removal",i]', named('threading|waxing')] },

  { id: 'acne-clinic', group: 'specialist', label: 'Acne treatment', google: 'acne treatment clinic', medical: true, osm: [named('acne'), ...derm] },
  { id: 'pigmentation-clinic', group: 'specialist', label: 'Pigmentation treatment', google: 'pigmentation treatment clinic', medical: true, osm: [named('pigment'), ...derm] },
  { id: 'hair-scalp', group: 'specialist', label: 'Hair and scalp specialists', google: 'hair and scalp specialist trichologist', medical: true, osm: [named('tricho|scalp|hair (clinic|transplant|loss)'), ...derm.slice(0, 1)] },
  { id: 'laser', group: 'specialist', label: 'Laser centres', google: 'laser skin treatment centre', medical: true, osm: [named('laser.*(skin|hair|clinic)|(skin|hair).*laser')] },
  { id: 'aesthetic-centre', group: 'specialist', label: 'Aesthetic treatment centres', google: 'aesthetic treatment centre', osm: [named('aesthetic|esthetic')] },

  { id: 'beauty-store', group: 'shops', label: 'Beauty stores', google: 'beauty product store', osm: ['["shop"~"^(cosmetics|perfumery)$"]'] },
  { id: 'skincare-store', group: 'shops', label: 'Skincare stores', google: 'skincare store', osm: ['["shop"="cosmetics"]', named('skin ?care|body shop|forest essentials|kama ayurveda', '["shop"]')] },
  { id: 'cosmetic-shop', group: 'shops', label: 'Cosmetic shops', google: 'cosmetics shop', osm: ['["shop"="cosmetics"]'] },
  { id: 'makeup-store', group: 'shops', label: 'Makeup stores', google: 'makeup store', osm: ['["shop"="cosmetics"]'] },
  { id: 'pro-supply', group: 'shops', label: 'Professional supplies', google: 'professional salon and beauty supply shop', osm: ['["shop"="hairdresser_supply"]', named('beauty (supply|supplies)|salon (supply|supplies)')] },
];

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const groupById = Object.fromEntries(GROUPS.map((g) => [g.id, g]));
export const RADII = [2, 5, 10, 20, 50];
