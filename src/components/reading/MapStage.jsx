import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { MoveHorizontal } from 'lucide-react';
import { useCalm } from '../../lib/motion';

const blend = { redness: 'multiply', evenness: 'multiply', texture: 'multiply', underEye: 'multiply', shine: 'normal', gloss: 'normal', alignment: 'screen', lengthShift: 'screen' };

/**
 * Photo on the left of the handle, measurement map on the right.
 * The handle is a native range input, so it works with touch and arrow keys.
 */
export default function MapStage({ src, alt, mapKey, status, getMap, label, ratio, className = '', children }) {
  const canvas = useRef(null);
  const [split, setSplit] = useState(50);
  const calm = useCalm();
  const touched = useRef(false);

  useEffect(() => {
    if (status !== 'ready' || !canvas.current) return undefined;
    // Let the tab animation paint before the maths runs.
    const t = setTimeout(() => {
      const map = getMap(mapKey);
      if (!map || !canvas.current) return;
      canvas.current.width = map.width;
      canvas.current.height = map.height;
      canvas.current.getContext('2d').putImageData(new ImageData(map.data, map.width, map.height), 0, 0);
      canvas.current.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 500, easing: 'ease-out' });
    }, 60);
    return () => clearTimeout(t);
  }, [status, mapKey, getMap, calm]);

  // One slow sweep when the map first appears shows what the handle does.
  useEffect(() => {
    if (status !== 'ready' || calm || touched.current) return undefined;
    const run = animate(96, [96, 34, 50], { duration: 2.6, ease: [0.5, 0, 0.2, 1], onUpdate: (v) => { if (!touched.current) setSplit(v); } });
    return () => run.stop();
  }, [status, calm]);

  return (
    <div className={`compare relative overflow-hidden ${className}`} style={{ aspectRatio: ratio }}>
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 0 0 ${split}%)`, mixBlendMode: blend[mapKey] }} />
      {status === 'ready' ? (
        <>
          <div aria-hidden className="compare-handle pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_18px_2px_rgba(255,240,214,0.9)]" style={{ left: `${split}%` }}>
            <span className="glass-key absolute top-[82%] grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center text-espresso"><MoveHorizontal className="h-5 w-5" strokeWidth={1.6} /></span>
          </div>
          <input type="range" min="0" max="100" value={Math.round(split)} aria-label={`Reveal the ${label.toLowerCase()} map`} aria-valuetext={`${Math.round(100 - split)}% of the map showing`} onChange={(e) => { touched.current = true; setSplit(Number(e.target.value)); }} />
        </>
      ) : null}
      {status === 'loading' ? <div className="scan-line" aria-hidden /> : null}
      {children}
    </div>
  );
}
