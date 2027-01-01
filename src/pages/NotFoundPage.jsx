import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[86svh] max-w-page flex-col items-start justify-center px-5 pt-28 sm:px-8">
      <h1 className="text-mega font-extralight">Not here</h1>
      <p className="mt-6 max-w-md text-lg text-espresso-soft">There is no page at this address. It may have moved, or the link may have a typo.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Button to="/">Go to the homepage</Button><Button to="/journal" look="glass">Open my journal</Button></div>
    </section>
  );
}
