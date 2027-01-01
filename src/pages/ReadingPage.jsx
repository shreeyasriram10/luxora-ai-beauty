import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleCheck, FlaskConical, Info, Trash2, TriangleAlert } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Gauge from '../components/reading/Gauge';
import MapStage from '../components/reading/MapStage';
import MetricTabs from '../components/reading/MetricTabs';
import { useMaps } from '../components/reading/useMaps';
import Button from '../components/ui/Button';
import { Empty } from '../components/ui/Overlay';
import { productCollections } from '../data/siteContent';
import { SKIN_REGIONS } from '../lib/analysis/regions';
import { explain, metricsFor, summarise } from '../lib/insights';
import { ease, Focus } from '../lib/motion';
import { buildRoutine } from '../lib/routine';
import { niceDate, useStore } from '../lib/store';

const labToCss = ({ L, a, b }) => `lab(${L}% ${a} ${b})`;

export default function ReadingPage() {
  const { id } = useParams();
  const { readings } = useStore();
  const reading = readings.find((r) => r.id === id);
  if (!reading) {
    return (
      <div className="mx-auto max-w-page px-5 pt-44 sm:px-8">
        <Empty title="This reading is not in your journal" to="/analysis" action="Analyse a photo">It may have been deleted, or made in another browser. Readings stay on the device that made them.</Empty>
      </div>
    );
  }
  return <Reading key={id} reading={reading} />;
}

function Reading({ reading }) {
  const navigate = useNavigate();
  const { readings, profile, removeReading, restoreReading, notify } = useStore();
  const { kind, metrics } = reading;
  const defs = metricsFor(kind);
  const strongest = useMemo(() => Object.entries(metrics).sort((a, b) => b[1].value / defs[b[0]].max - a[1].value / defs[a[0]].max)[0][0], [metrics, defs]);
  const [key, setKey] = useState(strongest);
  const maps = useMaps(reading);
  const def = defs[key];
  const now = metrics[key];
  const previous = readings.find((r) => r.kind === kind && r.at < reading.at);
  const before = previous?.metrics[key];
  const diff = before ? Math.round((now.value - before.value) * 100) / 100 : null;
  const warnings = reading.checks.filter((c) => c.status === 'warn');
  const changes = useMemo(() => buildRoutine(profile, { [kind]: reading }).changes, [profile, kind, reading]);
  const shelf = productCollections.filter((p) => Object.entries(p.suits).some(([k, lvl]) => metrics[k] && (lvl === 0 ? metrics[k].level === 0 : metrics[k].level >= lvl)));
  const image = maps.image();
  const regions = now.by ? Object.entries(now.by).filter(([k]) => SKIN_REGIONS[k]) : [];

  const remove = () => {
    removeReading(reading.id);
    navigate('/journal');
    notify('Reading deleted.', { label: 'Undo', run: () => restoreReading(reading) });
  };

  return (
    <>
      <PageHeader title={summarise(reading)} aside={<Button look="quiet" icon={Trash2} onClick={remove} className="self-start max-lg:-ml-6 lg:self-auto">Delete this reading</Button>}>
        {kind === 'hair' ? 'Hair' : 'Skin'} reading from {niceDate(reading.at, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}
      </PageHeader>

      <section aria-label="Measurements" className="mx-auto max-w-page px-3 sm:px-8">
        <Focus className="glass-dark grid gap-6 p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          {maps.status === 'none' || maps.status === 'failed' ? (
            <div className="grid min-h-[20rem] place-items-center rounded-[1.75rem] bg-white/5 p-8 text-center text-[#e5d2ba]">
              <p className="max-w-xs">{maps.status === 'failed' ? 'The saved photo could not be reopened, so its maps are unavailable.' : 'The photo was not kept, so there are no maps. Your measurements are all here.'}</p>
            </div>
          ) : (
            <MapStage src={reading.photo} alt={`Your ${kind} photo with the ${def.label.toLowerCase()} map laid over it`} mapKey={key} label={def.label} status={maps.status} getMap={maps.getMap} ratio={image ? image.width / image.height : undefined} className="max-h-[80svh] w-full self-start rounded-[1.75rem] bg-black/20" />
          )}

          <div className="min-w-0 px-3 pb-5 pt-2 sm:px-4 lg:py-6 lg:pr-6">
            <MetricTabs defs={defs} metrics={metrics} value={key} onChange={setKey} dark />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={key} role="tabpanel" id="metric-panel" aria-labelledby={`tab-${key}`} initial={{ opacity: 0, filter: 'blur(10px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(10px)' }} transition={{ duration: 0.25, ease }} className="mt-8">
                <h2 className="text-title">{def.levels[now.level]}</h2>
                <div className="mt-2 flex items-center gap-2">
                  <p className="text-lg font-semibold tabular-nums">{now.value} <span className="font-normal text-[#dcc8b0]">{def.unit}</span></p>
                  <span className="tip-host relative">
                    <button type="button" aria-label={`How ${def.label.toLowerCase()} is measured`} aria-describedby={`tip-${key}`} className="grid h-11 w-11 place-items-center rounded-full text-[#e0bf86] hover:bg-white/10"><Info className="h-5 w-5" strokeWidth={1.6} aria-hidden /></button>
                    <span id={`tip-${key}`} role="tooltip" className="tip !bg-[#fff6e8] !text-espresso">{def.method}</span>
                  </span>
                </div>
                <div className="mt-5 pr-3"><Gauge metric={def} value={now.value} dark /></div>
                <p className="mt-8 max-w-prose text-lg text-[#f6e9d6]">{explain(key, now.level)}</p>
                {diff !== null ? <p className="mt-3 text-[#dcc8b0]">{diff === 0 ? 'The same as' : `${Math.abs(diff)} ${diff > 0 ? 'higher' : 'lower'} than`} your reading on {niceDate(previous.at)}.</p> : null}
                {regions.length > 1 ? (
                  <dl className="mt-7 grid gap-x-8 sm:grid-cols-2">
                    {regions.map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 border-t border-white/15 py-2.5"><dt>{SKIN_REGIONS[k].label}</dt><dd className="tabular-nums text-[#e9d3ae]">{key === 'redness' && v > 0 ? '+' : ''}{v.toFixed(key === 'texture' ? 2 : 1)}</dd></div>
                    ))}
                  </dl>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </Focus>
      </section>

      <div className="mx-auto mt-5 grid max-w-page gap-5 px-3 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Focus as="section" className="glass p-7 sm:p-9">
          <h2 className="text-heading">How far to trust this</h2>
          <ul className="mt-5">
            {reading.checks.map((c) => (
              <li key={c.id} className="flex gap-3 border-t border-gold/25 py-3.5">
                {c.status === 'ok' ? <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" strokeWidth={1.6} aria-hidden /> : <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose" strokeWidth={1.6} aria-hidden />}
                <div><p className="font-semibold">{c.title}</p>{c.tip ? <p className="text-base leading-snug text-espresso-soft">{c.tip}</p> : null}</div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-base text-espresso-soft">{warnings.length ? 'Treat the affected measurements as a rough guide. ' : ''}Low, medium and high are Luxora’s own bands, not clinical ones.</p>
        </Focus>

        <Focus as="section" order={1} className="glass flex flex-col p-7 sm:p-9">
          <h2 className="text-heading">{changes.length ? 'What it changes in your routine' : 'What it means for your routine'}</h2>
          {changes.length ? (
            <ul className="mt-5">{changes.map((c) => <li key={c.did} className="border-t border-gold/25 py-4"><p className="text-lg font-semibold">{c.did}</p><p className="text-espresso-soft">{c.because}.</p></li>)}</ul>
          ) : <p className="mt-4 max-w-prose text-lg text-espresso-soft">Nothing here calls for a change. Keep the basics steady and take another reading in two weeks.</p>}
          <div className="mt-auto flex flex-wrap gap-3 pt-7"><Button to="/routine">{changes.length ? 'Open my updated routine' : 'Open my routine'}</Button><Button to="/dashboard" look="glass">See it in my profile</Button><Button to={`/analysis${kind === 'hair' ? '?mode=hair' : ''}`} look="quiet">Take another reading</Button></div>
        </Focus>

        <Focus as="section" className="glass p-7 sm:p-9">
          <h2 className="text-heading">{kind === 'hair' ? 'Your colour, as lit' : 'Your skin tone, as lit'}</h2>
          <div className="mt-5 flex items-center gap-5">
            <span className="h-24 w-24 shrink-0 rounded-full shadow-[inset_0_6px_12px_rgba(255,255,255,0.6),inset_0_-10px_16px_rgba(70,36,14,0.35),0_16px_26px_-14px_rgba(84,50,24,0.7)]" style={{ background: kind === 'hair' ? `linear-gradient(135deg, ${labToCss({ ...reading.tone, L: reading.tone.light })}, ${labToCss(reading.tone)} 46%, ${labToCss({ ...reading.tone, L: reading.tone.shadow })})` : labToCss(reading.tone) }} aria-hidden />
            <div>
              {kind === 'hair' ? <p className="text-lg font-semibold">Highlight, body and shadow</p> : <p className="text-lg font-semibold">{reading.tone.undertone} undertone</p>}
              <p className="text-base leading-snug text-espresso-soft">{kind === 'hair' ? 'Sampled from your hair in this photo.' : `Hue angle ${reading.tone.hue}°, from your cheeks.`} Warm bulbs and screens shift this, so judge it in daylight.</p>
            </div>
          </div>
        </Focus>

        <Focus as="section" order={1} className="glass p-7 sm:p-9">
          <h2 className="text-heading">{shelf.length ? 'Formulas that suit this reading' : 'No formula needed'}</h2>
          {shelf.length ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {shelf.map((p) => (
                <li key={p.title} className="flex gap-4">
                  <img src={p.image} alt="" width="1000" height="1250" loading="lazy" className="h-28 w-24 shrink-0 rounded-2xl object-cover" />
                  <div><p className="font-semibold leading-tight">{p.title}</p><p className="mt-1 text-base leading-snug text-espresso-soft">{p.note}</p></div>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 max-w-prose text-espresso-soft">Nothing in this reading points to one of our formulas, so we are not suggesting one.</p>}
          <Button to="/formulas" look="quiet" size="sm" icon={FlaskConical} className="-ml-4 mt-5">See all formulas</Button>
        </Focus>
      </div>
    </>
  );
}
