import { motion } from 'framer-motion';
import { ease } from '../../lib/motion';

/** Where a value falls between low and high. Two ticks mark the band edges. */
export default function Gauge({ metric, value, dark }) {
  const pos = Math.min(1, Math.max(0, value / metric.max));
  return (
    <div aria-hidden className={`relative h-2.5 rounded-full ${dark ? 'bg-white/10 shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]' : 'bg-[rgba(143,98,48,0.16)] shadow-[inset_0_1px_3px_rgba(96,60,24,0.25)]'}`}>
      <motion.div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#e9d2a6] via-[#cf9f5c] to-[#b5655a]" style={{ width: '100%', clipPath: 'inset(0 100% 0 0 round 999px)' }} initial={false} animate={{ clipPath: `inset(0 ${100 - pos * 100}% 0 0 round 999px)` }} transition={{ duration: 0.9, ease }} />
      {metric.bands.map((b) => <span key={b} className={`absolute -bottom-1 -top-1 w-px ${dark ? 'bg-white/45' : 'bg-espresso/40'}`} style={{ left: `${(100 * b) / metric.max}%` }} />)}
      <motion.span className="glass-key absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2" initial={false} animate={{ left: `${pos * 100}%` }} transition={{ duration: 0.9, ease }} />
    </div>
  );
}
