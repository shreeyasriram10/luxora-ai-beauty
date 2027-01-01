import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { ease } from '../lib/motion';
import { niceDate } from '../lib/store';

const W = 640, H = 220, PX = 18, TOP = 16, BOTTOM = 22;

/** One measurement over time, on top of its low / medium / high bands. */
export default function Trend({ def, points }) {
  const [active, setActive] = useState(null);
  const id = useId();
  const top = Math.max(def.max, ...points.map((p) => p.value)) * 1.02;
  const x = (i) => (points.length === 1 ? W / 2 : PX + (i * (W - PX * 2)) / (points.length - 1));
  const y = (v) => TOP + (1 - v / top) * (H - TOP - BOTTOM);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join('');
  const shown = active ?? points.length - 1;
  const p = points[shown];
  return (
    <figure>
      <figcaption className="flex items-baseline justify-between gap-4" aria-live="polite">
        <span className="font-display text-heading font-light">{def.levels[p.level]}</span>
        <span className="text-right"><strong className="tabular-nums">{p.value}</strong> {def.unit}, {niceDate(p.at)}</span>
      </figcaption>
      <div className="relative mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label={`${def.label} across ${points.length} readings: ${points.map((q) => `${niceDate(q.at)}, ${q.value}`).join('; ')}`} onPointerLeave={() => setActive(null)}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c9a66b" stopOpacity=".42" /><stop offset="1" stopColor="#c9a66b" stopOpacity="0" /></linearGradient></defs>
        {def.bands.map((b) => (
          <g key={b}>
            <line x1="0" x2={W} y1={y(b)} y2={y(b)} stroke="#7f5e28" strokeOpacity=".35" strokeDasharray="2 5" />
          </g>
        ))}
        {points.length > 1 ? <path d={`${d}L${x(points.length - 1)} ${H - BOTTOM}L${x(0)} ${H - BOTTOM}Z`} fill={`url(#${id})`} /> : null}
        <motion.path key={d} d={d} fill="none" stroke="#7f5e28" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease }} />
        {points.map((q, i) => (
          <g key={q.at} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
            <rect x={x(i) - 24} y="0" width="48" height={H} fill="transparent" />
            <circle cx={x(i)} cy={y(q.value)} r={i === shown ? 8 : 5} fill="#fffaf2" stroke="#7f5e28" strokeWidth="2.5" style={{ transition: 'r .25s' }} />
          </g>
        ))}
      </svg>
      {def.bands.map((b, i) => <span key={b} aria-hidden className="pointer-events-none absolute right-0 -translate-y-full text-sm leading-tight text-espresso-soft" style={{ top: `${(100 * y(b)) / H}%` }}>{def.levels[i + 1]}</span>)}
      </div>
    </figure>
  );
}
