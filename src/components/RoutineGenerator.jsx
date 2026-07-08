import { useMemo, useState } from 'react';
import { ChevronRight, Sparkles, SunMedium, MoonStar, Waves } from 'lucide-react';
import useGsapReveal from '../hooks/useGsapReveal';
import SectionHeader from './SectionHeader';

const routineBases = {
  dry: {
    morning: ['Cream cleanser', 'Barrier serum', 'Gold-finish SPF'],
    evening: ['Soft cleanse', 'Peptide essence', 'Velvet repair cream'],
  },
  balanced: {
    morning: ['Gentle gel cleanse', 'Glow serum', 'Silk SPF veil'],
    evening: ['Reset cleanse', 'Hydration mask', 'Barrier cream'],
  },
  oily: {
    morning: ['Foaming cleanse', 'Niacinamide serum', 'Lightweight SPF'],
    evening: ['Balancing cleanse', 'Pore refine toner', 'Gel-cream moisturizer'],
  },
};

export default function RoutineGenerator() {
  const sectionRef = useGsapReveal();
  const [skinType, setSkinType] = useState('balanced');
  const [hairGoal, setHairGoal] = useState('shine');
  const [climate, setClimate] = useState('humid');

  const routine = useMemo(() => {
    const base = routineBases[skinType];
    const weekly =
      climate === 'dry'
        ? 'Use a rich sleeping mask twice a week to support comfort.'
        : climate === 'humid'
          ? 'Swap one evening step for a lighter texture and a scalp reset.'
          : 'Balance hydration with one polish step per week for clarity.';

    const hairStep =
      hairGoal === 'shine'
        ? 'Add a glossing oil through the mid-lengths and ends after washing.'
        : hairGoal === 'volume'
          ? 'Use a root-lift mist and a lightweight density spray.'
          : 'Add a bond-supporting mask and minimize heat frequency.';

    return { ...base, weekly, hairStep };
  }, [climate, hairGoal, skinType]);

  return (
    <section id="routine" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="Personalized routine"
        title="An AI-generated ritual that adapts to skin type, climate, and hair goals."
        description="Select a few signals and the platform turns them into a premium skincare and haircare schedule with an editorial finish."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
        <div className="glass-panel rounded-[32px] p-6 md:p-8" data-reveal>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Skin type', value: skinType, icon: SunMedium },
              { label: 'Hair goal', value: hairGoal, icon: Waves },
              { label: 'Climate', value: climate, icon: MoonStar },
            ].map((item) => (
              <div key={item.label} className="rounded-[24px] border border-white/70 bg-white/75 p-5">
                <item.icon className="h-5 w-5 text-[#c8a96a]" />
                <p className="mt-3 text-xs uppercase tracking-[0.22em] text-[#8d745e]">{item.label}</p>
                <p className="mt-2 font-display text-2xl capitalize text-[#1f1a17]">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-4">
            <label className="grid gap-2 text-sm font-medium text-[#362b22]">
              Skin type
              <select
                value={skinType}
                onChange={(event) => setSkinType(event.target.value)}
                className="rounded-2xl border border-[#dfcfbf] bg-white/85 px-4 py-3 outline-none transition focus:border-[#c8a96a]"
              >
                <option value="dry">Dry</option>
                <option value="balanced">Balanced</option>
                <option value="oily">Oily</option>
              </select>
            </label>

            <label className="grid gap-2 text-sm font-medium text-[#362b22]">
              Hair goal
              <select
                value={hairGoal}
                onChange={(event) => setHairGoal(event.target.value)}
                className="rounded-2xl border border-[#dfcfbf] bg-white/85 px-4 py-3 outline-none transition focus:border-[#c8a96a]"
              >
                <option value="shine">Shine</option>
                <option value="volume">Volume</option>
                <option value="repair">Repair</option>
              </select>
            </label>

            <label className="grid gap-2 text-sm font-medium text-[#362b22]">
              Climate
              <select
                value={climate}
                onChange={(event) => setClimate(event.target.value)}
                className="rounded-2xl border border-[#dfcfbf] bg-white/85 px-4 py-3 outline-none transition focus:border-[#c8a96a]"
              >
                <option value="humid">Humid</option>
                <option value="dry">Dry</option>
                <option value="temperate">Temperate</option>
              </select>
            </label>
          </div>

          <div className="mt-8 rounded-[28px] bg-[#1f1a17] p-6 text-white">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[#e9d9c5]">
              <Sparkles className="h-4 w-4 text-[#c8a96a]" />
              Generated routine
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] bg-white/6 p-4">
                <p className="text-sm text-[#ccbca7]">Morning</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-white/90">
                  {routine.morning.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <ChevronRight className="mt-0.5 h-4 w-4 text-[#c8a96a]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[24px] bg-white/6 p-4">
                <p className="text-sm text-[#ccbca7]">Evening</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-white/90">
                  {routine.evening.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <ChevronRight className="mt-0.5 h-4 w-4 text-[#c8a96a]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-5 rounded-[22px] border border-white/10 bg-white/5 p-4 text-sm leading-7 text-white/85">
              Weekly note: {routine.weekly}
              <br />
              Hair note: {routine.hairStep}
            </p>
          </div>
        </div>

        <div className="grid gap-4" data-reveal>
          {[
            'Morning cleansers, serums, and SPF are tuned to your skin signal.',
            'Evening routines prioritize soft recovery, steady glow, and luxurious textures.',
            'The plan stays lightweight, editorial, and easy to follow every day.',
          ].map((statement, index) => (
            <div key={statement} className="glass-panel rounded-[28px] p-6 md:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f1a17] text-white">
                  {index + 1}
                </span>
                <p className="font-display text-2xl text-[#1f1a17]">Routine principle {index + 1}</p>
              </div>
              <p className="mt-4 text-sm leading-7 text-[#6f6256]">{statement}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
