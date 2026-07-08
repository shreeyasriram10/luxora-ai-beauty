import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Mail, UploadCloud, Star, Check, Diamond, CircleAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import SkinAnalysis from '../components/SkinAnalysis';
import HairAnalysis from '../components/HairAnalysis';
import RoutineGenerator from '../components/RoutineGenerator';
import ProductCards from '../components/ProductCards';
import Footer from '../components/Footer';
import SectionHeader from '../components/SectionHeader';
import useGsapReveal from '../hooks/useGsapReveal';
import { ingredientLibrary, testimonials, pricingPlans, faqItems } from '../data/siteContent';

function FileUploadCard({ title, subtitle, tone }) {
  const [fileName, setFileName] = useState('No file selected');
  const [preview, setPreview] = useState('');

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <div className={`rounded-[32px] border border-white/70 bg-gradient-to-br ${tone} p-6 shadow-[0_20px_60px_rgba(90,65,32,0.08)]`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-2xl text-[#1f1a17]">{title}</p>
          <p className="mt-2 max-w-md text-sm leading-7 text-[#6f6256]">{subtitle}</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-[#1f1a17]">
          <UploadCloud className="h-5 w-5" />
        </span>
      </div>

      <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed border-[#d8c0a1] bg-white/70 px-4 py-10 text-center transition hover:border-[#c8a96a] hover:bg-white">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const selected = event.target.files?.[0];
            if (!selected) return;

            setFileName(selected.name);
            if (preview) URL.revokeObjectURL(preview);
            setPreview(URL.createObjectURL(selected));
          }}
        />
        <p className="font-medium text-[#1f1a17]">Drop your image or tap to upload</p>
        <p className="mt-1 text-xs uppercase tracking-[0.24em] text-[#8d745e]">High-resolution JPG or PNG</p>
      </label>

      <div className="mt-5 rounded-[24px] bg-white/75 p-4">
        <p className="text-sm font-medium text-[#1f1a17]">Selected file</p>
        <p className="mt-1 text-sm text-[#6f6256]">{fileName}</p>
        {preview ? <img src={preview} alt="Upload preview" className="mt-4 h-44 w-full rounded-[20px] object-cover" /> : null}
      </div>
    </div>
  );
}

function BeforeAfterResults() {
  const sectionRef = useGsapReveal();
  const [progress, setProgress] = useState(62);

  return (
    <section id="before-after" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="Before and after"
        title="Visual proof of a more luminous, polished finish."
        description="Use the slider to reveal the shift from dull and unsettled to luminous and balanced."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="glass-panel rounded-[32px] p-6 md:p-8" data-reveal>
          <label className="grid gap-3 text-sm font-medium text-[#362b22]">
            Reveal slider
            <input
              type="range"
              min="10"
              max="90"
              value={progress}
              onChange={(event) => setProgress(Number(event.target.value))}
              className="accent-[#c8a96a]"
            />
          </label>

          <div className="mt-6 overflow-hidden rounded-[28px] border border-white/70 bg-[#f6efe7]">
            <div className="grid grid-cols-2">
              <div className="relative min-h-[340px] bg-[linear-gradient(180deg,#eddad4_0%,#f7efe6_100%)] p-6">
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d745e]">Before</p>
                <p className="mt-3 font-display text-3xl text-[#1f1a17]">Dullness and uneven texture</p>
                <div className="absolute inset-x-6 bottom-6 rounded-[22px] bg-white/65 p-4 text-sm leading-6 text-[#6f6256]">
                  Skin appears fatigued with less light reflection and a slightly rough finish.
                </div>
              </div>
              <div
                className="relative min-h-[340px] bg-[linear-gradient(180deg,#fff7ef_0%,#f4eadf_100%)] p-6"
                style={{ clipPath: `inset(0 0 0 ${progress}%)` }}
              >
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d745e]">After</p>
                <p className="mt-3 font-display text-3xl text-[#1f1a17]">Luminous and refined glow</p>
                <div className="absolute inset-x-6 bottom-6 rounded-[22px] bg-white/75 p-4 text-sm leading-6 text-[#6f6256]">
                  After the tailored routine, the surface looks smoother, brighter, and more resilient.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4" data-reveal>
          {[
            ['Radiance lift', 'Higher reflectivity and softer contrast.'],
            ['Texture polish', 'A smoother surface with reduced rough patches.'],
            ['Barrier comfort', 'Better water retention and calmness.'],
          ].map(([title, text]) => (
            <div key={title} className="glass-panel rounded-[28px] p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f1a17] text-white">
                  <Diamond className="h-4 w-4" />
                </span>
                <p className="font-display text-2xl text-[#1f1a17]">{title}</p>
              </div>
              <p className="mt-4 text-sm leading-7 text-[#6f6256]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const sectionRef = useGsapReveal();

  return (
    <section id="testimonials" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="Testimonials"
        title="A beauty platform people trust because it feels deliberate, calm, and premium."
        description="The experience is designed to read like a luxury product launch and a serious personalization tool at the same time."
        align="center"
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {testimonials.map((item) => (
          <div key={item.name} className="glass-panel rounded-[30px] p-6">
            <div className="flex items-center gap-2 text-[#c8a96a]">
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
            </div>
            <p className="mt-5 text-sm leading-7 text-[#6f6256]">“{item.quote}”</p>
            <div className="mt-6 border-t border-[#eadfd2] pt-5">
              <p className="font-display text-2xl text-[#1f1a17]">{item.name}</p>
              <p className="mt-1 text-sm text-[#8d745e]">{item.role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function IngredientExplorer() {
  const sectionRef = useGsapReveal();

  return (
    <section id="ingredients" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="Ingredient explorer"
        title="A visual guide to the formulas behind the glow."
        description="Browse the ingredients that shape the skin and hair routines with concise benefits and a luxury retail feel."
      />

      <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ingredientLibrary.map((ingredient) => (
          <div key={ingredient.name} className="glass-panel rounded-[28px] p-6">
            <div className="flex items-center justify-between gap-4">
              <p className="font-display text-2xl text-[#1f1a17]">{ingredient.name}</p>
              <span className="rounded-full bg-[#f4eadf] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#8d745e]">
                {ingredient.category}
              </span>
            </div>
            <p className="mt-4 text-sm leading-7 text-[#6f6256]">{ingredient.effect}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function PricingSection() {
  const sectionRef = useGsapReveal();

  return (
    <section id="pricing" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="Pricing"
        title="Choose the level of care that fits your ritual."
        description="From a simple premium scan to a fully concierge-style routine, each plan is designed to feel refined and complete."
        align="center"
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {pricingPlans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-[32px] p-6 md:p-7 ${plan.featured ? 'glass-panel-strong border-[#d8c0a1]' : 'glass-panel'}`}
          >
            {plan.featured ? (
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#1f1a17] px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white">
                Popular
              </div>
            ) : null}
            <p className="font-display text-3xl text-[#1f1a17]">{plan.name}</p>
            <div className="mt-5 flex items-end gap-1 text-[#1f1a17]">
              <span className="font-display text-5xl">{plan.price}</span>
              <span className="pb-1 text-sm text-[#7f6f60]">{plan.cadence}</span>
            </div>
            <ul className="mt-6 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm leading-6 text-[#6f6256]">
                  <Check className="mt-0.5 h-4 w-4 text-[#c8a96a]" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function FaqSection() {
  const sectionRef = useGsapReveal();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="FAQ"
        title="Clear answers for a polished launch experience."
        description="The platform keeps the experience simple by addressing the most common product and workflow questions directly."
        align="center"
      />

      <div className="mx-auto mt-14 max-w-4xl space-y-4">
        {faqItems.map((item, index) => {
          const open = openIndex === index;

          return (
            <button
              key={item.question}
              type="button"
              onClick={() => setOpenIndex(open ? -1 : index)}
              className="glass-panel w-full rounded-[28px] px-6 py-5 text-left transition hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-display text-2xl text-[#1f1a17]">{item.question}</span>
                {open ? <ChevronUp className="h-5 w-5 text-[#c8a96a]" /> : <ChevronDown className="h-5 w-5 text-[#c8a96a]" />}
              </div>
              {open ? <p className="mt-4 text-sm leading-7 text-[#6f6256]">{item.answer}</p> : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ContactSection() {
  const sectionRef = useGsapReveal();

  return (
    <section id="contact" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[0.98fr_1.02fr]">
        <div className="glass-panel rounded-[34px] p-6 md:p-8">
          <SectionHeader
            badge="Contact"
            title="Book a private beauty scan or ask for a tailored recommendation."
            description="Designed to feel like a discreet concierge desk with a modern AI-powered back office."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-[#362b22]">
              Name
              <input className="rounded-2xl border border-[#dfcfbf] bg-white/85 px-4 py-3 outline-none focus:border-[#c8a96a]" placeholder="Your name" />
            </label>
            <label className="grid gap-2 text-sm font-medium text-[#362b22]">
              Email
              <input className="rounded-2xl border border-[#dfcfbf] bg-white/85 px-4 py-3 outline-none focus:border-[#c8a96a]" placeholder="name@domain.com" />
            </label>
          </div>
          <label className="mt-4 grid gap-2 text-sm font-medium text-[#362b22]">
            Message
            <textarea
              rows="5"
              className="rounded-[24px] border border-[#dfcfbf] bg-white/85 px-4 py-3 outline-none focus:border-[#c8a96a]"
              placeholder="Tell us about your skin and hair goals..."
            />
          </label>
          <button
            type="button"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1f1a17] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2d241f]"
          >
            <Mail className="h-4 w-4" />
            Send concierge request
          </button>
        </div>

        <div className="grid gap-4">
          {[
            {
              title: 'Fast response',
              text: 'We answer within one business day with a clear next-step recommendation.',
            },
            {
              title: 'Custom regimen review',
              text: 'Share your current products and we will refine the routine for your goals.',
            },
            {
              title: 'Premium launch support',
              text: 'For brand partnerships and white-glove onboarding, our team can guide the rollout.',
            },
          ].map((item) => (
            <div key={item.title} className="glass-panel rounded-[28px] p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f1a17] text-white">
                  <CircleAlert className="h-4 w-4" />
                </span>
                <p className="font-display text-2xl text-[#1f1a17]">{item.title}</p>
              </div>
              <p className="mt-4 text-sm leading-7 text-[#6f6256]">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <Navbar />
      <main>
        <Hero />
        <SkinAnalysis />
        <HairAnalysis />
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-[36px] border border-white/70 bg-white/55 p-6 text-center text-sm leading-7 text-[#6f6256] backdrop-blur-xl md:px-10 md:py-8">
            Premium product capture, analysis, and routine orchestration are all aligned to feel like a luxury retail experience.
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <FileUploadCard
              title="Upload face image"
              subtitle="A polished entry point for skin analysis, glow forecasting, and personalized care suggestions."
              tone="from-[#f6dce2] via-white to-[#fff7f2]"
            />
            <FileUploadCard
              title="Upload hair image"
              subtitle="Use a scalp or strand photo to tune shine, density, and repair recommendations."
              tone="from-[#d9d1ff] via-white to-[#fdf8f1]"
            />
          </div>
        </section>
        <RoutineGenerator />
        <ProductCards />
        <IngredientExplorer />
        <BeforeAfterResults />
        <TestimonialsSection />
        <PricingSection />
        <FaqSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
