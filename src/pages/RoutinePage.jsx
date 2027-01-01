import { useMemo } from 'react';
import { ClipboardCopy, Moon, Sparkles, Sun, Waves } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import RoutineSteps from '../components/RoutineSteps';
import Button from '../components/ui/Button';
import { Segmented, Switch } from '../components/ui/Segmented';
import { Focus } from '../lib/motion';
import { buildRoutine, CLIMATES, HAIR_GOALS, labelOf, routineAsText, SKIN_TYPES, suggestSkinType } from '../lib/routine';
import { niceDate, useStore } from '../lib/store';

export default function RoutinePage() {
  const { profile, setProfile, readings, routine: saved, setRoutine, notify } = useStore();
  const latest = useMemo(() => ({ skin: readings.find((r) => r.kind === 'skin'), hair: readings.find((r) => r.kind === 'hair') }), [readings]);
  const routine = useMemo(() => buildRoutine(profile, latest), [profile, latest]);
  const suggestion = suggestSkinType(latest.skin);
  const isSaved = saved && JSON.stringify(saved.steps) === JSON.stringify(routine);

  const save = () => { setRoutine({ steps: routine, at: Date.now() }); notify('Routine saved. It is now today’s checklist in your journal.'); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(routineAsText(routine)); notify('Routine copied.'); } catch { notify('Your browser blocked copying. Select the steps and copy them by hand.'); }
  };

  return (
    <>
      <PageHeader title="Your routine">Answer three questions. Your latest readings fill in the rest, and every change says why.</PageHeader>

      <div className="mx-auto grid max-w-page items-start gap-5 px-3 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Focus as="section" aria-label="About you" className="glass flex flex-col gap-8 p-5 sm:p-8 lg:sticky lg:top-28">
          <div>
            <Segmented stack label="How does your skin feel by midday?" options={SKIN_TYPES} value={profile.skinType} onChange={(skinType) => setProfile({ skinType })} />
            {suggestion && suggestion !== profile.skinType ? (
              <p className="mt-3 text-base">Your last reading leans {suggestion}. <button type="button" className="link font-semibold" onClick={() => setProfile({ skinType: suggestion })}>Switch to {suggestion}</button></p>
            ) : null}
          </div>
          <Segmented stack label="What do you want for your hair?" options={HAIR_GOALS} value={profile.hairGoal} onChange={(hairGoal) => setProfile({ hairGoal })} />
          <Segmented stack label="What is your weather like?" options={CLIMATES} value={profile.climate} onChange={(climate) => setProfile({ climate })} />
          <div className="-my-4 border-t border-gold/25"><Switch label="My skin reacts easily" hint="Leaves out acids and adds recovery nights." checked={profile.sensitive} onChange={(sensitive) => setProfile({ sensitive })} /></div>
        </Focus>

        <div className="grid gap-5">
          <Focus as="section" order={1} className="glass-dark p-6 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-heading">{labelOf(SKIN_TYPES, profile.skinType)} skin, {labelOf(CLIMATES, profile.climate).toLowerCase()} air</h2>
              <button type="button" onClick={copy} className="inline-flex min-h-[2.75rem] items-center gap-2 rounded-full px-3 font-semibold text-[#f3d8a5] hover:bg-white/10"><ClipboardCopy className="h-5 w-5" strokeWidth={1.6} aria-hidden />Copy</button>
            </div>
            <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
              <Part icon={Sun} title="Morning"><RoutineSteps steps={routine.morning} dark detail="full" /></Part>
              <Part icon={Moon} title="Evening"><RoutineSteps steps={routine.evening} dark detail="full" /></Part>
            </div>
            <div className="mt-8"><Button look="glass" size="lg" onClick={save} disabled={isSaved} magnetic>{isSaved ? 'Saved to your journal' : saved ? 'Save these changes' : 'Save as my routine'}</Button></div>
          </Focus>

          <div className="grid gap-5 md:grid-cols-2">
            <Focus as="section" className="glass p-6 sm:p-8"><Part icon={Sparkles} title="Once a week" light><Notes steps={routine.weekly} /></Part></Focus>
            <Focus as="section" order={1} className="glass p-6 sm:p-8"><Part icon={Waves} title="Hair" light><Notes steps={routine.hair} /></Part></Focus>
          </div>

          <Focus as="section" className="px-3 pt-5 sm:px-2">
            <h2 className="text-heading">Why it looks like this</h2>
            {routine.changes.length ? (
              <ul className="mt-4">{routine.changes.map((c) => <li key={c.did} className="border-t border-gold/30 py-4"><p className="font-semibold">{c.because}</p><p className="text-espresso-soft">{c.did}</p></li>)}</ul>
            ) : <p className="mt-3 max-w-prose text-espresso-soft">{latest.skin || latest.hair ? 'Your readings did not call for changes, so this follows your answers alone.' : 'This follows your answers alone. A reading lets Luxora adjust it to what your skin is doing now.'}</p>}
            {latest.skin ? <p className="mt-2 text-base text-espresso-soft">Using your skin reading from {niceDate(latest.skin.at)}{latest.hair ? ` and hair reading from ${niceDate(latest.hair.at)}` : ''}.</p> : <Button to="/analysis" look="glass" className="mt-5">Add a reading</Button>}
          </Focus>
        </div>
      </div>
    </>
  );
}

function Part({ icon: Icon, title, light, children }) {
  return (
    <div>
      <h3 className={`mb-3 flex items-center gap-3 text-sub ${light ? '' : 'text-[#f3d8a5]'}`}><Icon className={`h-6 w-6 ${light ? 'text-gold' : ''}`} strokeWidth={1.3} aria-hidden />{title}</h3>
      {children}
    </div>
  );
}

const Notes = ({ steps }) => steps.map((s) => (
  <div key={s.id} className="border-t border-gold/25 py-3.5"><p className="text-lg font-semibold leading-tight">{s.name}</p><p className="mt-1 text-base leading-snug text-espresso-soft">{s.how} {s.why}</p></div>
));
