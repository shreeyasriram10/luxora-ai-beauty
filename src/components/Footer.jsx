import { Link } from 'react-router-dom';
import { credits } from '../lib/photos';
import Logo from './Logo';

const groups = [
  { title: 'Use Luxora', links: [['Build a profile', '/assessment'], ['Discover near you', '/discover'], ['Skin analysis', '/analysis'], ['Hair analysis', '/analysis?mode=hair'], ['Check a label', '/check'], ['Routine', '/routine'], ['Appointment sheet', '/appointment'], ['Dashboard', '/dashboard'], ['Journal and progress', '/journal']] },
  { title: 'Know more', links: [['Formulas and ingredients', '/formulas'], ['Memberships', '/#plans'], ['Questions', '/#questions'], ['Contact', '/contact']] },
  { title: 'Your data', links: [['Profile and settings', '/profile'], ['Export or delete', '/profile#data'], ['Privacy and terms', '/privacy']] },
];

export default function Footer() {
  return (
    <footer className="on-dark relative mt-28 overflow-hidden bg-espresso text-[#f3e3cd]">
      <div className="mx-auto max-w-page px-5 pb-10 pt-20 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_1.6fr]">
          <p className="max-w-sm font-display text-heading font-light">Beauty intelligence that starts with you, and ends with someone who can help.</p>
          <div className="grid gap-10 sm:grid-cols-3">
            {groups.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2 className="font-sans text-base font-semibold text-[#e0bf86]">{g.title}</h2>
                <ul className="mt-3">
                  {g.links.map(([label, to]) => (
                    <li key={to}><Link to={to} className="inline-block py-1.5 decoration-champagne underline-offset-4 hover:underline">{label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-20 select-none" aria-hidden><Logo className="justify-center text-[clamp(7rem,27vw,25rem)] text-[#4a3123]" /></div>
        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 text-base text-[#d3bda3] md:flex-row md:justify-between">
          <p>© 2026 Luxora AI Beauty, by <a className="link" href="https://github.com/shreeyasriram10">Shreeya S</a>. Not medical advice.</p>
          <p>
            Photography:{' '}
            {credits.map((c, i) => <span key={c.name}>{i ? ', ' : ''}<a className="link" href={c.href}>{c.name}</a></span>)}
          </p>
        </div>
      </div>
    </footer>
  );
}
