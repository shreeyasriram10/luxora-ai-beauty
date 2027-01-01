import { Component, lazy, Suspense } from 'react';

const LeafletMap = lazy(() => import('./LeafletMap'));
const GoogleMap = lazy(() => import('./GoogleMap'));

export const canMap = (provider) => provider === 'osm' || Boolean(import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY);

class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="grid h-full place-items-center p-8 text-center text-espresso-soft">The map could not load. The list still works.</p> : this.props.children; }
}

export default function PlaceMap({ provider, className = '', ...rest }) {
  const Map = provider === 'google' ? GoogleMap : LeafletMap;
  return (
    <div role="region" aria-label="Map of results" className={`map-frame relative isolate overflow-hidden rounded-[2rem] bg-nude shadow-[inset_0_0_0_1px_rgba(255,255,255,0.8),0_40px_70px_-45px_rgba(84,50,24,0.6)] ${className}`}>
      <Guard><Suspense fallback={<div className="shimmer h-full w-full" />}><Map {...rest} /></Suspense></Guard>
    </div>
  );
}
