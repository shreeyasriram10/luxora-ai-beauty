import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useStore } from './store';

export const ease = [0.2, 0.7, 0.2, 1];

/** True when either the system or the visitor asked for less motion. */
export function useCalm() {
  const system = useReducedMotion();
  const { settings } = useStore();
  return Boolean(system || settings.reduceMotion);
}

/**
 * Content comes into focus, as if a lens were being turned. This is the site's
 * one entrance: use it on a group, with `order` staggering its parts.
 */
export function Focus({ as = 'div', order = 0, children, ...rest }) {
  const calm = useCalm();
  const Tag = motion[as];
  if (calm) {
    const Plain = as;
    return <Plain {...rest}>{children}</Plain>;
  }
  return (
    <Tag
      initial={{ opacity: 0, filter: 'blur(14px)', scale: 1.025 }}
      whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1, transitionEnd: { filter: 'none', transform: 'none' } }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.95, ease, delay: order * 0.09 }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Lets a control lean towards the pointer. */
export function Magnetic({ strength = 0.22, className, children }) {
  const calm = useCalm();
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  if (calm) return <span className={`inline-block ${className ?? ''}`}>{children}</span>;
  return (
    <motion.span
      ref={ref}
      className={`inline-block ${className ?? ''}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (!fine()) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.span>
  );
}

/** Tilts a card in perspective. */
export function Tilt({ max = 5, className, children }) {
  const calm = useCalm();
  const ref = useRef(null);
  const rotateX = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  if (calm) return <div className={className}>{children}</div>;
  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={(e) => {
        if (!fine()) return;
        const r = ref.current.getBoundingClientRect();
        rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 2 * max);
        rotateX.set(-((e.clientY - r.top) / r.height - 0.5) * 2 * max);
      }}
      onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}
    >
      {children}
    </motion.div>
  );
}

/** One listener moves the highlight on whichever pane is under the pointer. */
export function useGlassLight() {
  useEffect(() => {
    if (!fine()) return undefined;
    let frame = 0;
    const move = (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const pane = e.target.closest?.('.glass, .glass-thick, .glass-dark');
        if (!pane) return;
        const r = pane.getBoundingClientRect();
        pane.style.setProperty('--mx', `${e.clientX - r.left}px`);
        pane.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(frame); };
  }, []);
}
