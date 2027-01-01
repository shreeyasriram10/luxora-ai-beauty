import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ScanFace } from 'lucide-react';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import { Segmented, Switch } from '../components/ui/Segmented';
import { AVOIDABLE, concernBy, CONCERNS, DURATIONS, GROOMING, SKIN_TYPES, WARNINGS } from '../data/concerns';
import { ease, useCalm } from '../lib/motion';
import { CLIMATES, HAIR_GOALS } from '../lib/routine';
import { useStore } from '../lib/store';

export default function AssessmentPage() {
  const { profile, setProfile, readings, setInsight, notify } = useStore();
  const navigate = useNavigate();
  const calm = useCalm();
  const [step, setStep] = useState(0);
  const title = useRef(null);
  const moved = useRef(false);

  const toggle = (key) => (value) => setProfile({ [key]: profile[key].includes(value) ? profile[key].filter((v) => v !== value) : [...profile[key], value] });
  const lasting = profile.concerns.map((c) => concernBy[c]).filter((c) => c?.lasting);
  const steps = [
    { id: 'skin', title: 'How does your skin behave?', note: 'Think of a normal day, not your worst one.' },
    { id: 'concerns', title: 'What would you like to change?', note: 'Choose as many as you like, or none.' },
    ...(lasting.length ? [{ id: 'time', title: 'How long has it been going on?', note: 'This decides whether a product or a doctor comes first.' }] : []),
    { id: 'warnings', title: 'Do any of these apply?', note: 'These need to be seen by a doctor rather than treated at home. Leave them blank if none fit.' },
    { id: 'grooming', title: 'What do you enjoy, or need, from a salon?', note: 'So Discover can show places you would actually visit.' },
    { id: 'using', title: 'What are you using, and what do you avoid?', note: 'Optional. Anything you avoid is kept out of your routine.' },
    { id: 'photo', title: 'Would you like to add a photo?', note: 'Entirely optional. Everything else works without one.' },
  ];
  const at = Math.min(step, steps.length - 1);
  const now = steps[at];

  useEffect(() => { if (moved.current) { window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); title.current?.focus({ preventScroll: true }); } }, [now.id, calm]);
  const go = (n) => { moved.current = true; setStep(n); };
  const finish = (to) => {
    setProfile({ assessedAt: Date.now() });
    setInsight(null);
    notify('Your beauty profile is saved on this device.');
    navigate(to);
  };
  const last = at === steps.length - 1;

  return (
    <div className="mx-auto max-w-[56rem] px-3 pb-6 pt-28 sm:px-8 sm:pt-36">
      <div className="px-2" role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={at + 1} aria-valuetext={`Step ${at + 1} of ${steps.length}`}>
        <div className="h-2 overflow-hidden rounded-full bg-[rgba(143,98,48,0.16)] shadow-[inset_0_1px_3px_rgba(96,60,24,0.25)]"><motion.div className="h-full origin-left rounded-full bg-gradient-to-r from-[#e9d2a6] to-[#b98443]" initial={false} animate={{ scaleX: (at + 1) / steps.length }} transition={{ duration: 0.6, ease }} /></div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={now.id} aria-labelledby="step-title" initial={{ opacity: 0, filter: 'blur(14px)' }} animate={{ opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }} exit={{ opacity: 0, filter: 'blur(14px)' }} transition={{ duration: 0.32, ease }}>
          <h1 id="step-title" ref={title} tabIndex={-1} className="mt-10 px-2 text-title outline-none">{now.title}</h1>
          <p className="mt-3 px-2 text-lg text-espresso-soft">{now.note}</p>
          <div className="glass-thick mt-8 p-5 sm:p-9">
            {now.id === 'skin' ? (
              <div className="grid gap-8">
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Skin type">
                  {SKIN_TYPES.map((t) => {
                    const on = profile.skinType === t.value;
                    return <button key={t.value} type="button" role="radio" aria-checked={on} onClick={() => setProfile({ skinType: t.value })} className={`rounded-3xl p-5 text-left transition-colors duration-300 ${on ? 'glass-key !rounded-3xl' : 'border border-gold/35 bg-white/25 hover:border-gold'}`}><span className="block font-display text-sub">{t.label}</span><span className="text-espresso-soft">{t.hint}</span></button>;
                  })}
                </div>
                <div className="-mb-4 border-t border-gold/25"><Switch label="My skin reacts easily" hint="New products often sting, itch or leave it red." checked={profile.sensitive} onChange={(sensitive) => setProfile({ sensitive })} /></div>
                <Segmented stack label="Your weather" options={CLIMATES} value={profile.climate} onChange={(climate) => setProfile({ climate })} />
              </div>
            ) : null}
            {now.id === 'concerns' ? (
              <div className="grid gap-9">
                {[['skin', 'Skin'], ['hair', 'Hair and scalp']].map(([area, label]) => (
                  <div key={area} role="group" aria-label={label}><h2 className="text-sub">{label}</h2><div className="mt-3 flex flex-wrap gap-2.5">{CONCERNS.filter((c) => c.area === area).map((c) => <Chip key={c.value} on={profile.concerns.includes(c.value)} onClick={() => toggle('concerns')(c.value)}>{c.label}</Chip>)}</div></div>
                ))}
                <Segmented stack label="What matters most for your hair?" options={HAIR_GOALS} value={profile.hairGoal} onChange={(hairGoal) => setProfile({ hairGoal })} />
              </div>
            ) : null}
            {now.id === 'time' ? <div className="grid gap-7">{lasting.map((c) => <Segmented key={c.value} label={c.label} options={DURATIONS} value={profile.durations[c.value]} onChange={(d) => setProfile({ durations: { ...profile.durations, [c.value]: d } })} />)}</div> : null}
            {now.id === 'warnings' ? <div className="grid gap-3">{WARNINGS.map((w) => <label key={w.value} className={`flex cursor-pointer items-start gap-4 rounded-3xl border p-5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${profile.warnings.includes(w.value) ? 'border-rose bg-white/70' : 'border-gold/35 bg-white/25 hover:border-gold'}`}><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#9c4a48]" checked={profile.warnings.includes(w.value)} onChange={() => toggle('warnings')(w.value)} /><span className="text-lg leading-snug">{w.label}</span></label>)}</div> : null}
            {now.id === 'grooming' ? <div className="flex flex-wrap gap-2.5" role="group" aria-label="Salon services">{GROOMING.map((g) => <Chip key={g.value} on={profile.grooming.includes(g.value)} onClick={() => toggle('grooming')(g.value)}>{g.label}</Chip>)}</div> : null}
            {now.id === 'using' ? (
              <div className="grid gap-8">
                <label className="block"><span className="mb-2 block font-semibold">Products or treatments you use now</span><textarea rows={3} maxLength={300} className="field resize-y" value={profile.products} onChange={(e) => setProfile({ products: e.target.value })} placeholder="A gel cleanser, sunscreen, a monthly facial" /></label>
                <div role="group" aria-label="Ingredients to avoid"><p className="mb-3 font-semibold">Keep these out</p><div className="flex flex-wrap gap-2.5">{AVOIDABLE.map((a) => <Chip key={a} on={profile.avoid.includes(a)} onClick={() => toggle('avoid')(a)}>{a}</Chip>)}</div></div>
                <label className="block"><span className="mb-2 block font-semibold">Other allergies or sensitivities</span><input className="field" maxLength={200} value={profile.avoidNotes} onChange={(e) => setProfile({ avoidNotes: e.target.value })} placeholder="Only if you want to share them" /><span className="mt-2 block text-base text-espresso-soft">Saved on this device. Luxora matches ingredient names, so always read the label as well.</span></label>
              </div>
            ) : null}
            {now.id === 'photo' ? (
              <div className="flex flex-col items-start gap-5">
                <p className="max-w-prose text-lg">A photo lets Luxora measure redness, shine, tone and texture and compare them over time. It describes what a camera sees and cannot diagnose anything. The photo is read on this device and is never uploaded.</p>
                {readings.length ? <p className="text-espresso-soft">You already have {readings.length} {readings.length === 1 ? 'reading' : 'readings'}. The latest is part of your profile.</p> : null}
                <Button look="glass" icon={ScanFace} onClick={() => finish('/analysis')}>{readings.length ? 'Add another photo' : 'Add a photo'}</Button>
              </div>
            ) : null}
          </div>
        </motion.section>
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap-reverse items-center justify-between gap-3 px-2">
        {at ? <Button look="quiet" icon={ArrowLeft} onClick={() => go(at - 1)}>Back</Button> : <span />}
        <Button size="lg" icon={last ? undefined : ArrowRight} onClick={() => (last ? finish('/dashboard') : go(at + 1))}>{last ? 'See my profile' : 'Continue'}</Button>
      </div>
      <p className="mt-8 px-2 text-base text-espresso-soft">Cosmetic guidance only. Luxora does not diagnose. Your answers stay in this browser.</p>
    </div>
  );
}
