import { ArrowRight, Sparkles, Stars } from 'lucide-react';
import { motion } from 'framer-motion';
import HeroScene from './HeroScene';

const fadeUp = {
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: 'easeOut' },
};

export default function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden pt-28 md:pt-32">
      <div className="absolute inset-0 -z-10 hero-grid opacity-80" />
      <div className="mx-auto grid min-h-[100svh] max-w-7xl items-center gap-12 px-4 pb-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8">
        <div className="max-w-3xl">
          <motion.div
            {...fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-[#e6d3bc] bg-white/65 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#8d745e] backdrop-blur-xl"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#c8a96a]" />
            Luxury AI beauty concierge
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut', delay: 0.06 }}
            className="font-display mt-6 text-5xl leading-[1.02] tracking-[-0.04em] text-[#1f1a17] text-shadow-soft sm:text-6xl lg:text-7xl"
          >
            Skin and hair diagnostics that feel like a private luxury ritual.
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.16 }}
            className="mt-6 max-w-2xl text-lg leading-8 text-[#695a4b] md:text-xl"
          >
            Luxora AI blends clinical-looking insights, editorial beauty taste, and premium motion design into one
            seamless experience for skin, scalp, and strand care.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.22 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <a
              href="#analysis"
              className="group inline-flex items-center gap-3 rounded-full bg-[#1f1a17] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(31,26,23,0.2)] transition hover:-translate-y-0.5 hover:bg-[#2c241f]"
            >
              Start premium analysis
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </a>
            <a
              href="#routine"
              className="inline-flex items-center gap-2 rounded-full border border-[#d8c0a1] bg-white/65 px-6 py-3.5 text-sm font-semibold text-[#362b22] backdrop-blur-xl transition hover:border-[#c8a96a] hover:bg-white"
            >
              <Stars className="h-4 w-4 text-[#c8a96a]" />
              See generated routine
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
            className="mt-10 grid gap-4 sm:grid-cols-3"
          >
            {[
              ['< 30 sec', 'analysis preview'],
              ['3D', 'hero interaction'],
              ['15', 'editorial sections'],
            ].map(([value, label]) => (
              <div key={label} className="glass-panel rounded-[24px] px-5 py-4">
                <p className="font-display text-2xl text-[#1f1a17]">{value}</p>
                <p className="mt-1 text-sm text-[#6f6256]">{label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, x: 30 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
          className="relative"
        >
          <div className="absolute -left-6 top-10 h-40 w-40 rounded-full bg-[#f7dce3]/70 blur-3xl" />
          <div className="absolute -right-4 bottom-16 h-44 w-44 rounded-full bg-[#d8d1ff]/60 blur-3xl" />
          <HeroScene />
          <div className="absolute bottom-5 left-5 right-5 grid gap-3 sm:grid-cols-2">
            <div className="glass-panel-strong rounded-[22px] p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-[#8a745f]">AI signal</p>
              <p className="mt-2 font-display text-2xl text-[#1f1a17]">Balanced glow with refined texture</p>
            </div>
            <div className="glass-panel-strong rounded-[22px] p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-[#8a745f]">Recommended focus</p>
              <p className="mt-2 font-display text-2xl text-[#1f1a17]">Barrier repair and scalp clarity</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
