import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Sparkles } from 'lucide-react';
import { ease, useCalm } from '../../lib/motion';
import { still } from '../../lib/photos';
import Button from '../ui/Button';

const GlassScene = lazy(() => import('./GlassScene'));

// If WebGL is missing or fails, the still image and headline stay in place.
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
      className="relative isolate h-[100svh] min-h-[42rem] overflow-hidden bg-[#f3eadd]"
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return;
        const r = section.current.getBoundingClientRect();
        pointer.current = [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)];
      }}
      onPointerLeave={() => { pointer.current = null; }}
    >
      <motion.img
        src={still.src}
        srcSet={still.srcSet}
        sizes="(min-width: 1024px) max(160svh, 100vw), 84svh"
        alt="Luxora serum, cream and hair elixir on pale stone plinths with a glass ring, in warm light"
        fetchpriority="high"
        className="absolute inset-x-0 top-0 -z-20 h-[52%] w-full object-cover lg:h-full"
        style={{ objectPosition: `${still.focus[0] * 100}% ${still.focus[1] * 100}%` }}
        initial={calm ? false : { scale: 1.07, filter: 'blur(16px)' }}
        animate={{ scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.25, ease }}
      />
      <div className={`absolute inset-x-0 top-0 -z-10 h-[52%] transition-opacity duration-500 lg:h-full ${live ? 'opacity-100' : 'opacity-0'}`} aria-hidden>
        {start ? <Quiet><Suspense fallback={null}><GlassScene photo={still} headline={headline} pointer={pointer} active={active} calm={calm} onReady={onReady} /></Suspense></Quiet> : null}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-[47.9%] -z-10 h-[16%] bg-gradient-to-t from-[#f3eadd] to-transparent lg:bottom-0 lg:h-[14%]" />

      <div className="mx-auto flex h-full max-w-page flex-col justify-end px-5 pb-9 sm:px-8 lg:justify-center lg:pb-0 lg:pt-20">
        <h1 ref={headline} className={`text-[clamp(4.6rem,11.4vw,11.5rem)] font-extralight leading-[0.84] transition-colors duration-300 ${live ? 'lg:text-transparent' : ''}`} style={{ '--headline': '#2a1a12' }}>
          {line('Care that', 0)}
          {line('knows you.', 1)}
        </h1>
        <motion.div
          initial={calm ? false : { opacity: 0, filter: 'blur(12px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.9, ease, delay: 0.55 }}
          className="max-w-[31rem] [&>p]:max-w-[27rem]"
        >
          <p className="mt-6 text-lg font-medium leading-relaxed lg:mt-9 lg:text-xl lg:leading-relaxed">
            Tell Luxora what your skin and hair are doing. It works out what matters, who to see about it, and finds real places near you.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
            <Button to="/assessment" size="lg" icon={Sparkles}>Understand my skin</Button>
            <Button to="/discover" size="lg" look="glass" icon={MapPin}>Discover near you</Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
