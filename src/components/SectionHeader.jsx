export default function SectionHeader({ badge, title, description, align = 'left' }) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <p className="section-badge mb-3 font-medium tracking-[0.24em] text-[#a68249]">{badge}</p>
      <h2 className="font-display text-3xl leading-tight text-[#201814] md:text-4xl">{title}</h2>
      <p className="mt-4 text-base leading-7 text-[#6f6256] md:text-lg">{description}</p>
    </div>
  );
}
