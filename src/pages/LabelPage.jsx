import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Ban, Camera as CameraIcon, Check, CircleAlert, ImageUp, Info, Lock, RotateCcw, RotateCw, TextCursorInput, Trash2, TriangleAlert } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Camera from '../components/reading/Camera';
import Button from '../components/ui/Button';
import { SAMPLE_LABEL } from '../data/ingredients';
import { fileToCanvas, PhotoError } from '../lib/image';
import { checkLabel, clashes, parseLabel, verdict } from '../lib/label';
import { ease, Focus } from '../lib/motion';
import { loadReader, readText, turn } from '../lib/ocr';
import { niceDate, useStore } from '../lib/store';

const fade = { initial: { opacity: 0, filter: 'blur(10px)' }, animate: { opacity: 1, filter: 'blur(0px)' }, exit: { opacity: 0, filter: 'blur(10px)' }, transition: { duration: 0.3, ease } };
const looks = { stop: [TriangleAlert, 'text-rose'], avoid: [Ban, 'text-rose'], care: [CircleAlert, 'text-gold'], note: [Info, 'text-gold'], good: [Check, 'text-[#4b6a3c]'], none: [Info, 'text-gold'] };

export default function LabelPage() {
  const { profile, shelf, addToShelf, removeFromShelf, notify } = useStore();
  const [step, setStep] = useState('start'); // start, camera, photo, reading, text
  const [photo, setPhoto] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [blurry, setBlurry] = useState(false);
  const input = useRef(null);
  const box = useRef(null);
  const run = useRef(0);
  useEffect(() => () => { run.current += 1; }, []);

  const items = useMemo(() => parseLabel(text), [text]);
  const others = useMemo(() => shelf.map((p) => ({ ...p, items: parseLabel(p.text) })), [shelf]);
  const result = useMemo(() => checkLabel(items, profile, others.filter((p) => p.text !== text)), [items, profile, others, text]);
  const summary = verdict(result, { unsure: blurry, avoids: Boolean(profile.avoid.length || profile.avoidNotes) });
  const kept = shelf.find((p) => p.text === text);

  const show = useCallback((canvas) => {
    setError(''); setPhoto({ canvas, url: canvas.toDataURL('image/jpeg', 0.85) }); setStep('photo');
    loadReader(() => {}).catch(() => {});
  }, []);
  const choose = useCallback(async (file) => {
    if (!file) return;
    try { show(await fileToCanvas(file, 2400)); } catch (e) { setError(e instanceof PhotoError ? e.message : 'That photo could not be opened. Try another.'); }
  }, [show]);
  useEffect(() => {
    const paste = (e) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); choose(f); } };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  }, [choose]);

  const read = async () => {
    run.current += 1;
    const id = run.current;
    setStep('reading'); setError(''); setProgress(null);
    try {
      const r = await readText(photo.canvas, (p) => run.current === id && setProgress(p));
      if (run.current !== id) return;
      const found = parseLabel(r.text);
      if (!found.some((i) => i.match)) {
        setStep('photo');
        setError('No ingredient list could be read. Move closer, keep the text level, and avoid glare. You can also type it in.');
        return;
      }
      setBlurry(r.confidence < 80 || found.filter((i) => i.match && !i.match.guess).length < found.length * 0.8);
      setText(r.text.replace(/\n{2,}/g, '\n')); setName(''); setStep('text');
    } catch {
      if (run.current !== id) return;
      setStep('photo');
      setError(navigator.onLine === false ? 'You are offline. Reconnect once so the text reader can download.' : 'The text reader did not load. Try again, or type the list in.');
    }
  };
  const restart = () => { run.current += 1; setPhoto(null); setText(''); setName(''); setError(''); setBlurry(false); setStep('start'); };
  const write = (value = '') => { run.current += 1; setText(value); setBlurry(false); setName(value ? 'Example serum' : ''); setError(''); setStep('text'); setTimeout(() => box.current?.focus({ preventScroll: true }), 350); };
  const keep = () => {
    addToShelf({ id: crypto.randomUUID?.() ?? String(Date.now()), name: name.trim() || `Product ${shelf.length + 1}`, text, at: Date.now() });
    notify('Added to what you use. New labels are now checked against it.');
  };

  return (
    <>
      <PageHeader title="Check a label">Photograph the ingredient list on any product. See what you avoid, what clashes, and what suits you.</PageHeader>

      <div className="mx-auto grid max-w-page items-start gap-6 px-3 sm:px-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-10">
        <section aria-label="The label" className="glass-thick p-4 sm:p-6 lg:sticky lg:top-28">
          <AnimatePresence mode="wait" initial={false}>
            {step === 'camera' ? (
              <motion.div key="camera" {...fade}><Camera facing="environment" onCapture={show} onClose={() => setStep('start')} /></motion.div>
            ) : step === 'photo' || step === 'reading' ? (
              <motion.div key="photo" {...fade}>
                <div className="relative grid place-items-center overflow-hidden rounded-[1.9rem] bg-espresso">
                  <img src={photo.url} alt="Your photo of the label" className="max-h-[56svh] w-auto max-w-full" />
                  {step === 'reading' ? <div className="scan-line" aria-hidden /> : null}
                </div>
                {step === 'reading' ? (
                  <div className="px-2 pb-1 pt-5" role="status">
                    <p className="text-lg font-semibold">{progress?.stage === 'read' ? 'Reading the small print' : 'Getting the text reader ready'}</p>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-nude"><div className="h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${progress?.stage === 'read' ? Math.max(8, progress.part * 100) : 5}%` }} /></div>
                    <div className="mt-3 flex items-center justify-between gap-4"><p className="text-base text-espresso-soft">{progress?.stage === 'read' ? '' : 'About 7 MB, once.'}</p><Button look="quiet" onClick={() => { run.current += 1; setStep('photo'); }}>Cancel</Button></div>
                  </div>
                ) : (
                  <div className="flex flex-wrap-reverse items-center justify-between gap-3 px-2 pb-1 pt-5">
                    <div className="flex flex-wrap gap-2"><Button look="glass" icon={RotateCcw} onClick={restart}>Another photo</Button><Button look="glass" icon={RotateCw} onClick={() => show(turn(photo.canvas))}>Turn</Button></div>
                    <Button size="lg" onClick={read}>Read the label</Button>
                  </div>
                )}
              </motion.div>
            ) : step === 'text' ? (
              <motion.div key="text" {...fade} className="p-2">
                <label htmlFor="label-text" className="text-sub font-display font-light">Ingredients on the label</label>
                {blurry ? <p className="mt-2 flex gap-3 text-rose"><CircleAlert className="mt-1 h-5 w-5 shrink-0" aria-hidden />Some of this was hard to read, so the result may miss something. Compare it with the pack and fix any mistakes.</p> : photo ? <p className="mt-2 text-espresso-soft">Compare it with the pack. Your fixes update the result.</p> : null}
                <textarea ref={box} id="label-text" rows={7} maxLength={6000} spellCheck={false} className="field mt-4 leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} placeholder="Aqua, Glycerin, Niacinamide" />
                {items.length ? <p className="mt-4 lg:hidden"><strong className="font-semibold">{summary.title}.</strong> <a className="link font-semibold" href="#label-result" onClick={(e) => { e.preventDefault(); document.getElementById('label-result')?.scrollIntoView({ behavior: 'smooth' }); }}>See why</a></p> : null}
                <label className="mt-5 block"><span className="mb-2 block font-semibold">Product name</span><input className="field" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="My night serum" /></label>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button onClick={keep} disabled={!result.known || Boolean(kept)}>{kept ? 'In what you use' : 'Add to what I use'}</Button>
                  <Button look="glass" icon={RotateCcw} onClick={restart}>Check another</Button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="start" {...fade}>
                <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); choose(e.dataTransfer.files?.[0]); }} className="flex min-h-[24rem] flex-col items-center justify-center rounded-[1.9rem] border border-dashed border-gold/50 bg-white/30 px-5 py-12 text-center">
                  <span className="glass-key grid h-24 w-24 place-items-center text-gold"><CameraIcon className="h-9 w-9" strokeWidth={1.2} aria-hidden /></span>
                  <p className="mt-7 font-display text-heading font-light">Photograph the back of the pack</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button icon={CameraIcon} onClick={() => { setError(''); setStep('camera'); }}>Use my camera</Button>
                    <Button look="glass" icon={ImageUp} onClick={() => input.current.click()}>Choose a photo</Button>
                    <Button look="glass" icon={TextCursorInput} onClick={() => write()}>Type or paste it</Button>
                  </div>
                  <button type="button" className="link mt-6 py-2 font-semibold" onClick={() => write(SAMPLE_LABEL)}>Try an example label</button>
                  <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Choose a photo of a label" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ''; }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {error ? <p role="alert" className="mx-2 mt-4 flex gap-3 text-rose"><CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />{error}</p> : null}
        </section>

        <section id="label-result" aria-label="What it means" aria-live="polite" className="px-3 lg:px-0 lg:pt-4">
          <AnimatePresence mode="wait" initial={false}>
            {step === 'text' && items.length ? <motion.div key="result" {...fade}><Result result={result} summary={summary} items={items} profile={profile} /></motion.div> : (
              <motion.div key="tips" {...fade}>
                <h2 className="text-heading">For a clean read</h2>
                <ul className="mt-6">
                  {[['Fill the frame with the list', 'The rest of the pack only gets in the way.'], ['Hold it flat and level', 'Turn round bottles so the text faces you.'], ['Lose the glare', 'Tilt the pack until the shine moves off the words.']].map(([t, d]) => <li key={t} className="border-t border-gold/25 py-4"><p className="text-lg font-semibold">{t}</p><p className="text-espresso-soft">{d}</p></li>)}
                </ul>
                {!profile.avoid.length && !profile.avoidNotes ? <p className="mt-2 max-w-prose text-espresso-soft">Allergic to something? <Link className="link font-semibold" to="/assessment">Add it to your profile</Link> and every label is checked for it.</p> : null}
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-6 flex gap-3 border-t border-gold/25 pt-5 text-base text-espresso-soft"><Lock className="mt-0.5 h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />The photo is read on this device. It is not uploaded or saved. English labels only for now.</p>
        </section>
      </div>

      {others.length ? <Shelf products={others} onRemove={(p) => { removeFromShelf(p.id); notify(`${p.name} removed.`, { label: 'Undo', run: () => addToShelf({ id: p.id, name: p.name, text: p.text, at: p.at }) }); }} onOpen={(p) => { setPhoto(null); setBlurry(false); setText(p.text); setName(p.name); setStep('text'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} /> : null}
    </>
  );
}

function Result({ result, summary: v, items, profile }) {
  const [Icon, tone] = looks[v.level];
  const flagged = new Map(result.findings.flatMap((f) => f.about.map((a) => [a, f.level])));
  const [open, setOpen] = useState(null);
  const current = items.find((i) => i.raw === open) ?? null;
  const personal = profile.concerns.length || profile.avoid.length || profile.avoidNotes;
  return (
    <>
      <div className="flex items-start gap-4"><span className={`glass-key grid h-14 w-14 shrink-0 place-items-center ${tone}`}><Icon className="h-6 w-6" strokeWidth={1.7} aria-hidden /></span><h2 className="pt-1.5 text-heading">{v.title}</h2></div>
      <p className="mt-3 text-espresso-soft">{result.known} of {result.total} ingredients recognised. A label does not show how much of each is inside.{v.level === 'good' || v.level === 'note' ? ' If you have an allergy, read the pack yourself too.' : ''}</p>

      {result.findings.length ? (
        <ul className="mt-6">
          {result.findings.map((f) => {
            const [I, t] = looks[f.level];
            return (
              <li key={f.id} className="flex gap-4 border-t border-gold/25 py-4">
                <I className={`mt-1 h-5 w-5 shrink-0 ${t}`} strokeWidth={1.8} aria-hidden />
                <div><p className="text-lg font-semibold leading-snug">{f.title}</p><p className="mt-1 max-w-prose text-espresso-soft">{f.text}</p>{f.source ? <a className="link mt-1 inline-block py-1 text-base" href={f.source.href} target="_blank" rel="noreferrer">{f.source.label}</a> : null}</div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {result.good.length ? (
        <div className="border-t border-gold/25 py-5"><h3 className="text-sub">Useful for you</h3><dl className="mt-2">{result.good.map((g) => <div key={g.concern} className="grid gap-x-6 py-1.5 sm:grid-cols-[11rem_1fr]"><dt className="text-espresso-soft">{g.concern}</dt><dd className="font-semibold">{g.by.join(', ')}</dd></div>)}</dl></div>
      ) : null}
      {personal ? null : <p className="border-t border-gold/25 py-4 text-espresso-soft"><Link className="link font-semibold" to="/assessment">Tell Luxora your concerns and allergies</Link> to see what this does for you.</p>}

      <div className="border-t border-gold/25 pt-5">
        <h3 className="text-sub">Everything in it</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {items.map((i) => {
            const level = flagged.get(i.raw);
            return <li key={i.raw}><button type="button" aria-pressed={open === i.raw} onClick={() => setOpen(open === i.raw ? null : i.raw)} className={`inline-flex min-h-[2.5rem] items-center gap-2 rounded-full border px-3.5 text-left text-base leading-tight transition-colors ${open === i.raw ? 'border-gold bg-white' : level === 'stop' || level === 'avoid' ? 'border-rose/60 bg-rose/10' : level === 'care' ? 'border-gold bg-champagne/25' : i.match ? 'border-gold/30 bg-white/40 hover:bg-white/80' : 'border-dashed border-gold/50 text-espresso-soft'}`}>{i.raw}</button></li>;
          })}
        </ul>
        <p className="mt-4 min-h-[3.5rem] max-w-prose" role="status">{current ? <><strong className="font-semibold">{current.match?.guess ? `Probably ${current.match.name}` : current.match?.name ?? current.raw}.</strong> {current.match?.entry.what ?? 'Not in Luxora’s library yet, so nothing is claimed about it.'}</> : <span className="text-espresso-soft">Tap one to see what it does.</span>}</p>
      </div>
    </>
  );
}

function Shelf({ products, onRemove, onOpen }) {
  const pairs = products.flatMap((p, i) => products.slice(i + 1).flatMap((q) => clashes(p.items, q.items).map((c) => ({ ...c, key: `${c.id}${p.id}${q.id}`, names: `${p.name} and ${q.name}` }))));
  return (
    <section className="mx-auto max-w-page px-3 pt-16 sm:px-8 lg:pt-24">
      <Focus className="glass p-6 sm:p-9">
        <h2 className="text-heading">What I use</h2>
        <ul className="mt-4">{products.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-4 border-t border-gold/25 py-3">
            <button type="button" onClick={() => onOpen(p)} className="min-w-0 py-1 text-left"><span className="link block truncate text-lg font-semibold">{p.name}</span><span className="text-base text-espresso-soft">{p.items.length} ingredients, added {niceDate(p.at)}</span></button>
            <button type="button" aria-label={`Remove ${p.name}`} onClick={() => onRemove(p)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-espresso-soft hover:bg-white/70"><Trash2 className="h-5 w-5" strokeWidth={1.6} aria-hidden /></button>
          </li>
        ))}</ul>
        {pairs.length ? <ul className="border-t border-gold/25">{pairs.map((c) => <li key={c.key} className="flex gap-4 pt-5"><CircleAlert className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden /><div><p className="font-semibold">{c.title}: {c.names}</p><p className="max-w-prose text-espresso-soft">{c.text}</p></div></li>)}</ul> : products.length > 1 ? <p className="border-t border-gold/25 pt-5 text-espresso-soft">No known clashes between these.</p> : null}
      </Focus>
    </section>
  );
}
