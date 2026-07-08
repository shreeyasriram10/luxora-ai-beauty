import { ArrowUpRight, Instagram, Linkedin, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/70 bg-white/50 pb-10 pt-16 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="section-badge font-medium tracking-[0.24em] text-[#a68249]">Luxora AI Beauty</p>
            <h2 className="mt-4 font-display text-4xl leading-tight text-[#1f1a17] md:text-5xl">
              Beauty intelligence with a soft luxury finish.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#6f6256]">
              Designed for premium skin and hair discovery, Luxora AI merges responsive product curation with an elegant editorial interface.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <a href="#hero" className="glass-panel rounded-[26px] p-5 transition hover:-translate-y-1">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-[#1f1a17]">Back to top</p>
                <ArrowUpRight className="h-5 w-5 text-[#c8a96a]" />
              </div>
              <p className="mt-2 text-sm text-[#6f6256]">Return to the luxury hero experience.</p>
            </a>
            <div className="glass-panel rounded-[26px] p-5">
              <p className="font-medium text-[#1f1a17]">Follow the brand</p>
              <div className="mt-4 flex items-center gap-3 text-[#5f5146]">
                <Instagram className="h-5 w-5" />
                <Twitter className="h-5 w-5" />
                <Linkedin className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm text-[#6f6256]">Editorial beauty notes, launches, and regimen tips.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#e9ddd0] pt-6 text-sm text-[#7b6b5d] md:flex-row md:items-center md:justify-between">
          <p>© 2026 Luxora AI Beauty. All rights reserved.</p>
          <p>Luxury AI skin and hair care for modern rituals.</p>
        </div>
      </div>
    </footer>
  );
}
