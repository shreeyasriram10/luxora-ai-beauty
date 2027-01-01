import cream from '../assets/products/cream.webp';
import elixir from '../assets/products/elixir.webp';
import serum from '../assets/products/serum.webp';

export const navLinks = [
  { label: 'Discover', to: '/discover' },
  { label: 'Analysis', to: '/analysis' },
  { label: 'Routine', to: '/routine' },
  { label: 'Check a label', to: '/check' },
  { label: 'Dashboard', to: '/dashboard' },
];

export const productCollections = [
  {
    title: 'Celestial Radiance Serum',
    subtitle: 'Vitamin C, peptides and pearl ferment',
    note: 'Brightens dullness and smooths the look of pores.',
    price: '₹2,490',
    image: serum,
    actives: ['Peptides', 'Niacinamide'],
    suits: { evenness: 1, texture: 1 },
    when: 'Morning, before sunscreen',
  },
  {
    title: 'Velvet Barrier Cream',
    subtitle: 'Ceramides, squalane and oat lipid complex',
    note: 'Locks in moisture with a soft-focus, cloudlike finish.',
    price: '₹2,190',
    image: cream,
    actives: ['Ceramides', 'Squalane'],
    suits: { redness: 1 },
    when: 'Evening, as the last step',
  },
  {
    title: 'Silk Crown Hair Elixir',
    subtitle: 'Peptide blend, niacinamide and gloss oils',
    note: 'Polishes frizz while leaving strands weightless.',
    price: '₹2,650',
    image: elixir,
    actives: ['Rosemary Peptide', 'Squalane'],
    suits: { gloss: 0, alignment: 0, lengthShift: 1 },
    when: 'After washing, mid-lengths to ends',
  },
];

export const ingredientLibrary = [
  { name: 'Niacinamide', category: 'Barrier and tone', area: 'skin', effect: 'Helps even tone, refine the look of texture, and support hydration.', pairs: 'Works alongside almost everything.', care: 'Start every other day if your skin flushes easily.' },
  { name: 'Ceramides', category: 'Barrier repair', area: 'skin', effect: 'Reinforce the skin barrier and reduce the feeling of dryness.', pairs: 'Best over a damp layer of serum or essence.', care: 'Gentle enough for daily use on reactive skin.' },
  { name: 'Peptides', category: 'Firmness', area: 'both', effect: 'Support a plumper, more resilient appearance in skin and hair.', pairs: 'Layer under cream in the evening.', care: 'Use on a different evening from acids.' },
  { name: 'Squalane', category: 'Silk finish', area: 'both', effect: 'Softens skin and adds light-reflecting gloss to the hair fiber.', pairs: 'Seals in anything water-based.', care: 'A drop is enough. More can weigh fine hair down.' },
  { name: 'AHA Blend', category: 'Refinement', area: 'skin', effect: 'Helps lift dull surface buildup for a smoother, fresher look.', pairs: 'Follow with a plain ceramide cream.', care: 'Once a week to start, never on broken skin, and always wear sunscreen the next day.' },
  { name: 'Rosemary Peptide', category: 'Scalp care', area: 'hair', effect: 'Invigorates scalp routines while keeping the finish elegant.', pairs: 'Massage in before a lightweight conditioner.', care: 'Patch test behind the ear first.' },
];

export const pricingPlans = [
  { id: 'essential', name: 'Essential Glow', price: '₹499', cadence: 'a month', features: ['AI skin scan', 'Basic hair scan', 'Routine builder', 'Email support'] },
  { id: 'luxe', name: 'Luxe Studio', price: '₹1,299', cadence: 'a month', features: ['Everything in Essential', 'Personalized product shelf', 'Ingredient matching', 'Priority chat'], featured: true },
  { id: 'concierge', name: 'Private Concierge', price: '₹2,499', cadence: 'a month', features: ['Dedicated regimen', '1:1 beauty review', 'Weekly adjustments', 'Early product drops'] },
];

export const faqItems = [
  { question: 'How does the AI analysis work?', answer: 'A face model finds 478 points on your photo and uses them to outline your forehead, cheeks, nose, chin and under-eyes. Luxora then measures colour, brightness and fine detail inside those outlines. For hair, a second model separates hair from background and the same kind of measurement follows. Every number comes from your pixels.' },
  { question: 'Where does my photo go?', answer: 'Nowhere. The models are downloaded to your browser and run there. Your journal is saved in this browser only, and you can delete it from Profile at any time.' },
  { question: 'Where do the clinics and salons come from?', answer: 'From live map data: Google Maps when it is connected, otherwise OpenStreetMap. Each result shows its source. Luxora never invents a place, rating or phone number, and no business pays to appear.' },
  { question: 'Are the dermatologists verified?', answer: 'No. A map listing does not prove a medical qualification, and Luxora says so on every clinic. Ask for the registration number and check it on the Indian Medical Register before you book.' },
  { question: 'Do you track my location?', answer: 'No. Your browser asks first, we use your position for one search, and it is forgotten when you close the tab. You can also search by city, area or PIN code.' },
  { question: 'Is this a medical assessment?', answer: 'No. Luxora describes what a camera can see in one photo. It cannot diagnose anything. If a mark changes, or something itches, bleeds or worries you, see a dermatologist.' },
  { question: 'Why did my numbers change since yesterday?', answer: 'Light is usually the reason. Stand in the same place, at the same time of day, facing a window, with no flash. Readings taken that way are worth comparing.' },
  { question: 'Does it work on deep skin tones?', answer: 'Most measurements compare your skin with itself, for example your cheeks with your own forehead, rather than with a standard. Very dark photos are harder to read on any skin, so Luxora checks exposure first and tells you when a photo is not good enough.' },
  { question: 'Is the routine generated instantly?', answer: 'Yes. It follows a set of written rules based on your skin, hair goal, climate and latest readings, and each step says why it is there.' },
  { question: 'Can I use it on mobile?', answer: 'Yes, including taking the photo with your phone camera. The first analysis downloads the models, so use Wi-Fi if your data is limited.' },
];

export const contactTopics = [
  { value: 'question', label: 'A question about Luxora' },
  { value: 'sample', label: 'Interest in a formula' },
  { value: 'plan', label: 'Interest in a membership' },
  { value: 'problem', label: 'Something is not working' },
];
