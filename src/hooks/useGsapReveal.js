import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function useGsapReveal({ start = 'top 82%', y = 42, once = true, stagger = 0.08 } = {}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const targets = element.querySelectorAll('[data-reveal]');
    const nodes = targets.length > 0 ? targets : element;

    const context = gsap.context(() => {
      gsap.fromTo(
        nodes,
        { opacity: 0, y, filter: 'blur(12px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 1.05,
          ease: 'power3.out',
          stagger,
          scrollTrigger: {
            trigger: element,
            start,
            once,
          },
        },
      );
    }, element);

    return () => context.revert();
  }, [once, start, stagger, y]);

  return ref;
}
