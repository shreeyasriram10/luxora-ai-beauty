import { Bookmark, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../lib/store';

/** Ratings are always shown with how many people gave them. */
export function Rating({ place, className = '' }) {
  if (place.provider === 'osm') return <span className={`text-espresso-soft ${className}`}>No ratings in this source</span>;
  if (!place.rating) return <span className={`text-espresso-soft ${className}`}>Not rated yet</span>;
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <Star className="h-[1.05em] w-[1.05em] fill-champagne text-gold" strokeWidth={1.4} aria-hidden />
      <strong className="tabular-nums">{place.rating.toFixed(1)}</strong>
      <span className="text-espresso-soft">from {place.ratingCount.toLocaleString('en-IN')} {place.ratingCount === 1 ? 'rating' : 'ratings'}</span>
    </span>
  );
}

export function OpenState({ place }) {
  if (place.closed) return <span className="font-semibold text-rose">Temporarily closed</span>;
  if (place.open === null) return <span className="text-espresso-soft">Hours not listed</span>;
  return <span className={`font-semibold ${place.open ? 'text-[#4b6b35]' : 'text-rose'}`}>{place.open ? 'Open now' : 'Closed now'}</span>;
}

export function SavePlace({ place, className = '' }) {
  const { saved, toggleSavedPlace, notify } = useStore();
  const on = saved.places.some((p) => p.id === place.id);
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${place.name}`} onClick={() => { toggleSavedPlace(place); notify(on ? `${place.name} removed from your dashboard.` : `${place.name} saved to your dashboard.`); }} className={`glass-key grid h-12 w-12 shrink-0 place-items-center text-gold ${className}`}>
      <motion.span key={String(on)} initial={{ scale: on ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 13 }}><Bookmark className="h-5 w-5" strokeWidth={1.6} fill={on ? 'currentColor' : 'none'} aria-hidden /></motion.span>
    </button>
  );
}

/** Each source asks to be credited beside its content. */
export function SourceCredit({ provider, className = '' }) {
  return provider === 'google'
    ? <p translate="no" className={`whitespace-nowrap font-[Roboto,Arial,sans-serif] text-sm font-normal text-[#1f1f1f] ${className}`}>Google Maps</p>
    : <p className={`text-sm text-espresso-soft ${className}`}>Places from <a className="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></p>;
}
