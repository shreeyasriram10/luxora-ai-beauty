/** Wordmark: the "o" is a drop of glass. */
export default function Logo({ className = 'text-[1.9rem]' }) {
  return (
    <span className={`flex items-baseline font-display font-normal leading-none ${className}`} aria-hidden>
      Lux
      <svg viewBox="0 0 20 20" className="mx-[0.03em] h-[0.46em] w-[0.46em] self-baseline">
        <defs>
          <linearGradient id="logo-rim" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f0d9a8" /><stop offset=".5" stopColor="#a87d3b" /><stop offset="1" stopColor="#e6c78c" /></linearGradient>
          <radialGradient id="logo-glass" cx=".35" cy=".3" r=".8"><stop stopColor="#fff" /><stop offset=".6" stopColor="#f4dfbd" stopOpacity=".7" /><stop offset="1" stopColor="#d6ac6a" stopOpacity=".8" /></radialGradient>
        </defs>
        <circle cx="10" cy="10" r="8.4" fill="url(#logo-glass)" stroke="url(#logo-rim)" strokeWidth="2.6" />
      </svg>
      ra
    </span>
  );
}
