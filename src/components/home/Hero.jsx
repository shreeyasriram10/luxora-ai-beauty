import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ScanFace } from 'lucide-react';
import { ease, useCalm } from '../../lib/motion';
import { photos } from '../../lib/photos';
import Button from '../ui/Button';

const LensScene = lazy(() => import('./LensScene'));

// If WebGL or the photo fails, the plain photograph and headline stay in place.
class Quiet extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

function hasWebGL() {
  try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch { return false; }
}

export default function Hero() {
  const calm = useCalm();
  const section = useRef(null);
  const headline = useRef(null);
  const pointer = useRef(null);
  const [start, setStart] = useState(false);
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(true);
  const onReady = useCallback(() => setTimeout(() => setLive(true), 120), []);

  // The headline finishes arriving first; the glass then takes over from it.
  useEffect(() => {
    if (!hasWebGL()) return undefined;
    const t = setTimeout(() => setStart(true), calm ? 0 : 1300);
    return () => clearTimeout(t);
  }, [calm]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  const line = (text, i) => (
    <motion.span
      key={text}
      data-line
      className="block w-max"
      initial={calm ? false : { opacity: 0, filter: 'blur(28px)', scale: 1.08 }}
      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1, transitionEnd: { filter: 'none', transform: 'none' } }}
      transition={{ duration: 1.05, ease, delay: 0.1 + i * 0.14 }}
      style={{ originX: 0 }}
    >
      {text}
    </motion.span>
  );

  return (
    <section
      ref={section}
      className="relative isolate h-[100svh] min-h-[42rem] overflow-hidden bg-[#f6ead9]"
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return;
        const r = section.current.getBoundingClientRect();
        pointer.current = [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)];
      }}
      onPointerLeave={() => { pointer.current = null; }}
    >
      <motion.img
        src={photos.hero.src}
        srcSet={photos.hero.srcSet}
        sizes="(min-width: 1024px) max(150svh, 100vw), 90svh"
        alt="Close portrait of a woman with dark hair tied back, daylight falling across one cheek"
        fetchpriority="high"
        crossOrigin="anonymous"
        className="absolute inset-x-0 top-0 -z-20 h-[60%] w-full object-cover lg:h-full"
        style={{ objectPosition: `${photos.hero.focus[0] * 100}% ${photos.hero.focus[1] * 100}%` }}
        initial={calm ? false : { scale: 1.07, filter: 'blur(16px)' }}
        animate={{ scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.25, ease }}
      />
      <div className={`absolute inset-x-0 top-0 -z-10 h-[60%] transition-opacity duration-500 lg:h-full ${live ? 'opacity-100' : 'opacity-0'}`} aria-hidden>
        {start ? <Quiet><Suspense fallback={null}><LensScene photo={photos.hero} headline={headline} pointer={pointer} active={active} calm={calm} onReady={onReady} /></Suspense></Quiet> : null}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-[39.9%] -z-10 h-[24%] bg-gradient-to-t from-[#f6ead9] to-transparent lg:bottom-0 lg:h-1/3 lg:via-[#f6ead9]/30" />

      <div className="mx-auto flex h-full max-w-page flex-col justify-end px-5 pb-9 sm:px-8 lg:justify-center lg:pb-0 lg:pt-20">
        <h1 ref={headline} className={`text-mega font-extralight transition-colors duration-300 ${live ? 'lg:text-transparent' : ''}`} style={{ '--headline': '#2a1a12' }}>
          {line('Look', 0)}
          {line('closer.', 1)}
        </h1>
        <motion.div
          initial={calm ? false : { opacity: 0, filter: 'blur(12px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.9, ease, delay: 0.55 }}
          className="max-w-[27rem]"
        >
          <p className="mt-6 text-lg font-medium leading-relaxed lg:mt-9 lg:text-xl lg:leading-relaxed">
            Luxora reads redness, shine, tone and texture from one photo, then builds your routine around what it finds. The photo never leaves your device.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
            <Button to="/analysis" size="lg" icon={ScanFace}>Analyse my skin</Button>
            <Button to="/analysis?mode=hair" size="lg" look="glass">Analyse my hair</Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
