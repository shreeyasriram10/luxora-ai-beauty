import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, CircleAlert, LocateFixed, MapPin, RefreshCw, Search, SearchX, X } from 'lucide-react';
import AreaPicker from '../components/discover/AreaPicker';
import PlaceCard from '../components/discover/PlaceCard';
import PlaceMap, { canMap } from '../components/discover/PlaceMap';
import { SourceCredit } from '../components/discover/PlaceParts';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import { Segmented } from '../components/ui/Segmented';
import { CATEGORIES, categoryById, groupById, GROUPS, RADII } from '../data/categories';
import { useArea } from '../lib/area';
import { buildCare } from '../lib/care';
import { ease } from '../lib/motion';
import { arrange, post, SORTS } from '../lib/places';
import { useStore } from '../lib/store';

const PAGE = 12;

export default function DiscoverPage() {
  const { profile } = useStore();
  const { area, locate, forget, status, search, setSearch } = useArea();
  const [params, setParams] = useSearchParams();
  const needs = useMemo(() => buildCare(profile), [profile]);

  const q = params.get('q') ?? '';
  const cat = categoryById[params.get('cat')] ? params.get('cat') : null;
  const group = groupById[params.get('group')] ? params.get('group') : cat ? categoryById[cat].group : null;
  const need = !q && !cat && !group ? needs.find((n) => n.id === params.get('need')) ?? needs[0] ?? null : null;
  const shownGroup = group ?? (need || q ? null : 'skincare');
  const radius = RADII.includes(Number(params.get('km'))) ? Number(params.get('km')) : 5;
  const sort = SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'match';
  const openNow = params.get('open') === '1';
  const good = params.get('good') === '1';

  const [typed, setTyped] = useState(q);
  const [picking, setPicking] = useState(false);
  const [state, setState] = useState('idle'); // idle | busy | more | error
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);
  const [active, setActive] = useState(null);
  const [limit, setLimit] = useState(PAGE);
  const cards = useRef({});
  const list = useRef(null);

  const set = (next) => setParams((p) => {
    const out = new URLSearchParams(p);
    for (const [k, v] of Object.entries(next)) if (v === null || v === '' || v === false) out.delete(k); else out.set(k, v === true ? '1' : v);
    return out;
  }, { replace: true });
  const browse = (next) => { setTyped(next.q ?? ''); set({ q: null, cat: null, group: null, need: null, ...next }); };

  // Each search needs these and nothing else. Exact position stays on the device.
  const wanted = useMemo(() => (q ? [{ q }] : need ? need.places.slice(0, 3).map((category) => ({ category })) : cat ? [{ category: cat }] : [{ group: shownGroup }]), [q, need, cat, shownGroup]);
  const key = area ? JSON.stringify([area.lat.toFixed(3), area.lng.toFixed(3), radius, openNow, wanted]) : null;

  useEffect(() => {
    if (!key) return undefined;
    if (search?.key === key && !retry) return undefined;
    const ctl = new AbortController();
    setState('busy'); setError(null); setLimit(PAGE); setActive(null);
    const where = { lat: Number(area.lat.toFixed(3)), lng: Number(area.lng.toFixed(3)), radius, openNow };
    (async () => {
      try {
        const results = await Promise.allSettled(wanted.map((w) => post('/api/places/search', { ...where, ...w }, ctl.signal)));
        if (ctl.signal.aborted) return;
        const ok = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
        if (!ok.length) throw results[0].reason;
        const seen = new Set();
        const places = ok.flatMap((r) => r.places).filter((p) => !seen.has(p.id) && seen.add(p.id));
        setSearch({ key, provider: ok[0].provider, places, next: ok.length === 1 && wanted.length === 1 ? ok[0].next : null });
        setState('idle');
      } catch (e) {
        if (e.name === 'AbortError' || ctl.signal.aborted) return;
        setError(e); setState('error');
      }
    })();
    return () => ctl.abort();
  }, [key, retry]); // eslint-disable-line react-hooks/exhaustive-deps

  const more = async () => {
    setState('more');
    try {
      const r = await post('/api/places/search', { lat: Number(area.lat.toFixed(3)), lng: Number(area.lng.toFixed(3)), radius, openNow, ...wanted[0], pageToken: search.next });
      const have = new Set(search.places.map((p) => p.id));
      setSearch({ ...search, places: [...search.places, ...r.places.filter((p) => !have.has(p.id))], next: r.next });
      setLimit((l) => l + PAGE);
      setState('idle');
    } catch (e) { setError(e); setState('idle'); }
  };

  const fresh = search?.key === key;
  const provider = search?.provider;
  const rated = provider !== 'osm';
  const sorting = !rated && SORTS.find((s) => s.value === sort).needsRatings ? 'match' : sort;
  const categories = useMemo(() => wanted.map((w) => w.category).filter(Boolean), [wanted]);
  const medical = need ? need.kind === 'medical' || need.kind === 'watch' : Boolean(cat && categoryById[cat].medical);
  const rows = useMemo(() => (area && fresh ? arrange(search.places, { area, radius, sort: sorting, need, categories, medical, openNow: openNow && rated, minRating: good && rated ? 4 : 0 }) : []), [area, fresh, search, radius, sorting, need, categories, medical, openNow, rated, good]);
  const shown = useMemo(() => rows.slice(0, limit), [rows, limit]);

  const select = (id) => { setActive(id); cards.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const wider = RADII[RADII.indexOf(radius) + 1];

  return (
    <>
      <PageHeader title="Discover near you">Real clinics, professionals, salons and shops, from live map data. No photo or account needed.</PageHeader>

      <div className="mx-auto max-w-page px-3 sm:px-8">
        <section aria-label="Location" className="glass-thick relative z-20 p-6 sm:p-9">
          {area && !picking ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="flex min-w-0 items-start gap-3 text-lg"><MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" strokeWidth={1.6} aria-hidden /><span className="min-w-0"><span className="text-espresso-soft">Searching around </span><strong className="font-semibold">{area.label}</strong></span></p>
              <div className="-mx-3 flex flex-wrap">
                {area.exact ? <Button look="quiet" size="sm" icon={RefreshCw} onClick={locate} disabled={status === 'asking'}>{status === 'asking' ? 'Updating' : 'Refresh'}</Button> : <Button look="quiet" size="sm" icon={LocateFixed} onClick={locate} disabled={status === 'asking'}>{status === 'asking' ? 'Waiting' : 'Use my location'}</Button>}
                <Button look="quiet" size="sm" onClick={() => setPicking(true)}>Change area</Button>
                <Button look="quiet" size="sm" onClick={forget}>Forget</Button>
              </div>
              {status !== 'idle' && status !== 'asking' ? <p role="alert" className="w-full text-rose">Your location could not be updated, so results stay around this area. Choose “Change area” to search by name.</p> : null}
            </div>
          ) : <AreaPicker onDone={() => setPicking(false)} />}
          {area && picking ? <Button look="quiet" size="sm" icon={X} className="mt-4" onClick={() => setPicking(false)}>Keep {area.exact ? 'my current location' : 'this area'}</Button> : null}
        </section>

        <section aria-label="What to look for" className="mt-5 px-2 sm:px-0">
          <form role="search" className="relative" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) browse({ q: typed.trim() }); }}>
            <label htmlFor="find" className="sr-only">Search by service, professional or business name</label>
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gold" strokeWidth={1.7} aria-hidden />
            <input id="find" type="search" enterKeyHint="search" maxLength={80} className="field !rounded-full !py-4 !pl-14 !pr-32" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Service or name" />
            <button type="submit" className="key-dark absolute right-2 top-1/2 min-h-[2.75rem] -translate-y-1/2 px-5 font-semibold">Search</button>
          </form>

          <div className="no-bar -mx-5 mt-5 flex gap-2.5 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Kinds of place">
            {needs.length ? <Chip on={Boolean(need)} onClick={() => browse({ need: needs[0].id })}>For my concerns</Chip> : null}
            {GROUPS.map((g) => <Chip key={g.id} on={shownGroup === g.id} onClick={() => browse({ group: g.id })}>{g.label}</Chip>)}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={need ? 'need' : shownGroup ?? 'q'} initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
              {need ? (
                <div className="mt-4 border-l-2 border-champagne pl-5">
                  {needs.length > 1 ? <div className="mb-4 flex flex-wrap gap-2">{needs.map((n) => <Chip key={n.id} on={n.id === need.id} onClick={() => browse({ need: n.id })}>{n.title}</Chip>)}</div> : null}
                  <p className="max-w-3xl text-lg">{need.why}</p>
                </div>
              ) : shownGroup ? (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`${groupById[shownGroup].label} categories`}>
                  {CATEGORIES.filter((c) => c.group === shownGroup).map((c) => <Chip key={c.id} on={cat === c.id} onClick={() => browse(cat === c.id ? { group: shownGroup } : { cat: c.id })}>{c.label}</Chip>)}
                </div>
              ) : <p className="mt-4 text-lg">Results for “{q}” <button type="button" className="link ml-2 font-semibold" onClick={() => browse({ group: 'skincare' })}>Clear search</button></p>}
            </motion.div>
          </AnimatePresence>
          {!needs.length ? <p className="mt-4 text-espresso-soft">Not sure who to see? <Link className="link font-semibold" to="/assessment">Tell Luxora your concerns</Link> and it will narrow this down.</p> : null}
        </section>

        {area ? (
          <>
            <div className="mt-7 flex flex-wrap items-end gap-x-8 gap-y-5 px-2 sm:px-0">
              <div className="w-full max-w-md"><Segmented label="Distance in km" options={RADII.map((r) => ({ value: r, label: String(r) }))} value={radius} onChange={(r) => set({ km: r })} /></div>
              <label className="block"><span className="mb-3 block font-semibold">Sort by</span>
                <span className="relative block"><select className="field !min-w-[11rem] appearance-none !rounded-full !pr-11 font-semibold" value={sorting} onChange={(e) => set({ sort: e.target.value })}>{SORTS.map((s) => <option key={s.value} value={s.value} disabled={s.needsRatings && !rated}>{s.label}{s.needsRatings && !rated ? ' (needs ratings)' : ''}</option>)}</select><ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gold" aria-hidden /></span>
              </label>
              {rated ? <div className="flex gap-2.5 pb-1"><Chip on={openNow} onClick={() => set({ open: !openNow })}>Open now</Chip><Chip on={good} onClick={() => set({ good: !good })}>4.0 and up</Chip></div> : null}
            </div>

            <div ref={list} className={`mt-6 grid gap-5 ${provider && !canMap(provider) ? '' : 'lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]'}`}>
              <section aria-label="Results" aria-busy={state === 'busy'} className="order-2 min-w-0 lg:order-1">
                <div className="mb-4 flex min-h-[1.75rem] flex-wrap items-center justify-between gap-3 px-2 sm:px-0">
                  <p role="status" className="font-semibold">{state === 'busy' ? 'Searching the map' : state === 'error' ? '' : `${rows.length}${search?.next ? '+' : ''} ${rows.length === 1 ? 'place' : 'places'} within ${radius} km`}</p>
                  {fresh && state !== 'busy' ? <SourceCredit provider={provider} /> : null}
                </div>

                {state === 'busy' ? <Skeletons /> : state === 'error' ? (
                  <div role="alert" className="glass flex flex-col items-start gap-4 p-7 sm:p-9">
                    <CircleAlert className="h-7 w-7 text-rose" strokeWidth={1.5} aria-hidden />
                    <div><h2 className="text-heading">The search did not finish</h2><p className="mt-2 max-w-md text-espresso-soft">{error.message}</p></div>
                    <Button look="glass" icon={RefreshCw} onClick={() => setRetry((n) => n + 1)}>Try again</Button>
                  </div>
                ) : rows.length ? (
                  <>
                    {medical ? <p className="mb-4 rounded-3xl bg-white/45 px-5 py-4 text-base leading-snug">Map listings do not prove medical qualifications. Before you book, ask for the doctor’s registration number and check it on the <a className="link" href="https://www.nmc.org.in/information-desk/indian-medical-register/" target="_blank" rel="noreferrer">Indian Medical Register</a>.</p> : null}
                    {!rated ? <p className="mb-4 rounded-3xl bg-white/45 px-5 py-4 text-base leading-snug">These are real places from OpenStreetMap, which volunteers maintain. It has no ratings or reviews, and some businesses are missing.</p> : null}
                    <ol className="grid gap-4">
                      {shown.map((p, i) => (
                        <motion.li key={p.id} layout="position" ref={(el) => { cards.current[p.id] = el; }} initial={{ opacity: 0, filter: 'blur(10px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.45, ease, delay: Math.min(i % PAGE, 7) * 0.05 }}>
                          <PlaceCard place={p} index={i + 1} active={active === p.id} onHover={setActive} />
                        </motion.li>
                      ))}
                    </ol>
                    {rows.length > limit || search.next ? <div className="mt-6 flex justify-center"><Button look="glass" disabled={state === 'more'} onClick={() => (rows.length > limit ? setLimit((l) => l + PAGE) : more())}>{state === 'more' ? 'Loading' : 'Show more places'}</Button></div> : null}
                    {sorting === 'rating' ? <p className="mt-5 px-2 text-base text-espresso-soft">“Highest rated” counts how many people rated a place, so a single five-star rating does not outrank hundreds of good ones.</p> : null}
                  </>
                ) : fresh ? (
                  <div className="glass flex flex-col items-start gap-4 p-7 sm:p-9">
                    <SearchX className="h-7 w-7 text-gold" strokeWidth={1.5} aria-hidden />
                    <div><h2 className="text-heading">Nothing found within {radius} km</h2><p className="mt-2 max-w-md text-espresso-soft">{openNow || good ? 'Your filters may be hiding places. Turn off “Open now” or “4.0 and up”, or look further out.' : rated ? 'Try a wider radius, a broader category or another area.' : 'OpenStreetMap may simply not list it. Try a wider radius, a broader category or a shorter name.'}</p></div>
                    <div className="flex flex-wrap gap-3">
                      {wider ? <Button look="glass" onClick={() => set({ km: wider })}>Search within {wider} km</Button> : null}
                      {openNow || good ? <Button look="glass" onClick={() => set({ open: null, good: null })}>Clear filters</Button> : null}
                    </div>
                  </div>
                ) : null}
              </section>
              {(provider ? canMap(provider) : state !== 'error') ? (
                <div className="order-1 h-[46svh] min-h-[19rem] lg:sticky lg:top-28 lg:order-2 lg:h-[calc(100svh-9rem)]">
                  {provider ? <PlaceMap provider={provider} places={shown} area={area} radius={radius} activeId={active} onSelect={select} className="h-full" /> : <div className="shimmer h-full rounded-[2rem]" />}
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </>
  );
}

const Skeletons = () => (
  <div className="grid gap-4" aria-hidden>
    {[0, 1, 2, 3].map((i) => <div key={i} className="glass flex gap-4 p-6"><div className="shimmer h-8 w-8 rounded-full" /><div className="flex-1"><div className="shimmer h-6 w-3/5 rounded-full" /><div className="shimmer mt-3 h-4 w-2/5 rounded-full" /><div className="shimmer mt-3 h-4 w-4/5 rounded-full" /></div></div>)}
  </div>
);
