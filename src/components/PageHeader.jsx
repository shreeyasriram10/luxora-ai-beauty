import { Focus } from '../lib/motion';

export default function PageHeader({ title, children, aside }) {
  return (
    <header className="mx-auto max-w-page px-5 pb-10 pt-32 sm:px-8 sm:pt-40 lg:pb-14">
      <Focus className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-title">{title}</h1>
          {children ? <p className="mt-4 max-w-xl text-lg text-espresso-soft">{children}</p> : null}
        </div>
        {aside}
      </Focus>
    </header>
  );
}
