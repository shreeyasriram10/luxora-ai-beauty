/** The display face has no rupee sign, so the symbol is set in the text face. */
export default function Price({ value, className = '' }) {
  return (
    <span className={`font-display font-light ${className}`}>
      <span className="mr-[0.08em] align-[0.1em] font-sans text-[0.62em] font-light">{value[0]}</span>{value.slice(1)}
    </span>
  );
}
