import { useCallback, useEffect, useRef, useState } from 'react';
import { hairMap } from '../../lib/analysis/hair';
import { skinMap } from '../../lib/analysis/skin';
import { loadImage, pixelsOf, toCanvas, unpackMask } from '../../lib/image';

/**
 * Recomputes a reading's maps from its photo. Returns a getter that caches each
 * map, and `status`: loading | ready | none (no photo kept) | failed.
 */
export function useMaps({ kind, photo, landmarks, mask, cors, enabled = true }) {
  const [status, setStatus] = useState(photo ? 'loading' : 'none');
  const source = useRef(null);
  const cache = useRef({});

  useEffect(() => {
    if (!photo) { setStatus('none'); return undefined; }
    if (!enabled) return undefined;
    let live = true;
    cache.current = {};
    (async () => {
      try {
        const canvas = toCanvas(await loadImage(photo, { cors }));
        const image = pixelsOf(canvas);
        const hair = kind === 'hair' ? await unpackMask(mask, canvas.width, canvas.height) : null;
        if (!live) return;
        source.current = { image, hair };
        setStatus('ready');
      } catch {
        if (live) setStatus('failed');
      }
    })();
    return () => { live = false; };
  }, [kind, photo, mask, cors, enabled]);

  const getMap = useCallback((key) => {
    if (!source.current) return null;
    const { image, hair } = source.current;
    cache.current[key] ??= kind === 'hair' ? hairMap(image, hair, key) : skinMap(image, landmarks, key);
    return cache.current[key];
  }, [kind, landmarks]);

  return { status, getMap, image: () => source.current?.image };
}
