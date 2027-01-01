import { useId, useRef } from 'react';
import { motion } from 'framer-motion';

/** Tabs for choosing a measurement. Arrow keys move between them. */
export default function MetricTabs({ defs, metrics, value, onChange, dark }) {
  const id = useId();
  const keys = Object.keys(defs).filter((k) => metrics[k]);
  const refs = useRef({});
  const go = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = keys[(keys.indexOf(value) + step + keys.length) % keys.length];
    onChange(next);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label="Measurements" onKeyDown={go} className="-mx-2 flex flex-wrap gap-y-1">
      {keys.map((k) => {
        const on = k === value;
        return (
          <button key={k} ref={(el) => { refs.current[k] = el; }} type="button" role="tab" id={`tab-${k}`} aria-selected={on} aria-controls="metric-panel" tabIndex={on ? 0 : -1} onClick={() => onChange(k)} className={`relative min-h-[2.75rem] rounded-full px-4 font-semibold transition-colors ${on ? 'text-espresso' : dark ? 'text-[#dcc3a2] hover:text-white' : 'text-espresso-soft hover:text-espresso'}`}>
            {on ? <motion.span layoutId={id} className="glass-key absolute inset-0" transition={{ type: 'spring', stiffness: 400, damping: 36 }} /> : null}
            <span className="relative z-[3]">{defs[k].label}</span>
          </button>
        );
      })}
    </div>
  );
}
