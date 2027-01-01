import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera as CameraIcon, CircleAlert, ImageUp, Lock, RotateCcw, Sparkles, Sun, UserRound, ZoomIn } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Camera from '../components/reading/Camera';
import Button from '../components/ui/Button';
import { Segmented } from '../components/ui/Segmented';
import { measureHair } from '../lib/analysis/hair';
import { FACE_OVAL, outline, SKIN_REGIONS } from '../lib/analysis/regions';
import { measureSkin } from '../lib/analysis/skin';
import { findFaces, findHair, loadFaceModel, loadHairModel } from '../lib/analysis/vision';
import { fileToCanvas, packMask, PhotoError, pixelsOf, toCanvas } from '../lib/image';
import { withLevels } from '../lib/insights';
import { ease, useCalm } from '../lib/motion';
import { useStore } from '../lib/store';

const MODES = [{ value: 'skin', label: 'Skin' }, { value: 'hair', label: 'Hair' }];
const COPY = {
  skin: {
    intro: 'One clear photo of your face. Bare skin reads best.',
    steps: ['Loading the face model', 'Finding your face', 'Outlining seven patches of skin', 'Measuring light and colour'],
    tips: [[Sun, 'Face a window', 'Daylight, no flash, no lamp behind you.'], [UserRound, 'Look straight ahead', 'Hair back, glasses off, face relaxed.'], [ZoomIn, 'Fill the frame', 'Your face should take up about half of it.']],
  },
  hair: {
    intro: 'One photo of your hair, loose and dry, from behind or the side.',
    steps: ['Loading the hair model', 'Separating hair from background', 'Tracing strand direction', 'Measuring light and colour'],
    tips: [[Sun, 'Let light fall on it', 'Stand with your back to the camera and your side to a window.'], [UserRound, 'Show the length', 'Roots to ends, so they can be compared.'], [ZoomIn, 'Fill the frame', 'Hair should take up at least a third of it.']],
  },
};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export default function AnalysisPage() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'hair' ? 'hair' : 'skin';
  const copy = COPY[mode];
  const { addReading, settings, setSettings, notify } = useStore();
  const navigate = useNavigate();
  const calm = useCalm();

  const [photo, setPhoto] = useState(null); // { canvas, url }
  const [camera, setCamera] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');
  const [stage, setStage] = useState(-1); // -1 idle, 0..3 working
  const [trace, setTrace] = useState(null);
  const [problems, setProblems] = useState(null);
  const input = useRef(null);
  const run = useRef(0);
  const working = stage >= 0;

  useEffect(() => () => { run.current += 1; }, []);

  const clear = useCallback(() => {
    run.current += 1;
    setPhoto(null); setError(''); setProblems(null); setTrace(null); setStage(-1);
  }, []);

  const accept = useCallback((canvas) => {
    setCamera(false); setError(''); setProblems(null); setTrace(null);
    setPhoto({ canvas, url: canvas.toDataURL('image/jpeg', 0.9) });
    // Start fetching the model while the visitor looks at their photo.
    (mode === 'hair' ? loadHairModel : loadFaceModel)().catch(() => {});
  }, [mode]);

  const choose = useCallback(async (file) => {
    if (!file) return;
    try { accept(await fileToCanvas(file)); } catch (e) { setError(e instanceof PhotoError ? e.message : 'That photo could not be opened. Try another.'); }
  }, [accept]);

  useEffect(() => {
    const paste = (e) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f && !working) choose(f); };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  }, [choose, working]);

  async function analyse() {
    run.current += 1;
    const id = run.current;
    const stale = () => run.current !== id;
    const beat = calm ? 0 : 700;
    const { canvas } = photo;
    setError(''); setProblems(null); setTrace(null); setStage(0);
    try {
      await (mode === 'hair' ? loadHairModel() : loadFaceModel());
      if (stale()) return;
      setStage(1);
      await pause(60);
      const image = pixelsOf(canvas);
      let result;
      let extra;
      if (mode === 'skin') {
        const faces = await findFaces(canvas);
        if (stale()) return;
        if (!faces.length) { setStage(-1); setProblems([{ id: 'none', title: 'No face was found', tip: 'Face the camera in good light, with nothing covering your face, and try again.' }]); return; }
        if (faces.length > 1) { setStage(-1); setProblems([{ id: 'many', title: 'There is more than one face', tip: 'Crop the photo so only you are in it.' }]); return; }
        setTrace({ points: faces[0] });
        await pause(beat * 1.5);
        if (stale()) return;
        setStage(2);
        setTrace({ points: faces[0], regions: true });
        await pause(beat * 1.9);
        if (stale()) return;
        setStage(3);
        await pause(40);
        result = measureSkin(image, faces[0]);
        extra = { landmarks: faces[0], mask: null };
      } else {
        const mask = await findHair(canvas);
        if (stale()) return;
        const packed = packMask(mask, canvas.width, canvas.height);
        setTrace({ mask: packed });
        await pause(beat * 1.3);
        if (stale()) return;
        setStage(2);
        await pause(40);
        result = measureHair(image, mask);
        await pause(beat);
        if (stale()) return;
        setStage(3);
        extra = { landmarks: null, mask: packed };
      }
      await pause(beat);
      if (stale()) return;
      if (!result.ok) { setStage(-1); setTrace(null); setProblems(result.checks.filter((c) => c.status === 'fail')); return; }

      const { ok, metrics, ...rest } = result;
      const reading = {
        ...rest,
        id: crypto.randomUUID?.() ?? String(Date.now()),
        at: Date.now(),
        kind: mode,
        metrics: withLevels(mode, metrics),
        photo: settings.keepPhotos ? toCanvas(canvas, 760).toDataURL('image/jpeg', 0.84) : null,
        landmarks: settings.keepPhotos ? extra.landmarks : null,
        mask: settings.keepPhotos ? extra.mask : null,
      };
      addReading(reading);
      notify('Reading saved to your journal.');
      navigate(`/reading/${reading.id}`);
    } catch {
      if (stale()) return;
      setStage(-1); setTrace(null);
      setError(navigator.onLine === false ? 'You are offline. Reconnect once so the model can download, then try again.' : 'The model did not load. Check your connection and try again. An up-to-date browser is needed.');
    }
  }

  const ratio = photo ? photo.canvas.width / photo.canvas.height : 4 / 3;

  return (
    <>
      <PageHeader title={mode === 'hair' ? 'Analyse your hair' : 'Analyse your skin'} aside={
        <div className="w-full max-w-[17rem]">
          <Segmented hideLabel label="What to analyse" options={MODES} value={mode} onChange={(v) => { clear(); setCamera(false); setParams(v === 'hair' ? { mode: 'hair' } : {}, { replace: true }); }} />
        </div>
      }>{copy.intro}</PageHeader>

      <div className="mx-auto grid max-w-page gap-8 px-3 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-14">
        <section aria-label="Your photo" className="glass-thick p-4 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            {camera ? (
              <motion.div key="camera" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <Camera facing={mode === 'hair' ? 'environment' : 'user'} onCapture={accept} onClose={() => setCamera(false)} />
              </motion.div>
            ) : photo ? (
              <motion.div key="photo" initial={{ opacity: 0, filter: 'blur(18px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
                <div className="relative mx-auto overflow-hidden rounded-[1.9rem] bg-espresso" style={{ aspectRatio: ratio, maxWidth: `min(100%, calc(54svh * ${ratio}))` }}>
                  <img src={photo.url} alt={`Your ${mode} photo`} className="h-full w-full object-cover" />
                  {working ? <div aria-hidden className="absolute inset-0 bg-espresso/25" /> : null}
                  {trace ? <Trace trace={trace} ratio={ratio} /> : null}
                  {working ? <div className="scan-line" aria-hidden /> : null}
                </div>
                <div className="flex flex-wrap-reverse items-center justify-between gap-3 px-2 pb-1 pt-5">
                  {working ? (
                    <Button look="quiet" onClick={clear}>Cancel</Button>
                  ) : (
                    <>
                      <Button look="glass" icon={RotateCcw} onClick={clear}>Use another photo</Button>
                      {problems ? null : <Button size="lg" icon={Sparkles} onClick={analyse} disabled={!settings.photoConsent}>{error ? 'Try again' : 'Start the analysis'}</Button>}
                    </>
                  )}
                </div>
                {working || problems ? null : (
                  <label className="mx-2 mt-3 flex cursor-pointer gap-3 text-base leading-snug"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#7f5e28]" checked={settings.photoConsent} onChange={(e) => setSettings({ photoConsent: e.target.checked })} /><span>I agree to this photo being analysed on my device. {settings.keepPhotos ? 'It is saved in this browser with the result, and I can delete it at any time.' : 'Only the measurements are saved.'}</span></label>
                )}
              </motion.div>
            ) : (
              <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDrag(false); }}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); choose(e.dataTransfer.files?.[0]); }}
                  className={`flex min-h-[26rem] flex-col items-center justify-center rounded-[1.9rem] border border-dashed px-6 py-12 text-center transition-all duration-500 ease-focus lg:min-h-[32rem] ${drag ? 'scale-[0.985] border-gold bg-white/80' : 'border-gold/50 bg-white/30'}`}
                >
                  <motion.span animate={drag && !calm ? { scale: 1.3 } : { scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }} className="glass-key grid h-24 w-24 place-items-center text-gold"><ImageUp className="h-9 w-9" strokeWidth={1.2} aria-hidden /></motion.span>
                  <p className="mt-7 font-display text-heading font-light">{drag ? 'Let go' : <><span className="[@media(pointer:coarse)]:hidden">Drop a photo here</span><span className="hidden [@media(pointer:coarse)]:inline">Add a photo</span></>}</p>
                  <p className="mt-1 text-espresso-soft [@media(pointer:coarse)]:hidden">or paste one, or</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button icon={ImageUp} onClick={() => input.current.click()}>Choose a photo</Button>
                    <Button look="glass" icon={CameraIcon} onClick={() => { setError(''); setCamera(true); }}>Use my camera</Button>
                  </div>
                  <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Choose a photo" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ''; }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {error ? <p role="alert" className="mx-2 mt-4 flex gap-3 text-rose"><CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />{error}</p> : null}
        </section>

        <aside className="px-3 lg:px-0 lg:pt-4" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {working ? (
              <motion.div key="work" {...swap}>
                <h2 className="text-heading">Looking closer</h2>
                <ol className="mt-6">
                  {copy.steps.map((s, i) => (
                    <li key={s} aria-current={i === stage ? 'step' : undefined} className={`flex items-center gap-4 border-t border-gold/25 py-4 text-lg transition-opacity duration-500 ${i > stage ? 'opacity-45' : ''}`}>
                      <Lens state={i < stage ? 'done' : i === stage ? 'now' : 'next'} />
                      <span className={i === stage ? 'font-semibold' : ''}>{s}</span>
                    </li>
                  ))}
                </ol>
                {stage === 0 ? <p className="mt-4 text-espresso-soft">The first time takes longer: about 8 MB downloads once, then stays in your browser.</p> : null}
              </motion.div>
            ) : problems ? (
              <motion.div key="bad" {...swap} role="alert">
                <h2 className="text-heading">This photo cannot be read well</h2>
                <ul className="mt-6">
                  {problems.map((p) => <li key={p.id} className="border-t border-gold/25 py-4"><p className="text-lg font-semibold">{p.title}</p><p className="mt-1 text-espresso-soft">{p.tip}</p></li>)}
                </ul>
                <p className="mt-2 text-espresso-soft">No reading was made. Luxora would rather say nothing than guess.</p>
              </motion.div>
            ) : (
              <motion.div key={`tips-${mode}`} {...swap}>
                <h2 className="text-heading">For a true reading</h2>
                <ul className="mt-6">
                  {copy.tips.map(([Icon, t, d]) => (
                    <li key={t} className="flex gap-4 border-t border-gold/25 py-4"><Icon className="mt-1 h-6 w-6 shrink-0 text-gold" strokeWidth={1.4} aria-hidden /><div><p className="text-lg font-semibold">{t}</p><p className="text-espresso-soft">{d}</p></div></li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-6 flex gap-3 border-t border-gold/25 pt-5 text-base text-espresso-soft"><Lock className="mt-0.5 h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />Your photo is read on this device and is not uploaded. Not a medical assessment.</p>
        </aside>
      </div>
    </>
  );
}

const swap = { initial: { opacity: 0, filter: 'blur(10px)' }, animate: { opacity: 1, filter: 'blur(0px)' }, exit: { opacity: 0, filter: 'blur(10px)' }, transition: { duration: 0.3, ease } };

function Lens({ state }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden>
      <circle cx="12" cy="12" r="10" fill={state === 'done' ? '#c9a66b' : 'rgba(255,255,255,.6)'} stroke="#a87d3b" strokeOpacity={state === 'next' ? 0.5 : 1} strokeWidth="1.3" />
      {state === 'done' ? <path d="m7.5 12.3 3 3 6-6.4" fill="none" stroke="#2a1a12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength="1" className="trace" /> : null}
      {state === 'now' ? <circle cx="12" cy="12" r="5" fill="#a87d3b"><animate attributeName="r" values="3;6;3" dur="1.5s" repeatCount="indefinite" /></circle> : null}
    </svg>
  );
}

/** Draws what the model really found: its landmarks, then the measured patches. */
function Trace({ trace, ratio }) {
  if (trace.mask) {
    return <div aria-hidden className="absolute inset-0 bg-[#f0cb88]/70 mix-blend-screen" style={{ WebkitMaskImage: `url(${trace.mask})`, maskImage: `url(${trace.mask})`, maskMode: 'luminance', maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }} />;
  }
  const W = 1000 * ratio;
  const H = 1000;
  const path = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full">
      <g fill="#ffeccb">
        {trace.points.slice(0, 468).map(([x, y], i) => (
          <circle key={i} cx={x * W} cy={y * H} r="2" opacity={trace.regions ? 0.35 : 0.95} style={{ transition: 'opacity .6s' }}>
            {trace.regions ? null : <animate attributeName="r" from="0" to="2" dur=".3s" begin="0s" fill="freeze" />}
          </circle>
        ))}
      </g>
      <path d={path(outline(FACE_OVAL, trace.points, W, H))} pathLength="1" className="trace" fill="none" stroke="#fff3dc" strokeWidth="2.5" />
      {trace.regions ? Object.entries(SKIN_REGIONS).map(([k, r], i) => (
        <path key={k} d={path(outline(r.points, trace.points, W, H, r.inset))} pathLength="1" className="trace" fill="rgba(255,226,170,.16)" stroke="#f6cf8b" strokeWidth="3.5" strokeLinejoin="round" style={{ animationDelay: `${i * 0.1}s` }} />
      )) : null}
    </svg>
  );
}
