import { Link } from 'react-router-dom';
import { Magnetic } from '../../lib/motion';

const looks = {
  primary: 'key-dark',
  glass: 'glass-key text-espresso',
  quiet: 'rounded-full text-espresso hover:bg-nude/50 transition-colors',
};

export default function Button({ look = 'primary', size = 'md', to, href, icon: Icon, magnetic = look === 'primary', className = '', children, ...rest }) {
  const classes = `${looks[look]} group/btn inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-semibold ${size === 'lg' ? 'min-h-[3.75rem] px-8 text-lg' : size === 'sm' ? 'min-h-[2.75rem] px-4 text-[0.95rem]' : 'min-h-[3.125rem] px-6'} ${className}`;
  const body = (
    <>
      {Icon ? <Icon aria-hidden className="h-[1.15em] w-[1.15em] shrink-0 transition-transform duration-500 ease-focus group-hover/btn:-rotate-12 group-hover/btn:scale-110" strokeWidth={1.75} /> : null}
      <span>{children}</span>
    </>
  );
  const node = to ? <Link to={to} className={classes} {...rest}>{body}</Link>
    : href ? <a href={href} className={classes} {...rest}>{body}</a>
      : <button type="button" className={classes} {...rest}>{body}</button>;
  return magnetic ? <Magnetic className={className.includes('w-full') ? 'w-full' : ''}>{node}</Magnetic> : node;
}
