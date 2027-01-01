import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const KEY = 'luxora:v1';
export const MAX_READINGS = 24;

const EMPTY = {
  profile: { name: '', skinType: 'balanced', hairGoal: 'shine', climate: 'humid', sensitive: false, concerns: [], durations: {}, warnings: [], grooming: [], products: '', avoid: [], avoidNotes: '', assessedAt: null },
  insight: null, // written by Gemini, only when asked for
  readings: [],
  routine: null,
  ticks: {},
  shelf: [], // products whose labels were checked: { id, name, text, at }
  saved: { products: [], ingredients: [], places: [] },
  settings: { keepPhotos: true, reduceMotion: false, photoConsent: false },
};

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw || typeof raw !== 'object') return EMPTY;
    return {
      ...EMPTY,
      ...raw,
      readings: Array.isArray(raw.readings) ? raw.readings : [],
      shelf: Array.isArray(raw.shelf) ? raw.shelf : [],
      profile: { ...EMPTY.profile, ...raw.profile },
      saved: { ...EMPTY.saved, ...raw.saved },
      settings: { ...EMPTY.settings, ...raw.settings },
    };
  } catch {
    return EMPTY;
  }
}

/** Saves, and if the browser is out of room drops the oldest photos first. */
function write(state) {
  let next = state;
  for (let tries = 0; tries <= state.readings.length; tries += 1) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      return { ok: true, state: next };
    } catch {
      const i = next.readings.findLastIndex((r) => r.photo);
      if (i < 0) break;
      next = { ...next, readings: next.readings.map((r, k) => (k === i ? { ...r, photo: null, mask: null } : r)) };
    }
  }
  return { ok: false, state };
}

const Store = createContext(null);
export const useStore = () => useContext(Store);

export function StoreProvider({ children }) {
  const [state, setState] = useState(read);
  const [toasts, setToasts] = useState([]);
  const ids = useRef(0);
  const warned = useRef(false);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const notify = useCallback((message, action) => {
    ids.current += 1;
    const id = ids.current;
    setToasts((list) => [...list.slice(-2), { id, message, action }]);
    setTimeout(() => dismiss(id), action ? 7000 : 4200);
  }, [dismiss]);

  // Layout effect, so a change is on disk before anyone can leave the page.
  useLayoutEffect(() => {
    const result = write(state);
    if (!result.ok && !warned.current) {
      warned.current = true;
      notify('This browser is blocking storage, so your journal will be lost when you close the tab.');
    } else if (result.state !== state) {
      setState(result.state);
      notify('Storage is full. Your oldest photo was removed; its measurements are kept.');
    }
  }, [state, notify]);

  useEffect(() => {
    document.documentElement.dataset.motion = state.settings.reduceMotion ? 'reduced' : 'full';
  }, [state.settings.reduceMotion]);

  const actions = useMemo(() => {
    const patch = (key) => (value) => setState((s) => ({ ...s, [key]: { ...s[key], ...value } }));
    return {
      setProfile: patch('profile'),
      setSettings: patch('settings'),
      addReading: (reading) => setState((s) => ({ ...s, readings: [reading, ...s.readings].slice(0, MAX_READINGS) })),
      removeReading: (id) => setState((s) => ({ ...s, readings: s.readings.filter((r) => r.id !== id) })),
      restoreReading: (reading) => setState((s) => ({ ...s, readings: [...s.readings, reading].sort((a, b) => b.at - a.at) })),
      dropPhotos: () => setState((s) => ({ ...s, readings: s.readings.map((r) => ({ ...r, photo: null, mask: null })) })),
      setRoutine: (routine) => setState((s) => ({ ...s, routine })),
      toggleTick: (day, step) => setState((s) => {
        const done = s.ticks[day] ?? [];
        const list = done.includes(step) ? done.filter((d) => d !== step) : [...done, step];
        const days = Object.keys({ ...s.ticks, [day]: 1 }).sort().slice(-60);
        return { ...s, ticks: Object.fromEntries(days.map((d) => [d, d === day ? list : s.ticks[d]])) };
      }),
      toggleSaved: (kind, name) => setState((s) => {
        const has = s.saved[kind].includes(name);
        return { ...s, saved: { ...s.saved, [kind]: has ? s.saved[kind].filter((n) => n !== name) : [...s.saved[kind], name] } };
      }),
      addToShelf: (item) => setState((s) => ({ ...s, shelf: [item, ...s.shelf.filter((x) => x.id !== item.id)].slice(0, 20) })),
      removeFromShelf: (id) => setState((s) => ({ ...s, shelf: s.shelf.filter((x) => x.id !== id) })),
      setInsight: (insight) => setState((s) => ({ ...s, insight })),
      // Google allows only the place ID to be kept, so that is all we keep for it.
      toggleSavedPlace: (p) => setState((s) => {
        const has = s.saved.places.some((x) => x.id === p.id);
        const entry = p.provider === 'osm' ? { provider: 'osm', id: p.id, name: p.name, at: Date.now() } : { provider: p.provider, id: p.id, at: Date.now() };
        return { ...s, saved: { ...s.saved, places: has ? s.saved.places.filter((x) => x.id !== p.id) : [entry, ...s.saved.places].slice(0, 40) } };
      }),
      clearAssessment: () => setState((s) => ({ ...s, insight: null, profile: { ...EMPTY.profile, name: s.profile.name } })),
      reset: () => setState(EMPTY),
    };
  }, []);

  const value = useMemo(() => ({ ...state, ...actions, toasts, notify, dismiss }), [state, actions, toasts, notify, dismiss]);
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const today = () => new Intl.DateTimeFormat('en-CA').format(new Date());
export const niceDate = (at, opts = { day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('en-IN', opts).format(at);
