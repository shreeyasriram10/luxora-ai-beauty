import { useEffect, useRef, useState } from 'react';

const KEY = import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY;
let loading;
function load() {
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  loading ??= new Promise((resolve, reject) => {
    window.__luxoraMap = resolve;
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&loading=async&callback=__luxoraMap`;
    s.async = true;
    s.onerror = () => { loading = undefined; reject(new Error('map')); };
    document.head.append(s);
  });
  return loading;
}

const pin = (n) => { const el = document.createElement('span'); el.className = 'map-pin'; el.innerHTML = `<b>${n}</b>`; return el; };

/** Google results may only be drawn on a Google map, so this pairs with that source. */
export default function GoogleMap({ places, area, radius, activeId, onSelect, single }) {
  const host = useRef(null);
  const [kit, setKit] = useState(null);
  const [failed, setFailed] = useState(false);
  const marks = useRef({});
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    let live = true;
    window.gm_authFailure = () => live && setFailed(true);
    (async () => {
      try {
        await load();
        const [{ Map: GMap, Circle }, { AdvancedMarkerElement }] = await Promise.all([google.maps.importLibrary('maps'), google.maps.importLibrary('marker')]);
        if (!live) return;
        setKit({ map: new GMap(host.current, { center: area, zoom: 13, mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID', streetViewControl: false, mapTypeControl: false, fullscreenControl: false, gestureHandling: 'cooperative' }), Circle, Marker: AdvancedMarkerElement });
      } catch { if (live) setFailed(true); }
    })();
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!kit) return undefined;
    const centre = { lat: area.lat, lng: area.lng };
    const ring = new kit.Circle({ map: single ? null : kit.map, center: centre, radius: radius * 1000, strokeColor: '#7f5e28', strokeWeight: 1, strokeOpacity: 0.7, fillColor: '#e2b978', fillOpacity: 0.08, clickable: false });
    const dot = document.createElement('span');
    dot.className = 'map-here';
    const here = new kit.Marker({ map: single ? null : kit.map, position: centre, content: dot });
    const bounds = new google.maps.LatLngBounds(centre, centre);
    marks.current = {};
    const made = places.map((p, i) => {
      const el = pin(i + 1);
      const mark = new kit.Marker({ map: kit.map, position: { lat: p.lat, lng: p.lng }, content: el, title: p.name, gmpClickable: true });
      mark.addListener('click', () => select.current(p.id));
      marks.current[p.id] = { mark, el };
      if (i < 20) bounds.extend({ lat: p.lat, lng: p.lng });
      return mark;
    });
    if (single) { kit.map.setCenter(centre); kit.map.setZoom(16); } else kit.map.fitBounds(places.length ? bounds : ring.getBounds(), 48);
    return () => { ring.setMap(null); here.map = null; made.forEach((m) => { m.map = null; }); };
  }, [kit, places, area.lat, area.lng, radius, single]);

  useEffect(() => {
    const on = marks.current[activeId];
    if (!on) return undefined;
    on.el.classList.add('is-on');
    on.mark.zIndex = 1000;
    return () => { on.el.classList.remove('is-on'); on.mark.zIndex = null; };
  }, [activeId, places, kit]);

  if (failed) return <p className="grid h-full place-items-center p-8 text-center text-espresso-soft">The map could not load. The list still works, and every place has a Directions link.</p>;
  return <div ref={host} className="h-full w-full" />;
}
