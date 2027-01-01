import { Link } from 'react-router-dom';
import { Globe, Navigation, Phone } from 'lucide-react';
import { directions, niceKm, placePath } from '../../lib/places';
import { OpenState, Rating, SavePlace } from './PlaceParts';

const action = 'inline-flex min-h-[2.75rem] items-center gap-2 rounded-full px-3.5 font-semibold transition-colors hover:bg-white/80';

export default function PlaceCard({ place, index, active, onHover }) {
  return (
    <article onPointerEnter={() => onHover?.(place.id)} onFocusCapture={() => onHover?.(place.id)} className={`glass p-5 transition-shadow duration-500 sm:p-6 ${active ? 'ring-2 ring-champagne' : ''}`}>
      <div className="flex items-start gap-4">
        <span aria-hidden className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-espresso text-sm font-semibold text-[#f6e3c3]">{index}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-sans text-xl font-semibold leading-snug"><Link to={placePath(place)} className="decoration-champagne underline-offset-4 hover:underline">{place.name}</Link></h3>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5"><Rating place={place} /><OpenState place={place} /><span className="font-semibold">{niceKm(place.km)}</span></p>
          <p className="mt-1 text-base leading-snug text-espresso-soft">{place.address || 'Full address not listed. Directions use its map position.'}</p>
          {place.reasons.length ? <p className="mt-3 rounded-2xl bg-white/45 px-4 py-2.5 text-base leading-snug"><span className="font-semibold">Why it is here: </span>{place.reasons.join('. ')}.</p> : null}
        </div>
        <SavePlace place={place} />
      </div>
      <div className="-mx-2 mt-3 flex flex-wrap items-center gap-x-1 sm:ml-9">
        <a className={action} href={directions(place)} target="_blank" rel="noreferrer"><Navigation className="h-4 w-4 text-gold" aria-hidden />Directions</a>
        {place.phone ? <a className={action} href={`tel:${place.phone.replace(/[^\d+]/g, '')}`}><Phone className="h-4 w-4 text-gold" aria-hidden />{place.phone}</a> : null}
        {place.website ? <a className={action} href={place.website} target="_blank" rel="noreferrer nofollow"><Globe className="h-4 w-4 text-gold" aria-hidden />Website</a> : null}
      </div>
    </article>
  );
}
