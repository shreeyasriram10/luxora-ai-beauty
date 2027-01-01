import { Link } from 'react-router-dom';
import { HeartPulse, Hourglass, Scissors, Sparkle, TriangleAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ease } from '../lib/motion';

const icons = { medical: HeartPulse, watch: Hourglass, cosmetic: Sparkle, grooming: Scissors };

/** Who to see, why, and a link to look for them. */
export default function CareNeeds({ needs, links }) {
  return (
    <ul>
      <AnimatePresence initial={false} mode="popLayout">
        {needs.map((n) => {
          const Icon = n.urgent ? TriangleAlert : icons[n.kind];
          return (
            <motion.li key={n.id} layout initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.35, ease }} className="flex gap-4 border-t border-gold/25 py-5 first:border-t-0 first:pt-0">
              <span className={`glass-key grid h-12 w-12 shrink-0 place-items-center ${n.urgent ? 'text-rose' : 'text-gold'}`}><Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden /></span>
              <div className="min-w-0">
                <h3 className="text-sub">{n.title}</h3>
                <p className="mt-1 max-w-prose text-espresso-soft">{n.why}</p>
                {links ? <Link to={`/discover?need=${n.id}`} className="link mt-1 inline-block py-2 font-semibold">{n.kind === 'watch' ? 'Find a dermatologist anyway' : 'See who is nearby'}</Link> : null}
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
