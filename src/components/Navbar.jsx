import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Menu, Sparkles, UserRound, X } from 'lucide-react';
import { navLinks } from '../data/siteContent';
import { ease } from '../lib/motion';
import { useStore } from '../lib/store';
import Button from './ui/Button';
import Logo from './Logo';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { pathname } = useLocation();
  const { profile } = useStore();
  const started = Boolean(profile.assessedAt);
  const { scrollY } = useScroll();
  const toggle = useRef(null);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const before = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - before) > 4) setHidden(y > 320 && y > before);
  });
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', key); };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <motion.div
        animate={{ y: hidden && !open ? '-140%' : '0%' }}
        transition={{ duration: 0.5, ease }}
        onFocusCapture={() => setHidden(false)}
        className="glass-bar mx-auto flex max-w-page items-center justify-between gap-4 py-2 pl-5 pr-2"
      >
        <Link to="/" aria-label="Luxora home" className="flex min-h-[2.75rem] items-center"><Logo /></Link>

        <nav aria-label="Main" className="hidden items-center lg:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className="relative px-4 py-2.5 xl:px-5 font-medium">
              {({ isActive }) => (
                <>
                  {isActive ? <motion.span layoutId="nav" className="glass-key absolute inset-0" transition={{ type: 'spring', stiffness: 380, damping: 34 }} /> : null}
                  <span className="relative z-[3]">{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/profile" aria-label="Profile and settings" className="hidden h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/60 sm:grid">
            <UserRound className="h-5 w-5" strokeWidth={1.6} aria-hidden />
          </Link>
          <Button to={started ? '/discover' : '/assessment'} size="sm" icon={Sparkles} className="hidden sm:inline-flex">{started ? 'Find care' : 'Build my profile'}</Button>
          <button ref={toggle} type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)} className="glass-key grid h-11 w-11 place-items-center lg:hidden">
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="menu"
            aria-label="Main"
            initial={{ opacity: 0, filter: 'blur(14px)', scale: 0.98 }}
            animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
            exit={{ opacity: 0, filter: 'blur(10px)', scale: 0.98 }}
            transition={{ duration: 0.35, ease }}
            className="glass-thick mx-auto mt-3 flex max-h-[calc(100dvh-6.5rem)] max-w-page flex-col overflow-y-auto !bg-[rgba(253,246,236,0.9)] p-7 lg:hidden"
          >
            {[...navLinks, { label: 'Formulas', to: '/formulas' }, { label: 'Profile', to: '/profile' }].map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)} className={({ isActive }) => `border-b border-champagne/40 py-3 font-display text-[2.6rem] font-light leading-tight ${isActive ? 'text-gold' : ''}`}>
                {link.label}
              </NavLink>
            ))}
            <Button to={started ? '/discover' : '/assessment'} icon={Sparkles} className="mt-7 w-full">{started ? 'Find care' : 'Build my profile'}</Button>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
