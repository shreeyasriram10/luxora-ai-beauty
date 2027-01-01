import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import landmarks from '../../data/sampleFace.json';
import { measureSkin, SKIN_METRICS } from '../../lib/analysis/skin';
import { explain, withLevels } from '../../lib/insights';
import { Focus } from '../../lib/motion';
import { photos } from '../../lib/photos';
import Gauge from '../reading/Gauge';
import MapStage from '../reading/MapStage';
import MetricTabs from '../reading/MetricTabs';
import { useMaps } from '../reading/useMaps';

const PENDING = Object.fromEntries(Object.keys(SKIN_METRICS).map((k) => [k, { value: 0, level: null }]));

/** Runs the real measurement code on a sample portrait, live, in the visitor's browser. */
export default function SampleReading() {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  const [key, setKey] = useState('shine');
  const maps = useMaps({ kind: 'skin', photo: photos.face.raw, landmarks, cors: true, enabled: near });

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const metrics = useMemo(() => {
    if (maps.status !== 'ready') return PENDING;
    const result = measureSkin(maps.image(), landmarks);
    return result.ok ? withLevels('skin', result.metrics) : PENDING;
  }, [maps.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const def = SKIN_METRICS[key];
  const now = metrics[key];

  return (
    <section ref={ref} className="mx-auto max-w-page px-5 pt-28 sm:px-8 lg:pt-40">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-20">
        <Focus className="relative">
          <MapStage src={photos.face.src} alt="Sample portrait with a measurement map laid over the skin" mapKey={key} label={def.label} status={maps.status} getMap={maps.getMap} ratio="1 / 1" className="rounded-[2.5rem] bg-nude shadow-[0_50px_90px_-50px_rgba(84,50,24,0.6)]" />
        </Focus>

        <div>
          <Focus order={1}>
            <h2 className="text-title">What one photo can tell you</h2>
            <p className="mt-6 max-w-lg text-lg text-espresso-soft">This is Luxora working on a sample portrait, right now, in your browser. Choose a measurement and drag across the face.</p>
          </Focus>
          <Focus order={2} className="glass-thick mt-9 p-6 sm:p-8">
            <MetricTabs defs={SKIN_METRICS} metrics={PENDING} value={key} onChange={setKey} />
            <div role="tabpanel" id="metric-panel" aria-labelledby={`tab-${key}`} className="mt-6 min-h-[15.5rem] sm:min-h-[14rem]">
              {maps.status === 'failed' ? (
                <p className="text-espresso-soft">The sample portrait could not be loaded. The analysis itself still works with your own photo.</p>
              ) : (
                <>
                  <div className="flex items-end justify-between gap-4">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p key={`${key}${now.level}`} initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.22 }} className="font-display text-heading font-light">
                        {now.level === null ? 'Measuring' : def.levels[now.level]}
                      </motion.p>
                    </AnimatePresence>
                    {now.level === null ? null : <p className="shrink-0 pb-1 font-semibold tabular-nums">{now.value} <span className="font-normal text-espresso-soft">{def.unit}</span></p>}
                  </div>
                  <div className="mt-5"><Gauge metric={def} value={now.value} /></div>
                  <p className="mt-7">{def.method}</p>
                  {now.level === null ? null : <p className="mt-2 text-espresso-soft">{explain(key, now.level)}</p>}
                </>
              )}
            </div>
          </Focus>
        </div>
      </div>
    </section>
  );
}
