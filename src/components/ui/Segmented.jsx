import { useId } from 'react';
import { motion } from 'framer-motion';

/** Radio group with a glass thumb that slides to the chosen option. */
export function Segmented({ label, hideLabel, options, value, onChange, stack }) {
  const id = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-3 font-semibold'}>{label}</legend>
      <div className={`grid gap-1 rounded-[1.6rem] bg-[rgba(143,98,48,0.12)] p-1.5 shadow-[inset_0_2px_6px_rgba(96,60,24,0.14)] ${stack ? 'sm:auto-cols-fr sm:grid-flow-col' : 'auto-cols-fr grid-flow-col'}`}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label key={o.value} className="relative flex cursor-pointer flex-col items-center justify-center rounded-[1.25rem] px-3 py-3 text-center has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
              <input type="radio" name={id} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
              {on ? <motion.span layoutId={id} className="glass-key absolute inset-0 !rounded-[1.25rem]" transition={{ type: 'spring', stiffness: 420, damping: 36 }} /> : null}
              <span className={`relative z-[3] font-semibold leading-tight transition-colors ${on ? 'text-espresso' : 'text-espresso-soft'}`}>{o.label}</span>
              {o.hint ? <span className="relative z-[3] mt-1 text-sm leading-snug text-espresso-soft">{o.hint}</span> : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Switch({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6 py-4">
      <span>
        <span className="block font-semibold">{label}</span>
        {hint ? <span className="mt-0.5 block max-w-prose text-base leading-snug text-espresso-soft">{hint}</span> : null}
      </span>
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className={`block h-8 w-14 rounded-full shadow-[inset_0_2px_5px_rgba(60,34,14,0.3)] transition-colors duration-300 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold ${checked ? 'bg-gold' : 'bg-[#b7a28d]'}`} />
        <span className={`glass-key absolute left-1 top-1 h-6 w-6 !bg-pearl transition-transform duration-300 ease-focus ${checked ? 'translate-x-6' : ''}`} />
      </span>
    </label>
  );
}
