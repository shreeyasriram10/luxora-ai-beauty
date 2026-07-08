import { motion } from 'framer-motion';
import { CheckCircle2, Droplets, ShieldCheck, Sparkles } from 'lucide-react';
import useGsapReveal from '../hooks/useGsapReveal';
import SectionHeader from './SectionHeader';
import { skinHighlights } from '../data/siteContent';

const skinSignals = [
  { label: 'Hydration', value: 'High', tone: 'from-[#f6dce2] to-[#fff7f2]' },
  { label: 'Pore visibility', value: 'Low', tone: 'from-[#d9d1ff] to-[#fff7f2]' },
  { label: 'Dullness', value: 'Improving', tone: 'from-[#ead9c6] to-[#fff7f2]' },
];

export default function SkinAnalysis() {
  const sectionRef = useGsapReveal();

  return (
    <section id="analysis" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="AI skin analysis"
        title="A luxe skin scan that feels instant, calm, and highly personalized."
        description="The platform translates visible cues into an editorial-grade skin profile with barrier, glow, and texture signals that are easy to read."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          data-reveal
          className="glass-panel rounded-[32px] p-6 md:p-8"
          whileHover={{ y: -4 }}
          transition={{ duration: 0.25 }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#f3eadf] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#7d6652]">
              <Sparkles className="h-3.5 w-3.5 text-[#c8a96a]" />
              Glow profile
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#eef0ff] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#6a627f]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#9185d9]" />
              Barrier support
            </span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {skinSignals.map((signal) => (
              <div
                key={signal.label}
                className={`rounded-[24px] bg-gradient-to-br ${signal.tone} border border-white/80 p-5`}
              >
                <p className="text-sm font-medium text-[#7a6653]">{signal.label}</p>
                <p className="mt-3 font-display text-2xl text-[#1f1a17]">{signal.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 space-y-4 rounded-[28px] bg-white/70 p-5">
            {skinHighlights.map((item) => (
              <div key={item.title} className="flex items-start gap-4 border-b border-[#eadfd2] pb-4 last:border-0 last:pb-0">
                <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#1f1a17] text-white">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-[#1f1a17]">{item.title}</p>
                    <span className="font-display text-xl text-[#a68249]">{item.value}</span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-[#6f6256]">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div data-reveal className="grid gap-4">
          {[
            {
              icon: Droplets,
              title: 'Hydration mapping',
              text: 'Tracks the surface finish and helps tune moisturizers to your climate and skin mood.',
            },
            {
              icon: ShieldCheck,
              title: 'Barrier diagnostics',
              text: 'Surfaces when the skin barrier needs calm, repair, or an ingredient reset.',
            },
            {
              icon: Sparkles,
              title: 'Radiance forecast',
              text: 'Predicts how the routine should evolve for glow without over-exfoliating.',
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
