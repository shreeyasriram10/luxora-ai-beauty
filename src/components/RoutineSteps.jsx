import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ease } from '../lib/motion';

/** Ordered steps. With `done` and `onToggle` they become a checklist. */
export default function RoutineSteps({ steps, dark, detail = true, done, onToggle }) {
  return (
    <ol className="relative">
      <AnimatePresence mode="popLayout" initial={false}>
        {steps.map((s, i) => {
          const ticked = done?.includes(s.id);
          const mark = (
            <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full font-semibold transition-colors duration-300 ${ticked ? 'bg-[#e0bf86] text-espresso' : dark ? 'border border-[#e0bf86]/60 text-[#f3dcb4]' : 'border border-gold/50 text-gold'}`}>
              {ticked ? <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden /> : i + 1}
            </span>
          );
          const text = (
            <span className="min-w-0 pt-1">
              <span className="block text-lg font-semibold leading-tight">
                {s.name}
                {s.adjusted ? <span className={`mt-0.5 block text-base font-medium ${dark ? 'text-[#e0bf86]' : 'text-gold'}`}>From your reading</span> : null}
              </span>
              {detail ? <span className={`mt-1 block text-base leading-snug ${dark ? 'text-[#dcc8b0]' : 'text-espresso-soft'}`}>{s.how}</span> : null}
              {detail === 'full' ? <span className={`mt-1 block text-base leading-snug ${dark ? 'text-[#dcc8b0]' : 'text-espresso-soft'}`}>{s.why}</span> : null}
            </span>
          );
          return (
            <motion.li key={s.id} layout initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.35, ease }}>
              {onToggle ? (
                <label className="-mx-3 flex cursor-pointer gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-white/5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#f0d6a4]">
                  <input type="checkbox" className="sr-only" checked={Boolean(ticked)} onChange={() => onToggle(s.id)} />
                  {mark}{text}
                </label>
              ) : <div className="flex gap-4 py-3">{mark}{text}</div>}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}
