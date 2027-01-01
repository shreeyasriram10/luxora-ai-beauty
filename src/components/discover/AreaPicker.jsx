import { useId, useState } from 'react';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import { useArea } from '../../lib/area';
import { post } from '../../lib/places';
import Button from '../ui/Button';

const HELP = {
  denied: ['Location is switched off for this site', 'Search by city, area or PIN code instead. To allow it later, open the site settings beside the web address, set Location to Allow, and press “Use my location” again.'],
  unavailable: ['Your device could not find its location', 'Check that location services are on, or search by city, area or PIN code.'],
  timeout: ['Finding your location took too long', 'Try again near a window, or search by city, area or PIN code.'],
  unsupported: ['This browser cannot share a location here', 'Search by city, area or PIN code instead.'],
};

export default function AreaPicker({ onDone }) {
  const { status, locate, choose } = useArea();
  const [q, setQ] = useState('');
  const [areas, setAreas] = useState(null);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const id = useId();
  const help = HELP[status];

  const pick = (a) => { choose(a); setAreas(null); setQ(''); onDone?.(); };
  const submit = async (e) => {
    e.preventDefault();
    if (q.trim().length < 2) { setError('Type a city, area or PIN code.'); return; }
    setError(''); setState('busy'); setAreas(null);
    try {
      const found = (await post('/api/places/area', { q: q.trim() })).areas;
      if (found.length === 1) pick(found[0]);
      else if (found.length) setAreas(found);
      else setError('No area matched. Check the spelling, or add the city name.');
    } catch (err) { setError(err.message); }
    setState('idle');
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <div>
        <h2 className="text-heading">Where should we look?</h2>
        {help ? (
          <div role="alert" className="mt-4"><p className="font-semibold text-rose">{help[0]}</p><p className="mt-1 max-w-md text-espresso-soft">{help[1]}</p></div>
        ) : (
          <p className="mt-4 max-w-md text-espresso-soft">Your browser will ask for permission. We use your position once, rounded to about 100 metres, to search the map. It is not saved, and we do not follow you.</p>
        )}
        <Button icon={LocateFixed} className="mt-6" onClick={locate} disabled={status === 'asking'}>{status === 'asking' ? 'Waiting for your browser' : 'Use my location'}</Button>
      </div>
      <form onSubmit={submit} noValidate>
        <label htmlFor={id} className="mb-2 block font-semibold">Or search for a place</label>
        <div className="flex gap-2">
          <input id={id} className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Area, city or PIN code" autoComplete="postal-code" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-e` : undefined} />
          <button type="submit" aria-label="Search for this area" disabled={state === 'busy'} className="glass-key grid h-[3.4rem] w-[3.4rem] shrink-0 place-items-center"><Search className="h-5 w-5" strokeWidth={1.7} aria-hidden /></button>
        </div>
        {error ? <p id={`${id}-e`} role="alert" className="mt-2 text-rose">{error}</p> : null}
        {state === 'busy' ? <p role="status" className="mt-3 text-espresso-soft">Looking up that area</p> : null}
        {areas ? (
          <ul className="mt-3" aria-label="Matching areas">
            {areas.map((a) => <li key={`${a.lat}${a.lng}`} className="border-t border-gold/25"><button type="button" onClick={() => pick(a)} className="flex w-full gap-3 py-3 text-left hover:text-gold"><MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden />{a.label}</button></li>)}
          </ul>
        ) : null}
      </form>
    </div>
  );
}
