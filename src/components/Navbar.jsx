import { useState } from 'react';
import { Menu, X, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { navLinks } from '../data/siteContent';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8"
    >
      <div className="glass-panel-strong mx-auto flex max-w-7xl items-center justify-between rounded-full px-5 py-3">
        <a href="#hero" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#c8a96a] via-[#f6dce2] to-white text-white shadow-glow">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-lg leading-none text-[#1f1a17]">Luxora AI</p>
            <p className="text-xs uppercase tracking-[0.28em] text-[#8c7862]">Skin & Hair Care</p>
          </div>
        </a>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-medium text-[#5f5146] transition hover:text-[#1f1a17]">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:block">
          <a
            href="#contact"
            className="rounded-full bg-[#1f1a17] px-5 py-2.5 text-sm font-medium text-white transition hover:scale-[1.02] hover:bg-[#2d241f]"
          >
            Book AI Scan
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#ceb99c] bg-white/70 text-[#1f1a17] lg:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="mx-auto mt-3 max-w-7xl rounded-[28px] border border-white/60 bg-white/90 p-5 shadow-2xl backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-[#3a2d24] transition hover:bg-[#f8f1ea]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </motion.header>
  );
}
