import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Where to search. Held in memory only: never saved, never read in the
// background, and gone when the tab closes.
const Area = createContext(null);
export const useArea = () => useContext(Area);

const WHY = {
  1: 'denied', // the visitor or browser said no
  2: 'unavailable',
  3: 'timeout',
};

export function AreaProvider({ children }) {
  const [area, setArea] = useState(null); // { lat, lng, label, exact }
  const [status, setStatus] = useState('idle'); // idle | asking | denied | unavailable | timeout | unsupported
  const [search, setSearch] = useState(null); // last results, so Back is instant

  const locate = useCallback(() => {
    if (!navigator.geolocation || !window.isSecureContext) { setStatus('unsupported'); return; }
    setStatus('asking');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setArea({ lat: coords.latitude, lng: coords.longitude, label: 'Your current location', exact: true }); setStatus('idle'); },
      (e) => setStatus(WHY[e.code] ?? 'unavailable'),
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 60_000 },
    );
  }, []);
  const choose = useCallback((a) => { setArea({ ...a, exact: false }); setStatus('idle'); }, []);
  const forget = useCallback(() => { setArea(null); setSearch(null); setStatus('idle'); }, []);

  const value = useMemo(() => ({ area, status, locate, choose, forget, search, setSearch }), [area, status, locate, choose, forget, search]);
  return <Area.Provider value={value}>{children}</Area.Provider>;
}
