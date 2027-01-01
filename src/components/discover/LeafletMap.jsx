import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const pin = (n, on) => L.divIcon({ className: '', html: `<span class="map-pin${on ? ' is-on' : ''}"><b>${n}</b></span>`, iconSize: [38, 46], iconAnchor: [19, 44] });

/** OpenStreetMap places on an OpenStreetMap map. */
export default function LeafletMap({ places, area, radius, activeId, onSelect, single }) {
  const host = useRef(null);
  const map = useRef(null);
  const marks = useRef({});
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    const m = L.map(host.current, { scrollWheelZoom: false, zoomControl: false, attributionControl: true });
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'map-tiles', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
    m.on('focus', () => m.scrollWheelZoom.enable());
    m.on('blur', () => m.scrollWheelZoom.disable());
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(host.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (single) { m.setView([area.lat, area.lng], 16, { animate: false }); return undefined; }
    const ring = L.circle([area.lat, area.lng], { radius: radius * 1000, color: '#7f5e28', weight: 1.5, dashArray: '3 7', fillColor: '#e2b978', fillOpacity: 0.09, interactive: false }).addTo(m);
    const here = L.marker([area.lat, area.lng], { icon: L.divIcon({ className: '', html: '<span class="map-here"></span>', iconSize: [22, 22] }), interactive: false, keyboard: false }).addTo(m);
    const shown = places.length ? L.latLngBounds([[area.lat, area.lng], ...places.slice(0, 20).map((p) => [p.lat, p.lng])]).pad(0.15) : ring.getBounds();
    m.fitBounds(shown, { maxZoom: 16, animate: false });
    return () => { ring.remove(); here.remove(); };
  }, [area.lat, area.lng, radius, places, single]);

  useEffect(() => {
    const layer = L.layerGroup().addTo(map.current);
    marks.current = {};
    places.forEach((p, i) => {
      const mark = L.marker([p.lat, p.lng], { icon: pin(i + 1, false), title: p.name, alt: p.name, riseOnHover: true }).on('click', () => select.current(p.id)).addTo(layer);
      marks.current[p.id] = { mark, n: i + 1 };
    });
    return () => layer.remove();
  }, [places]);

  useEffect(() => {
    const on = marks.current[activeId];
    if (!on) return undefined;
    on.mark.setIcon(pin(on.n, true)).setZIndexOffset(1000);
    return () => { on.mark.setIcon(pin(on.n, false)).setZIndexOffset(0); };
  }, [activeId, places]);

  return <div ref={host} className="h-full w-full" />;
}
