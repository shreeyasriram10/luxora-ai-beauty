import { Check } from 'lucide-react';

/** A toggle that reads as a small glass key when on. */
export default function Chip({ on, onClick, children, dark, ...rest }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} {...rest} className={`relative inline-flex shrink-0 whitespace-nowrap min-h-[2.75rem] items-center gap-2 rounded-full px-4 font-semibold transition-colors duration-300 ${on ? 'glass-key text-espresso' : dark ? 'border border-white/25 text-[#ecd9c0] hover:border-white/60' : 'border border-gold/40 bg-white/25 text-espresso-soft hover:border-gold hover:text-espresso'}`}>
      {on ? <Check className="h-4 w-4 text-gold" strokeWidth={2.5} aria-hidden /> : null}
      {children}
    </button>
  );
}
