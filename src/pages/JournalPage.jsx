import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, ListChecks, MoveHorizontal, ScanFace, ScanLine, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import MetricTabs from '../components/reading/MetricTabs';
import RoutineSteps from '../components/RoutineSteps';
import Trend from '../components/Trend';
import Button from '../components/ui/Button';
import { Empty } from '../components/ui/Overlay';
import { Segmented } from '../components/ui/Segmented';
import { productCollections } from '../data/siteContent';
import { metricsFor, summarise } from '../lib/insights';
import { ease, Focus } from '../lib/motion';
import { niceDate, today, useStore } from '../lib/store';

const KINDS = [{ value: 'skin', label: 'Skin' }, { value: 'hair', label: 'Hair' }];

function greeting(name) {
  const h = new Date().getHours();
  const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${part}, ${name}` : part;
}

export default function JournalPage() {
  const store = useStore();
  const { readings, profile } = store;
  const newest = readings[0];
  const [kind, setKind] = useState(newest?.kind ?? 'skin');
  const list = readings.filter((r) => r.kind === kind);
  const days = newest ? Math.floor((Date.now() - newest.at) / 864e5) : null;

  return (
    <>
      <PageHeader title={greeting(profile.name)} aside={<Button to="/analysis" icon={ScanFace} className="self-start lg:mb-2">New reading</Button>}>
        {newest ? `${readings.length} ${readings.length === 1 ? 'reading' : 'readings'} so far, the last one ${days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`}.` : 'Your readings, routine and saved ideas live here, in this browser only.'}
      </PageHeader>

      <div className="mx-auto grid max-w-page items-start gap-5 px-3 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Focus as="section" className="glass-thick p-6 sm:p-9"><Progress list={list} kind={kind} setKind={setKind} /></Focus>
        <Focus as="section" order={1} className="glass-dark p-6 sm:p-9"><Today /></Focus>
      </div>

      {readings.length ? <History list={list} kind={kind} setKind={setKind} /> : null}
      <Saved />
    </>
  );
}

function Progress({ list, kind, setKind }) {
  const defs = metricsFor(kind);
  const [picked, setPicked] = useState('redness');
  const key = defs[picked] ? picked : Object.keys(defs)[0];
  const points = useMemo(() => [...list].reverse().slice(-10).map((r) => ({ at: r.at, ...r.metrics[key] })), [list, key]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-heading">How things are moving</h2>
        <div className="w-44"><Segmented hideLabel label="Show" options={KINDS} value={kind} onChange={setKind} /></div>
      </div>
      {points.length ? (
        <>
          <div className="mt-5"><MetricTabs defs={defs} metrics={list[0].metrics} value={key} onChange={setPicked} /></div>
          <div id="metric-panel" role="tabpanel" aria-labelledby={`tab-${key}`} className="mt-6"><Trend key={`${kind}${key}`} def={defs[key]} points={points} /></div>
          {points.length === 1 ? <p className="mt-2 text-base text-espresso-soft">One point so far. Take the next photo in the same spot and light, in a week or two.</p> : null}
        </>
      ) : (
        <div className="mt-6"><Empty icon={ScanLine} title={`No ${kind} readings yet`} to={`/analysis${kind === 'hair' ? '?mode=hair' : ''}`} action={`Analyse my ${kind}`}>Your first one sets the starting point. Later ones show what changes.</Empty></div>
      )}
    </>
  );
}

function Today() {
  const { routine, ticks, toggleTick } = useStore();
  const day = today();
  const done = ticks[day] ?? [];
  if (!routine) {
    return (
      <>
        <h2 className="text-heading">Today</h2>
        <p className="mt-4 max-w-sm text-[#e5d2ba]">Save a routine and its steps appear here each day, ready to tick off.</p>
        <Button to="/routine" look="glass" icon={ListChecks} className="mt-7">Build my routine</Button>
      </>
    );
  }
  const parts = [['Morning', routine.steps.morning, 'am'], ['Evening', routine.steps.evening, 'pm']];
  const all = parts.flatMap(([, steps, p]) => steps.map((s) => `${p}:${s.id}`));
  const count = all.filter((s) => done.includes(s)).length;
  const r = 27, c = 2 * Math.PI * r;
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div><h2 className="text-heading">Today</h2><p className="text-[#dcc8b0]" aria-live="polite">{count === all.length ? 'All done. Rest well.' : `${count} of ${all.length} steps done`}</p></div>
        <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden>
          <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="5" />
          <motion.circle cx="32" cy="32" r={r} fill="none" stroke="#e0bf86" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - count / all.length), opacity: count ? 1 : 0 }} transition={{ duration: 0.7, ease }} />
        </svg>
      </div>
      {parts.map(([title, steps, p]) => (
        <div key={title} className="mt-6">
          <h3 className="mb-1 text-sub text-[#f3d8a5]">{title}</h3>
          <RoutineSteps steps={steps} dark detail={false} done={done.filter((d) => d.startsWith(`${p}:`)).map((d) => d.slice(3))} onToggle={(id) => toggleTick(day, `${p}:${id}`)} />
        </div>
      ))}
      <Link to="/routine" className="link mt-5 inline-block py-2 font-semibold">Change my routine</Link>
    </>
  );
}

function History({ list, kind, setKind }) {
  const [picking, setPicking] = useState(false);
  const [pair, setPair] = useState([]);
  const withPhotos = list.filter((r) => r.photo);
  const chosen = pair.map((id) => list.find((r) => r.id === id)).filter(Boolean).sort((a, b) => a.at - b.at);
  const pick = (id) => setPair((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p.slice(-1), id]));
  const stop = () => { setPicking(false); setPair([]); };

  return (
    <section className="mx-auto max-w-page px-5 pt-24 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h2 className="text-title">Past readings</h2>
        <div className="flex flex-wrap items-center gap-3">
          {withPhotos.length > 1 ? <Button look="glass" icon={picking ? X : MoveHorizontal} onClick={() => (picking ? stop() : setPicking(true))}>{picking ? 'Stop comparing' : 'Compare two'}</Button> : null}
          <div className="w-44"><Segmented hideLabel label="Show" options={KINDS} value={kind} onChange={(v) => { stop(); setKind(v); }} /></div>
        </div>
      </div>
      {picking && chosen.length < 2 ? <p className="mt-5 text-lg" role="status">{chosen.length ? 'Now choose a second photo.' : 'Choose two photos to lay side by side.'}</p> : null}
      <AnimatePresence>{chosen.length === 2 ? <Compare key={pair.join()} a={chosen[0]} b={chosen[1]} /> : null}</AnimatePresence>
      {list.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((r) => {
            const on = pair.includes(r.id);
            const body = (
              <>
                {r.photo ? <img src={r.photo} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-1000 ease-focus group-hover:scale-105" /> : <span className="grid aspect-[4/5] w-full place-items-center bg-nude/70 p-4 text-center text-base text-espresso-soft">Photo not kept</span>}
                <span className="glass glass-milk absolute inset-x-2 bottom-2 block !rounded-[1.15rem] px-4 py-3 text-left"><span className="block font-semibold leading-tight">{summarise(r)}</span><span className="text-base">{niceDate(r.at)}</span></span>
              </>
            );
            const cls = `group relative block w-full overflow-hidden rounded-[1.6rem] shadow-[0_26px_40px_-30px_rgba(84,50,24,0.7)] transition-shadow ${on ? 'ring-4 ring-gold' : ''}`;
            return <li key={r.id}>{picking ? <button type="button" disabled={!r.photo} aria-pressed={on} onClick={() => pick(r.id)} className={`${cls} disabled:opacity-40`}>{body}</button> : <Link to={`/reading/${r.id}`} className={cls}>{body}</Link>}</li>;
          })}
        </ul>
      ) : <div className="mt-8"><Empty icon={ScanLine} title={`No ${kind} readings yet`} to={`/analysis${kind === 'hair' ? '?mode=hair' : ''}`} action={`Analyse my ${kind}`}>Switch back to see your other readings, or add one now.</Empty></div>}
    </section>
  );
}

/** The real before and after: two of your own photos, and the numbers under them. */
function Compare({ a, b }) {
  const [split, setSplit] = useState(50);
  const defs = metricsFor(a.kind);
  return (
    <motion.div initial={{ opacity: 0, filter: 'blur(14px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} className="glass-thick mt-8 grid gap-8 p-4 sm:p-6 lg:grid-cols-2">
      <div className="compare relative aspect-[4/5] overflow-hidden rounded-[1.9rem]">
        <img src={a.photo} alt={`Earlier photo, ${niceDate(a.at)}`} className="absolute inset-0 h-full w-full object-cover" />
        <img src={b.photo} alt={`Later photo, ${niceDate(b.at)}`} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 0 0 ${split}%)` }} />
        <div aria-hidden className="compare-handle pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: `${split}%` }}><span className="glass-key absolute top-3/4 grid h-14 w-14 -translate-x-1/2 place-items-center"><MoveHorizontal className="h-5 w-5" /></span></div>
        <input type="range" min="0" max="100" value={split} aria-label="Move between the earlier and later photo" onChange={(e) => setSplit(Number(e.target.value))} />
      </div>
      <div className="px-3 pb-3 lg:py-5">
        <h3 className="text-heading">{niceDate(a.at)} and {niceDate(b.at)}</h3>
        <table className="mt-5 w-full text-left tabular-nums">
          <thead className="text-base text-espresso-soft"><tr><th className="py-2 font-normal">Measurement</th><th className="py-2 font-normal">Earlier</th><th className="py-2 font-normal">Later</th></tr></thead>
          <tbody>{Object.keys(defs).map((k) => <tr key={k} className="border-t border-gold/30"><th className="py-3.5 font-semibold">{defs[k].label}</th><td>{a.metrics[k].value}</td><td className="font-semibold">{b.metrics[k].value} <span className="font-normal text-espresso-soft">{defs[k].unit}</span></td></tr>)}</tbody>
        </table>
        <p className="mt-4 text-base text-espresso-soft">Different light can move these numbers more than your skin does. Trust changes that repeat.</p>
      </div>
    </motion.div>
  );
}

function Saved() {
  const { saved, toggleSaved } = useStore();
  const products = productCollections.filter((p) => saved.products.includes(p.title));
  const none = !products.length && !saved.ingredients.length;
  return (
    <section className="mx-auto max-w-page px-5 pt-24 sm:px-8">
      <h2 className="text-title">Saved</h2>
      {none ? <div className="mt-6"><Empty icon={Bookmark} title="Nothing saved yet" to="/formulas" action="Browse formulas">Bookmark a formula or ingredient and it will be here when you want it.</Empty></div> : null}
      {products.length ? (
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.title} className="glass flex items-center gap-4 p-3">
              <img src={p.image} alt="" width="1000" height="1250" loading="lazy" className="h-28 w-24 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1"><p className="font-semibold leading-tight">{p.title}</p><p className="mt-1 text-base leading-snug text-espresso-soft">{p.when}</p></div>
              <button type="button" aria-label={`Remove ${p.title}`} onClick={() => toggleSaved('products', p.title)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/70"><X className="h-5 w-5" strokeWidth={1.6} aria-hidden /></button>
            </li>
          ))}
        </ul>
      ) : null}
      {saved.ingredients.length ? (
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {saved.ingredients.map((n) => <li key={n} className="glass-key flex items-center pl-5 pr-1 font-semibold">{n}<button type="button" aria-label={`Remove ${n}`} onClick={() => toggleSaved('ingredients', n)} className="grid h-11 w-11 place-items-center rounded-full"><X className="h-4 w-4" aria-hidden /></button></li>)}
        </ul>
      ) : null}
    </section>
  );
}
