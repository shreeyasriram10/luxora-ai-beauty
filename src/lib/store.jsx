import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const KEY = 'luxora:v1';
export const MAX_READINGS = 24;

const EMPTY = {
  profile: { name: '', skinType: 'balanced', hairGoal: 'shine', climate: 'humid', sensitive: false },
  readings: [],
  routine: null,
  ticks: {},
  saved: { products: [], ingredients: [] },
  settings: { keepPhotos: true, reduceMotion: false },
};

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw || typeof raw !== 'object') return EMPTY;
    return {
      ...EMPTY,
      ...raw,
      readings: Array.isArray(raw.readings) ? raw.readings : [],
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

  useEffect(() => {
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
      reset: () => setState(EMPTY),
    };
  }, []);

  const value = useMemo(() => ({ ...state, ...actions, toasts, notify, dismiss }), [state, actions, toasts, notify, dismiss]);
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const today = () => new Intl.DateTimeFormat('en-CA').format(new Date());
export const niceDate = (at, opts = { day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('en-IN', opts).format(at);
