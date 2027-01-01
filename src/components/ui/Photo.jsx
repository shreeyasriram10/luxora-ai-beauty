import { useState } from 'react';

/** Image that holds its space, fades in, and says so if it cannot load. */
export default function Photo({ photo, alt, className = '', imgClass = '', sizes = '100vw', priority, style }) {
  const [state, setState] = useState('loading');
  return (
    <div className={`overflow-hidden ${state === 'loading' ? 'shimmer' : 'bg-nude'} ${className}`} style={style}>
      {state === 'failed' ? null : (
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={photo.srcSet ? sizes : undefined}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchpriority={priority ? 'high' : undefined}
          decoding="async"
          ref={(el) => { if (el?.complete && el.naturalWidth && state === 'loading') setState('ready'); }}
          onLoad={() => setState('ready')}
          onError={() => setState('failed')}
          className={`h-full w-full object-cover transition-opacity duration-700 ${state === 'ready' ? 'opacity-100' : 'opacity-0'} ${imgClass}`}
        />
      )}
    </div>
  );
}
