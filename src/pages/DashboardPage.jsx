import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, FileText, MapPin, PenLine, ScanFace, Sparkles, Trash2, X } from 'lucide-react';
import { motion } from 'framer-motion';
import CareNeeds from '../components/CareNeeds';
import { Rating } from '../components/discover/PlaceParts';
import PageHeader from '../components/PageHeader';
import Gauge from '../components/reading/Gauge';
import RoutineSteps from '../components/RoutineSteps';
import Button from '../components/ui/Button';
import { Empty } from '../components/ui/Overlay';
import { concernBy, GROOMING, SKIN_TYPES } from '../data/concerns';
import { productCollections } from '../data/siteContent';
import { useArea } from '../lib/area';
import { buildCare, describeProfile, hasProfile, helpfulIngredients } from '../lib/care';
import { metricsFor, summarise } from '../lib/insights';
import { ease, Focus } from '../lib/motion';
import { distanceKm, getStatus, niceKm, placePath, post } from '../lib/places';
import { buildRoutine, labelOf } from '../lib/routine';
import { niceDate, useStore } from '../lib/store';

const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '');

export default function DashboardPage() {
  const store = useStore();
  const { profile, readings, saved, shelf } = store;
  const latest = useMemo(() => ({ skin: readings.find((r) => r.kind === 'skin'), hair: readings.find((r) => r.kind === 'hair') }), [readings]);
  const needs = useMemo(() => buildCare(profile), [profile]);
  const routine = useMemo(() => buildRoutine(profile, latest), [profile, latest]);
  const ready = hasProfile(profile) || profile.assessedAt;

  if (!ready && !readings.length && !saved.places.length && !saved.products.length && !shelf.length) {
    return (
      <>
        <PageHeader title="Your dashboard">Your profile, recommendations, saved places and progress will live here, in this browser only.</PageHeader>
        <div className="mx-auto max-w-page px-3 sm:px-8"><Focus className="glass-thick p-7 sm:p-12"><Empty icon={Sparkles} title="Start with a few questions" to="/assessment" action="Build my profile">About two minutes. Or skip it and go straight to Discover: no profile is needed to find places near you.</Empty><Link to="/discover" className="link mt-3 inline-block py-2 font-semibold">Discover near you</Link></Focus></div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={profile.name ? `${profile.name}’s dashboard` : 'Your dashboard'} aside={<div className="flex flex-wrap gap-3 lg:mb-2">{needs.some((n) => n.kind === 'medical' || n.kind === 'watch') ? <Button to="/appointment" icon={FileText}>Appointment sheet</Button> : null}<Button to="/assessment" look="glass" icon={PenLine}>Update my answers</Button></div>}>
        {profile.assessedAt ? `Profile last updated on ${niceDate(profile.assessedAt)}.` : 'Everything here comes from your own answers and photos.'}
      </PageHeader>

      <div className="mx-auto grid max-w-page items-start gap-5 px-3 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Focus as="section" className="glass-thick p-6 sm:p-10"><Profile latest={latest} needs={needs} /></Focus>
        <Focus as="section" order={1} className="glass p-6 sm:p-9">
          <h2 className="text-heading">My recommendations</h2>
          {needs.length ? <div className="mt-6"><CareNeeds needs={needs} links /></div> : <p className="mt-4 text-espresso-soft">You have not chosen any concerns, so there is nobody you need to see. <Link className="link font-semibold" to="/assessment">Add a concern</Link></p>}
        </Focus>

        <Focus as="section" className="glass-dark p-6 sm:p-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-heading">My beauty routine</h2><Link className="link py-2 font-semibold" to="/routine">See every step and why</Link></div>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div><h3 className="mb-2 text-sub text-[#f3d8a5]">Morning</h3><RoutineSteps steps={routine.morning} dark detail={false} /></div>
            <div><h3 className="mb-2 text-sub text-[#f3d8a5]">Evening</h3><RoutineSteps steps={routine.evening} dark detail={false} /></div>
          </div>
        </Focus>
        <Focus as="section" order={1} className="glass p-6 sm:p-9"><Skin reading={latest.skin} hair={latest.hair} count={readings.length} /></Focus>

        <Focus as="section" className="glass p-6 sm:p-9 lg:col-span-2"><SavedPlaces /></Focus>
        <Focus as="section" className="glass p-6 sm:p-9 lg:col-span-2"><SavedProducts profile={profile} /></Focus>
      </div>
    </>
  );
}

function Profile({ latest, needs }) {
  const { profile, insight, setInsight, shelf } = useStore();
  const [ai, setAi] = useState(false);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const { told, seen } = describeProfile(profile, latest);
  useEffect(() => { let live = true; getStatus().then((s) => live && setAi(s.ai)); return () => { live = false; }; }, []);

  const write = async () => {
    setState('busy'); setError('');
    try {
      const { concerns, durations, skinType, sensitive, grooming, products, avoid, avoidNotes } = profile;
      const r = await post('/api/insight', { concerns, durations, skinType, sensitive, grooming, products, avoid, avoidNotes, professional: needs[0]?.professional });
      setInsight({ ...r.insight, at: Date.now() });
    } catch (e) { setError(e.message); }
    setState('idle');
  };

  const rows = [
    ['Skin', `${labelOf(SKIN_TYPES, profile.skinType)}${profile.sensitive ? ', reacts easily' : ''}`],
    ['My concerns', told.length ? told.join(', ') : 'None chosen'],
    ['Salon wishes', GROOMING.filter((g) => profile.grooming.includes(g.value)).map((g) => g.label).join(', ') || 'None chosen'],
    ['What I use', [...shelf.map((p) => p.name), profile.products].filter(Boolean).join(', ') || <Link className="link" to="/check">Add a product by its label</Link>],
    ['Keep out', [...profile.avoid, profile.avoidNotes].filter(Boolean).join(', ') || 'Nothing listed'],
  ];
  return (
    <>
      <h2 className="text-heading">My beauty profile</h2>
      <dl className="mt-5">{rows.map(([k, v]) => <div key={k} className="grid gap-x-6 border-t border-gold/25 py-3.5 sm:grid-cols-[9rem_1fr]"><dt className="text-espresso-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      <div className="mt-3 rounded-3xl bg-white/45 p-5">
        <p className="font-semibold">What your photo showed</p>
        <p className="mt-1 text-espresso-soft">{seen.length ? `On ${niceDate(latest.skin.at)} the camera picked up ${list(seen)}. This describes one photo in one light. It is a cosmetic observation, not a diagnosis.` : latest.skin ? 'Nothing stood out in your latest photo. Light and camera affect this, so trust how your skin feels too.' : 'No photo added, so this profile rests on your answers alone.'}</p>
      </div>
      {insight ? (
        <motion.div initial={{ opacity: 0, filter: 'blur(10px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease }} className="mt-7 border-t border-gold/25 pt-6">
          <h3 className="text-heading">{insight.headline}</h3>
          <p className="mt-3 max-w-prose text-lg">{insight.summary}</p>
          <ol className="mt-4 grid gap-3">{insight.priorities.map((p) => <li key={p.title}><strong className="font-semibold">{p.title}.</strong> <span className="text-espresso-soft">{p.why}</span></li>)}</ol>
          <p className="mt-5 font-semibold">Worth asking at your appointment</p>
          <ul className="mt-1 list-disc pl-5 text-espresso-soft">{insight.questions.map((q) => <li key={q}>{q}</li>)}</ul>
          <p className="mt-4 text-base text-espresso-soft">Written by Gemini from your answers on {niceDate(insight.at)}. AI can be wrong, and this is not medical advice. <button type="button" className="link font-semibold" onClick={() => setInsight(null)}>Remove it</button></p>
        </motion.div>
      ) : ai && profile.concerns.length ? (
        <div className="mt-6 flex flex-col items-start gap-3">
          <Button look="glass" icon={Sparkles} onClick={write} disabled={state === 'busy'}>{state === 'busy' ? 'Writing your profile' : 'Put this into words'}</Button>
          <p className="max-w-prose text-base text-espresso-soft">This sends your answers, including what you use and avoid, to Google’s Gemini. Your name, photos and location are not sent.</p>
        </div>
      ) : null}
      {error ? <p role="alert" className="mt-3 text-rose">{error}</p> : null}
    </>
  );
}

function Skin({ reading, hair, count }) {
  const shown = reading ?? hair;
  if (!shown) return <><h2 className="text-heading">My skin analysis</h2><div className="mt-5"><Empty icon={ScanFace} title="No photo yet" to="/analysis" action="Add a photo">Optional. It gives you measurements you can compare over time.</Empty></div></>;
  const defs = metricsFor(shown.kind);
  return (
    <>
      <h2 className="text-heading">{shown.kind === 'hair' ? 'My hair analysis' : 'My skin analysis'}</h2>
      <p className="mt-2 text-espresso-soft">{summarise(shown)}, on {niceDate(shown.at)}.</p>
      <dl className="mt-5 grid gap-5">{Object.entries(shown.metrics).map(([k, m]) => <div key={k}><div className="mb-2 flex justify-between gap-4"><dt>{defs[k].label}</dt><dd className="font-semibold">{defs[k].levels[m.level]}</dd></div><Gauge metric={defs[k]} value={m.value} /></div>)}</dl>
      <div className="mt-7 flex flex-wrap gap-3"><Button look="glass" to={`/reading/${shown.id}`}>Open this reading</Button><Button look="quiet" to="/journal">{count > 1 ? `My progress across ${count} readings` : 'My progress'}</Button></div>
    </>
  );
}

function SavedPlaces() {
  const { saved, toggleSavedPlace, notify } = useStore();
  const { area } = useArea();
  const [data, setData] = useState({});
  const ids = saved.places.map((p) => p.id).join();
  useEffect(() => {
    const ctl = new AbortController();
    // Google names may not be stored, so saved places are looked up when shown.
    saved.places.slice(0, 12).filter((p) => p.provider === 'google' && !data[p.id]).forEach((p) => {
      post('/api/places/details', { provider: p.provider, id: p.id }, ctl.signal).then((r) => setData((d) => ({ ...d, [p.id]: r.place }))).catch((e) => { if (e.name !== 'AbortError') setData((d) => ({ ...d, [p.id]: { failed: e.message } })); });
    });
    return () => ctl.abort();
  }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps
  const remove = (p) => { toggleSavedPlace(p); notify('Place removed.', { label: 'Undo', run: () => toggleSavedPlace(p) }); };
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-heading">Saved salons and clinics</h2><Link className="link py-2 font-semibold" to="/discover">Find more nearby</Link></div>
      {saved.places.length ? (
        <ul className="mt-5 grid gap-x-10 md:grid-cols-2">
          {saved.places.map((p) => {
            const d = data[p.id];
            return (
              <li key={p.id} className="flex items-center gap-3 border-t border-gold/25 py-3.5">
                <MapPin className="h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />
                <div className="min-w-0 flex-1"><Link to={placePath(p)} className="link font-semibold">{d?.name ?? p.name ?? (d?.failed ? 'Saved place' : 'Loading')}</Link><p className="flex flex-wrap gap-x-4 text-base text-espresso-soft">{d?.failed ? d.failed : d ? <><Rating place={d} />{area ? <span>{niceKm(distanceKm(area, d))} away</span> : null}</> : `Saved on ${niceDate(p.at)}`}</p></div>
                <button type="button" aria-label={`Remove ${d?.name ?? p.name ?? 'saved place'}`} onClick={() => remove(p)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/70"><Trash2 className="h-5 w-5" strokeWidth={1.5} aria-hidden /></button>
              </li>
            );
          })}
        </ul>
      ) : <div className="mt-5"><Empty icon={Bookmark} title="No places saved" to="/discover" action="Discover near you">Bookmark a clinic or salon and it will be here when you are ready to call.</Empty></div>}
    </>
  );
}

function SavedProducts({ profile }) {
  const { saved, toggleSaved } = useStore();
  const products = productCollections.filter((p) => saved.products.includes(p.title));
  const helps = helpfulIngredients(profile);
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <h2 className="text-heading">Saved products</h2>
        {products.length ? <ul className="mt-5">{products.map((p) => <li key={p.title} className="flex items-center gap-4 border-t border-gold/25 py-3"><img src={p.image} alt="" width="1000" height="1250" loading="lazy" className="h-20 w-16 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="font-semibold leading-tight">{p.title}</p><p className="text-base text-espresso-soft">{p.when}</p></div><button type="button" aria-label={`Remove ${p.title}`} onClick={() => toggleSaved('products', p.title)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/70"><X className="h-5 w-5" strokeWidth={1.5} aria-hidden /></button></li>)}</ul> : <p className="mt-4 text-espresso-soft">Nothing saved. <Link className="link font-semibold" to="/formulas">Browse formulas</Link></p>}
      </div>
      <div>
        <h2 className="text-heading">Ingredients to look for</h2>
        {helps.length ? <><p className="mt-4 text-espresso-soft">Commonly used for {list(profile.concerns.filter((c) => concernBy[c]?.helps.length).map((c) => concernBy[c].label.toLowerCase()))}. Introduce one at a time and patch test first.</p><ul className="mt-4 flex flex-wrap gap-2.5">{helps.map((i) => <li key={i} className="rounded-full border border-gold/40 bg-white/40 px-4 py-2 font-semibold">{i}</li>)}</ul></> : <p className="mt-4 text-espresso-soft">{profile.concerns.length ? 'Nothing specific. Your answers point to a professional rather than an ingredient.' : 'Choose a concern to see what tends to help.'}</p>}
      </div>
    </div>
  );
}
