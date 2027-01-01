import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import Price from '../components/ui/Price';
import { Segmented } from '../components/ui/Segmented';
import { ingredientLibrary, productCollections } from '../data/siteContent';
import { ease, Focus, Tilt } from '../lib/motion';
import { useStore } from '../lib/store';

const AREAS = [{ value: 'all', label: 'All' }, { value: 'skin', label: 'Skin' }, { value: 'hair', label: 'Hair' }];

function Save({ kind, name }) {
  const { saved, toggleSaved, notify } = useStore();
  const on = saved[kind].includes(name);
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${name}`} onClick={() => { toggleSaved(kind, name); notify(on ? `${name} removed from your journal.` : `${name} saved to your journal.`); }} className="glass-key grid h-12 w-12 shrink-0 place-items-center text-gold">
      <motion.span key={String(on)} initial={{ scale: on ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 13 }}><Bookmark className="h-5 w-5" strokeWidth={1.6} fill={on ? 'currentColor' : 'none'} aria-hidden /></motion.span>
    </button>
  );
}

export default function FormulasPage() {
  const [area, setArea] = useState('all');
  const list = useMemo(() => ingredientLibrary.filter((i) => area === 'all' || i.area === area || i.area === 'both'), [area]);
  const [name, setName] = useState(ingredientLibrary[0].name);
  const current = list.find((i) => i.name === name) ?? list[0];
  useEffect(() => { if (current.name !== name) setName(current.name); }, [current, name]);
  const usedIn = productCollections.filter((p) => p.actives.includes(current.name));

  const open = (ingredient) => { setArea('all'); setName(ingredient); document.getElementById('ingredients')?.scrollIntoView({ behavior: 'smooth' }); };

  return (
    <>
      <PageHeader title="Formulas and ingredients">Three concept formulas, not on sale yet. Save the ones you like, or tell us you would buy one.</PageHeader>

      <div className="mx-auto grid max-w-page gap-16 px-5 sm:px-8 lg:gap-24">
        {productCollections.map((p, i) => (
          <Focus as="article" key={p.title} className="grid items-center gap-8 md:grid-cols-2 lg:gap-20">
            <Tilt max={3} className={i % 2 ? 'md:order-2' : ''}>
              <img src={p.image} alt={`${p.title} in its glass packaging`} width="1000" height="1250" loading={i ? 'lazy' : 'eager'} className="w-full rounded-[2.5rem] object-cover shadow-[0_50px_80px_-50px_rgba(84,50,24,0.7)]" />
            </Tilt>
            <div>
              <h2 className="text-title">{p.title}</h2>
              <p className="mt-4 text-lg">{p.note} {p.subtitle}.</p>
              <dl className="mt-7">
                <div className="grid grid-cols-[7.5rem_1fr] border-t border-gold/30 py-3.5"><dt className="text-espresso-soft">When</dt><dd className="font-semibold">{p.when}</dd></div>
                <div className="grid grid-cols-[7.5rem_1fr] border-t border-gold/30 py-3.5"><dt className="text-espresso-soft">Key actives</dt><dd className="flex flex-wrap gap-x-4 gap-y-1">{p.actives.map((a) => <button key={a} type="button" onClick={() => open(a)} className="link font-semibold">{a}</button>)}</dd></div>
                <div className="grid grid-cols-[7.5rem_1fr] border-y border-gold/30 py-3.5"><dt className="text-espresso-soft">Planned price</dt><dd><Price value={p.price} className="text-sub" /></dd></div>
              </dl>
              <div className="mt-8 flex gap-3"><Button to={`/contact?topic=sample&about=${encodeURIComponent(p.title)}`}>Ask for a sample</Button><Save kind="products" name={p.title} /></div>
            </div>
          </Focus>
        ))}
      </div>

      <section id="ingredients" className="mx-auto max-w-page px-3 pt-28 sm:px-8 lg:pt-40">
        <div className="flex flex-col justify-between gap-6 px-2 sm:px-0 lg:flex-row lg:items-end">
          <h2 className="text-title">Ingredient explorer</h2>
          <div className="w-full max-w-sm"><Segmented hideLabel label="Show ingredients for" options={AREAS} value={area} onChange={setArea} /></div>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <ul className="px-2 sm:px-0">
            <AnimatePresence initial={false}>
              {list.map((i) => {
                const on = i.name === current.name;
                return (
                  <motion.li key={i.name} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden border-t border-gold/30 last:border-b">
                    <button type="button" aria-pressed={on} onClick={() => setName(i.name)} className={`flex w-full items-baseline justify-between gap-4 py-4 text-left transition-[padding,color] duration-500 ease-focus ${on ? 'pl-4 text-gold' : 'hover:pl-2'}`}>
                      <span className="font-display text-heading font-light">{i.name}</span>
                      <span className="text-right text-base text-espresso-soft">{i.category}</span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <div className="glass-thick p-7 sm:p-11 lg:sticky lg:top-28 lg:self-start" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={current.name} initial={{ opacity: 0, filter: 'blur(12px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(12px)' }} transition={{ duration: 0.25, ease }}>
                <div className="flex items-start justify-between gap-4"><h3 className="text-title">{current.name}</h3><Save kind="ingredients" name={current.name} /></div>
                <p className="mt-4 max-w-prose text-lg">{current.effect}</p>
                <dl className="mt-6">
                  {[['Goes with', current.pairs], ['Take care', current.care], ['Found in', usedIn.length ? usedIn.map((p) => p.title).join(', ') : 'No Luxora formula yet']].map(([k, v]) => (
                    <div key={k} className="grid gap-x-6 border-t border-gold/30 py-3.5 sm:grid-cols-[7rem_1fr]"><dt className="text-espresso-soft">{k}</dt><dd className="font-medium">{v}</dd></div>
                  ))}
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}
