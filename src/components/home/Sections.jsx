import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Check, Plus, ScanFace, X } from 'lucide-react';
import { faqItems, pricingPlans, productCollections } from '../../data/siteContent';
import { HAIR_METRICS } from '../../lib/analysis/hair';
import { ease, Focus, Tilt, useCalm } from '../../lib/motion';
import { photos } from '../../lib/photos';
import { buildRoutine, CLIMATES, SKIN_TYPES } from '../../lib/routine';
import { useStore } from '../../lib/store';
import RoutineSteps from '../RoutineSteps';
import Button from '../ui/Button';
import Photo from '../ui/Photo';
import Price from '../ui/Price';
import { Segmented } from '../ui/Segmented';

export function HairSection() {
  const ref = useRef(null);
  const calm = useCalm();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], calm ? ['0%', '0%'] : ['-7%', '7%']);
  return (
    <section ref={ref} className="relative mt-28 overflow-hidden lg:mt-40">
      <motion.div style={{ y }} className="absolute -inset-y-[8%] inset-x-0">
        <Photo photo={photos.hair} alt="Long dark waves seen from behind against crumpled white paper" className="h-full w-full" imgClass="object-[38%_50%] lg:object-[50%_40%]" />
      </motion.div>
      <div className="relative mx-auto flex max-w-page px-3 pb-3 pt-[62svh] sm:px-8 lg:min-h-[52rem] lg:items-center lg:justify-end lg:py-28">
        <Focus className="glass-thick glass-milk w-full p-7 sm:p-10 lg:w-[31rem]">
          <h2 className="text-title">Hair, strand by strand</h2>
          <p className="mt-4 text-lg">A second model separates your hair from everything behind it. Luxora then reads three things light reveals.</p>
          <dl className="mt-6">
            {Object.values(HAIR_METRICS).map((m) => (
              <div key={m.label} className="border-t border-gold/30 py-4">
                <dt className="font-display text-sub">{m.label}</dt>
                <dd className="mt-1 text-base leading-snug">{m.method.split('. ')[0]}.</dd>
              </div>
            ))}
          </dl>
          <Button to="/analysis?mode=hair" className="mt-4">Analyse my hair</Button>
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
          <Segmented label="Your skin" options={SKIN_TYPES.map(({ value, label }) => ({ value, label }))} value={skinType} onChange={setSkinType} />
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
          <p className="mt-6 max-w-sm text-lg font-medium">Stand near a window, hold the camera at eye level, and take one photo.</p>
          <Button to="/analysis" size="lg" icon={ScanFace} className="mt-8">Analyse a photo</Button>
        </Focus>
      </div>
    </section>
  );
}
