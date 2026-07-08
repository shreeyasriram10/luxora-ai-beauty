import { motion } from 'framer-motion';
import { Scissors, Sparkles, Waves, WandSparkles } from 'lucide-react';
import useGsapReveal from '../hooks/useGsapReveal';
import SectionHeader from './SectionHeader';
import { hairHighlights } from '../data/siteContent';

const hairSignals = [
  { label: 'Gloss', value: 'Silky' },
  { label: 'Breakage', value: 'Reduced' },
  { label: 'Scalp comfort', value: 'Calm' },
];

export default function HairAnalysis() {
  const sectionRef = useGsapReveal();

  return (
    <section id="hair-analysis" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="AI hair analysis"
        title="A reflective, salon-grade hair readout that spotlights shine, strength, and scalp balance."
        description="From split-end markers to scalp clarity, Luxora AI organizes the beauty details into a structured premium care plan."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-[0.94fr_1.06fr]">
        <motion.div data-reveal className="glass-panel rounded-[32px] p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1f1a17] text-white">
              <WandSparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-[#8d745e]">Hair diagnostics</p>
              <p className="font-display text-2xl text-[#1f1a17]">Scalp, density, and shine profile</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {hairSignals.map((signal) => (
              <div key={signal.label} className="rounded-[24px] border border-white/70 bg-white/75 p-5 text-center">
                <p className="text-sm text-[#6f6256]">{signal.label}</p>
                <p className="mt-3 font-display text-2xl text-[#1f1a17]">{signal.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            {hairHighlights.map((item) => (
              <div key={item.title} className="rounded-[24px] bg-white/70 p-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-medium text-[#1f1a17]">{item.title}</p>
                  <span className="font-display text-xl text-[#a68249]">{item.value}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#6f6256]">{item.detail}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div data-reveal className="grid gap-4">
          {[
            {
              icon: Waves,
              title: 'Scalp refresh map',
              text: 'Adjusts wash frequency, clarifying steps, and soothing serums based on visible scalp signals.',
            },
            {
              icon: Sparkles,
              title: 'Gloss forecasting',
              text: 'Predicts the finish of masks, oils, and leave-ins so the routine stays elegant and light.',
            },
            {
              icon: Scissors,
              title: 'Breakage monitoring',
              text: 'Highlights where the fiber needs gentler handling, stronger bonds, or a trim cue.',
            },
          ].map((item) => (
            <div key={item.title} className="glass-panel rounded-[28px] p-6 transition hover:-translate-y-1">
              <item.icon className="h-6 w-6 text-[#c8a96a]" />
              <h3 className="mt-4 font-display text-2xl text-[#1f1a17]">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#6f6256]">{item.text}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
