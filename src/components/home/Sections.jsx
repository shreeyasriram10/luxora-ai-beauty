import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CircleAlert, MapPin, Plus, Sparkles, X } from 'lucide-react';
import { CATEGORIES, GROUPS } from '../../data/categories';
import { concernBy } from '../../data/concerns';
import { faqItems, pricingPlans, productCollections } from '../../data/siteContent';
import { SAMPLE_LABEL } from '../../data/ingredients';
import { buildCare } from '../../lib/care';
import { ease, Focus, Tilt } from '../../lib/motion';
import { checkLabel, parseLabel } from '../../lib/label';
import { photos } from '../../lib/photos';
import { buildRoutine, CLIMATES, SKIN_TYPES } from '../../lib/routine';
import { useStore } from '../../lib/store';
import CareNeeds from '../CareNeeds';
import RoutineSteps from '../RoutineSteps';
import Button from '../ui/Button';
import Chip from '../ui/Chip';
import Photo from '../ui/Photo';
import Price from '../ui/Price';
import { Segmented } from '../ui/Segmented';

const ASK = ['acne', 'pigmentation', 'dryness', 'pores', 'redness', 'hair-fall', 'hair-dry', 'sensitivity'].map((v) => concernBy[v]);

/** The real care engine, answering as visitors tap. */
export function UnderstandSection() {
  const { profile, setProfile } = useStore();
  const [picked, setPicked] = useState(['acne']);
  const needs = useMemo(() => buildCare({ concerns: picked, durations: Object.fromEntries(picked.map((c) => [c, 'months'])), warnings: [], grooming: [] }), [picked]);
  const navigate = useNavigate();
  const toggle = (v) => setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
  return (
    <section className="mx-auto max-w-page px-5 pt-28 sm:px-8 lg:pt-36">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <Focus>
          <h2 className="text-title">Start with what bothers you</h2>
          <p className="mt-6 max-w-lg text-lg text-espresso-soft">Tap anything that has been going on for a few months. Luxora shows who is the right person to ask, and says when that is a doctor.</p>
          <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="Concerns">
            {ASK.map((c) => <Chip key={c.value} on={picked.includes(c.value)} onClick={() => toggle(c.value)}>{c.label}</Chip>)}
          </div>
        </Focus>
        <Focus order={1} className="glass-thick p-6 sm:p-9" aria-live="polite">
          {needs.length ? <CareNeeds needs={needs} /> : <p className="py-10 text-lg text-espresso-soft">Choose at least one concern to see where it leads.</p>}
          <Button className="mt-7" onClick={() => { if (!profile.concerns.length) setProfile({ concerns: picked, durations: Object.fromEntries(picked.map((c) => [c, 'months'])) }); navigate('/assessment'); }}>Build my full profile</Button>
        </Focus>
      </div>
    </section>
  );
}

export function DiscoverSection() {
  return (
    <section className="mx-auto max-w-page px-3 pt-28 sm:px-8 lg:pt-40">
      <Focus className="glass-dark overflow-hidden p-7 sm:p-14 lg:p-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="flex flex-col items-start">
            <h2 className="text-title">Discover near you</h2>
            <p className="mt-5 max-w-md text-lg text-[#e5d2ba]">Dermatologists, clinics, salons, studios and shops around you, from live map data. Your location is used for the search and then forgotten.</p>
            <Button to="/discover" look="glass" size="lg" icon={MapPin} className="mt-8" magnetic>Search near me</Button>
          </div>
          <div className="grid gap-x-10 sm:grid-cols-2">
            {GROUPS.map((g) => (
              <div key={g.id} className="border-t border-white/15 py-5">
                <h3 className="text-sub text-[#f3d8a5]">{g.label}</h3>
                <p className="mt-2 leading-relaxed text-[#e5d2ba]">
                  {CATEGORIES.filter((c) => c.group === g.id).slice(0, 5).map((c, i) => <span key={c.id}>{i ? ', ' : ''}<Link className="decoration-champagne underline-offset-4 hover:underline" to={`/discover?cat=${c.id}`}>{c.label}</Link></span>)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Focus>
    </section>
  );
}

const LABEL = parseLabel(SAMPLE_LABEL);
const LOOKING = [
  { label: 'Fragrance', profile: { avoid: ['Fragrance'], concerns: [] } },
  { label: 'Reactive skin', profile: { avoid: [], concerns: ['sensitivity'], sensitive: true } },
  { label: 'Dryness', profile: { avoid: [], concerns: ['dryness'] } },
  { label: 'Dark spots', profile: { avoid: [], concerns: ['dark-spots'] } },
];

/** One real label, read by the real checker through different eyes. */
export function LabelSection() {
  const [at, setAt] = useState(0);
  const { findings, good } = useMemo(() => checkLabel(LABEL, { avoidNotes: '', ...LOOKING[at].profile }), [at]);
  const bad = new Set(findings.filter((f) => f.level !== 'note').flatMap((f) => f.about));
  const fine = new Set(good.flatMap((g) => g.by.map((b) => b.toLowerCase())));
  const first = findings.find((f) => f.level !== 'note');
  return (
    <section className="mx-auto max-w-page px-5 pt-28 sm:px-8 lg:pt-40">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
        <Focus className="order-2 lg:order-1">
          <p className="font-display text-[clamp(1.9rem,3.5vw,3rem)] font-light leading-[1.28] text-espresso-soft" aria-label="Example ingredient list">
            {LABEL.map((i, k) => {
              const off = bad.has(i.raw);
              const on = fine.has(i.raw.toLowerCase());
              return <span key={i.raw}>{k ? ', ' : ''}<span className={`rounded-lg px-1 transition-colors duration-500 ${off ? 'bg-rose/20 text-rose' : on ? 'bg-champagne/45' : ''}`}>{i.raw}</span></span>;
            })}
          </p>
        </Focus>
        <Focus order={1} className="order-1 lg:order-2">
          <h2 className="text-title">Read the back of the bottle</h2>
          <p className="mt-6 max-w-lg text-lg text-espresso-soft">Photograph any ingredient list. The same label means different things to different people.</p>
          <div className="mt-7 flex flex-wrap gap-2.5" role="group" aria-label="Read this label for">{LOOKING.map((l, i) => <Chip key={l.label} on={i === at} onClick={() => setAt(i)}>{l.label}</Chip>)}</div>
          <p className="mt-6 flex min-h-[3.5rem] max-w-md gap-3 text-lg" aria-live="polite">{first ? <CircleAlert className="mt-1 h-5 w-5 shrink-0 text-rose" aria-hidden /> : <Check className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden />}<span><strong className="font-semibold">{first ? first.title : good.length ? `${good[0].by.join(', ')} can help` : 'Nothing to flag'}.</strong></span></p>
          <Button to="/check" className="mt-7">Check a label</Button>
        </Focus>
      </div>
    </section>
  );
}

export function RoutinePreview() {
  const { profile } = useStore();
  const [skinType, setSkinType] = useState(profile.skinType);
  const [climate, setClimate] = useState(profile.climate);
  const routine = useMemo(() => buildRoutine({ ...profile, skinType, climate }), [profile, skinType, climate]);
  return (
    <section className="mx-auto max-w-page px-5 pt-28 sm:px-8 lg:pt-40">
      <Focus className="max-w-3xl">
        <h2 className="text-title">A routine that explains itself</h2>
        <p className="mt-5 max-w-xl text-lg text-espresso-soft">Six steps a day and one a week. Change your skin or your weather and watch it rewrite itself.</p>
      </Focus>
      <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Focus order={1} className="glass flex flex-col gap-8 p-6 sm:p-8">
          <Segmented label="Your skin" stack options={SKIN_TYPES.map(({ value, label }) => ({ value, label }))} value={skinType} onChange={setSkinType} />
          <Segmented label="Your climate" options={CLIMATES.map(({ value, label }) => ({ value, label }))} value={climate} onChange={setClimate} />
          <div className="border-t border-gold/25 pt-6">
            <h3 className="text-sub">{routine.weekly[0].name}</h3>
            <p className="mt-1 text-espresso-soft">{routine.weekly[0].how}</p>
          </div>
          <Button to="/routine" look="glass" className="mt-auto self-start">Build my full routine</Button>
        </Focus>
        <Focus order={2} className="glass-dark grid gap-x-10 gap-y-8 p-6 sm:grid-cols-2 sm:p-10">
          <div><h3 className="mb-3 text-sub text-[#f3d8a5]">Morning</h3><RoutineSteps steps={routine.morning} dark /></div>
          <div><h3 className="mb-3 text-sub text-[#f3d8a5]">Evening</h3><RoutineSteps steps={routine.evening} dark /></div>
        </Focus>
      </div>
    </section>
  );
}

export function FormulaShowcase() {
  return (
    <section className="mx-auto max-w-page px-5 pt-28 sm:px-8 lg:pt-40">
      <Focus className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <h2 className="max-w-2xl text-title">Three formulas, and what goes in them</h2>
        <Button to="/formulas" look="glass" className="self-start lg:mb-2">See formulas and ingredients</Button>
      </Focus>
      <div className="mt-12 grid gap-5 md:grid-cols-3 md:items-start">
        {productCollections.map((p, i) => (
          <Focus key={p.title} order={i} className={i === 1 ? 'md:mt-16' : i === 2 ? 'md:mt-4' : ''}>
            <Tilt>
              <Link to="/formulas" className="group relative block overflow-hidden rounded-[2rem] shadow-[0_36px_60px_-40px_rgba(84,50,24,0.65)]">
                <img src={p.image} alt={`${p.title} in its glass packaging`} width="1000" height="1250" loading="lazy" className="w-full object-cover transition-transform duration-[1.1s] ease-focus group-hover:scale-[1.045]" />
                <div className="glass glass-milk absolute inset-x-3 bottom-3 !rounded-[1.4rem] px-5 py-4">
                  <h3 className="text-sub">{p.title}</h3>
                  <p className="mt-0.5 text-base leading-snug">{p.subtitle}</p>
                </div>
              </Link>
            </Tilt>
          </Focus>
        ))}
      </div>
    </section>
  );
}

const CAN = ['Show redness, shine, tone and texture in the light you were in', 'Compare you with yourself over weeks', 'Tell you when a photo is too dark, blurred or turned to trust'];
const CANNOT = ['Diagnose a condition or judge a mole', 'See hydration or anything beneath the surface', 'Score your looks. There is no beauty number here'];

export function HonestSection() {
  return (
    <section className="mx-auto max-w-page px-3 pt-28 sm:px-8 lg:pt-40">
      <Focus className="glass-dark p-7 sm:p-14 lg:p-20">
        <h2 className="max-w-3xl text-title">Your photo never leaves this screen</h2>
        <p className="mt-6 max-w-2xl text-lg text-[#e5d2ba]">The models download to your browser and do their work there. Turn off your connection after they load and the analysis still runs.</p>
        <div className="mt-14 grid gap-12 md:grid-cols-2">
          {[['What a camera can see', CAN, Check], ['What it cannot', CANNOT, X]].map(([title, items, Icon]) => (
            <div key={title}>
              <h3 className="text-heading text-[#f3d8a5]">{title}</h3>
              <ul className="mt-4">
                {items.map((t) => (
                  <li key={t} className="flex gap-4 border-t border-white/15 py-4 text-lg leading-snug"><Icon className="mt-1 h-5 w-5 shrink-0 text-[#e0bf86]" strokeWidth={1.75} aria-hidden />{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Focus>
    </section>
  );
}

export function PlansSection() {
  return (
    <section id="plans" className="mx-auto max-w-page px-5 pt-28 sm:px-8 lg:pt-40">
      <Focus className="grid gap-5 lg:grid-cols-2 lg:items-end">
        <h2 className="text-title">Free today. Memberships later</h2>
        <p className="max-w-lg text-lg text-espresso-soft lg:justify-self-end">Everything on this site is free to use now and no card is taken. These are the memberships we plan to offer. Tell us which one you would want.</p>
      </Focus>
      <div className="mt-12 grid gap-5 lg:grid-cols-[1fr_1.18fr_1fr] lg:items-center">
        {pricingPlans.map((plan, i) => (
          <Focus key={plan.id} order={i} className={`${plan.featured ? 'glass-thick p-8 sm:p-10 lg:py-14' : 'glass p-7 sm:p-8'}`}>
            <h3 className="text-heading">{plan.name}</h3>
            <p className="mt-2"><Price value={plan.price} className={plan.featured ? 'text-title' : 'text-heading'} /> <span className="text-espresso-soft">{plan.cadence}, planned</span></p>
            <ul className="mt-6 space-y-2.5">
              {plan.features.map((f) => <li key={f} className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-gold" strokeWidth={2.25} aria-hidden />{f}</li>)}
            </ul>
            <Button to={`/contact?topic=plan&about=${encodeURIComponent(plan.name)}`} look={plan.featured ? 'primary' : 'glass'} className="mt-8">I want this one</Button>
          </Focus>
        ))}
      </div>
    </section>
  );
}

export function QuestionsSection() {
  const [open, setOpen] = useState(0);
  return (
    <section id="questions" className="mx-auto grid max-w-page gap-10 px-5 pt-28 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:pt-40">
      <Focus><h2 className="text-title lg:sticky lg:top-32">Fair questions</h2></Focus>
      <Focus order={1}>
        {faqItems.map((item, i) => {
          const on = open === i;
          return (
            <div key={item.question} className="border-b border-gold/30">
              <h3 className="font-sans">
                <button type="button" aria-expanded={on} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(on ? -1 : i)} className="group flex w-full items-center justify-between gap-6 py-5 text-left">
                  <span className="font-display text-sub font-normal">{item.question}</span>
                  <span className="glass-key grid h-11 w-11 shrink-0 place-items-center text-gold"><Plus className={`h-5 w-5 transition-transform duration-500 ease-focus ${on ? 'rotate-[135deg]' : 'group-hover:rotate-90'}`} strokeWidth={1.6} aria-hidden /></span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {on ? (
                  <motion.div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
                    <p className="max-w-2xl pb-7 text-espresso-soft">{item.answer}</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </Focus>
    </section>
  );
}

export function ClosingSection() {
  return (
    <section className="relative -mb-28 mt-28 lg:mt-40">
      <Photo photo={photos.cream} alt="A single swipe of white cream on warm plaster" className="absolute inset-0" imgClass="object-[60%_60%]" />
      <div className="relative mx-auto flex min-h-[88svh] max-w-page flex-col items-start justify-end px-5 py-16 sm:px-8 lg:justify-center">
        <Focus>
          <h2 className="text-mega font-extralight">Your turn</h2>
          <p className="mt-6 max-w-sm text-lg font-medium">A few questions, about two minutes. A photo is optional, and it stays on your device.</p>
          <Button to="/assessment" size="lg" icon={Sparkles} className="mt-8">Build my profile</Button>
        </Focus>
      </div>
    </section>
  );
}
