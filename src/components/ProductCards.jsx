import { motion } from 'framer-motion';
import { ArrowRight, BadgePercent, Droplets, Leaf } from 'lucide-react';
import useGsapReveal from '../hooks/useGsapReveal';
import SectionHeader from './SectionHeader';
import { productCollections } from '../data/siteContent';

const icons = [Droplets, BadgePercent, Leaf];

export default function ProductCards() {
  const sectionRef = useGsapReveal();

  return (
    <section id="products" ref={sectionRef} className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeader
        badge="Product recommendations"
        title="A curated shelf of glow-first formulas chosen by the AI profile."
        description="Every recommendation reads like a prestige beauty edit, balancing complexion care, scalp support, and sensory feel."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {productCollections.map((product, index) => {
          const Icon = icons[index];

          return (
            <motion.article
              key={product.title}
              whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
              transition={{ duration: 0.25 }}
              className="glass-panel group overflow-hidden rounded-[32px] p-6"
            >
              <div className={`rounded-[28px] bg-gradient-to-br ${product.accent} p-5`}>
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-[#1f1a17] shadow-lg">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#7f6954]">
                    Recommended
                  </span>
                </div>
                <h3 className="mt-16 font-display text-3xl text-[#1f1a17]">{product.title}</h3>
              </div>

              <p className="mt-5 text-xs uppercase tracking-[0.24em] text-[#8d745e]">{product.subtitle}</p>
              <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#6f6256]">{product.note}</p>

              <div className="mt-6 flex items-center justify-between border-t border-[#eadfd2] pt-5">
                <p className="font-display text-2xl text-[#1f1a17]">{product.price}</p>
                <a href="#contact" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f1a17] transition group-hover:text-[#a68249]">
                  Ask for a sample
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
