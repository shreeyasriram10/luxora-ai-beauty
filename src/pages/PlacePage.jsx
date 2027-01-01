import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CircleHelp, Clock, ExternalLink, Globe, MapPin, Navigation, Phone, RefreshCw, Star } from 'lucide-react';
import PlaceMap, { canMap } from '../components/discover/PlaceMap';
import { OpenState, Rating, SavePlace, SourceCredit } from '../components/discover/PlaceParts';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import { useArea } from '../lib/area';
import { Focus } from '../lib/motion';
import { directions, distanceKm, looksMedical, niceKm, post } from '../lib/places';

export default function PlacePage() {
  const { provider, id } = useParams();
  const navigate = useNavigate();
  const { area } = useArea();
  const [place, setPlace] = useState(null);
  const [error, setError] = useState(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setPlace(null); setError(null);
    post('/api/places/details', { provider, id }, ctl.signal)
      .then((r) => { setPlace(r.place); document.title = `${r.place.name} | Luxora`; })
      .catch((e) => { if (e.name !== 'AbortError') setError(e); });
    return () => ctl.abort();
  }, [provider, id, tries]);

  const back = <Button look="quiet" size="sm" icon={ArrowLeft} className="-ml-4" onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/discover'))}>Back to results</Button>;

  if (error) {
    return (
      <div role="alert" className="mx-auto flex min-h-[70svh] max-w-page flex-col items-start justify-center gap-5 px-5 pt-36 sm:px-8">
        <h1 className="text-title">{error.code === 'not_found' ? 'This place is no longer listed' : 'This place did not load'}</h1>
        <p className="max-w-md text-lg text-espresso-soft">{error.message}</p>
        <div className="flex flex-wrap gap-3">{error.code === 'not_found' ? null : <Button icon={RefreshCw} onClick={() => setTries((n) => n + 1)}>Try again</Button>}<Button to="/discover" look="glass">Back to Discover</Button></div>
      </div>
    );
  }
  if (!place) {
    return (
      <div role="status" className="mx-auto max-w-page px-5 pt-40 sm:px-8"><span className="sr-only">Loading this place</span><div className="shimmer h-16 w-2/3 max-w-xl rounded-3xl" /><div className="shimmer mt-4 h-6 w-64 rounded-full" /><div className="mt-12 grid gap-5 lg:grid-cols-2"><div className="shimmer h-80 rounded-[2rem]" /><div className="shimmer h-80 rounded-[2rem]" /></div></div>
    );
  }

  const medical = looksMedical(place);
  const facts = [
    [MapPin, 'Address', place.address || 'Not listed'],
    [Phone, 'Phone', place.phone ? <a className="link" href={`tel:${place.phone.replace(/[^\d+]/g, '')}`}>{place.phone}</a> : 'Not listed'],
    [Globe, 'Website and booking', place.website ? <a className="link break-all" href={place.website} target="_blank" rel="noreferrer nofollow">{place.website.replace(/^https?:\/\/(www\.)?/, '').split(/[/?]/)[0]}</a> : 'Not listed'],
    [Clock, 'Hours', place.hours.length ? <ul>{place.hours.map((h) => <li key={h}>{h}</li>)}</ul> : 'Not listed'],
  ];

  return (
    <>
      <PageHeader title={place.name} aside={<div className="flex items-center gap-3"><Button href={directions(place)} target="_blank" rel="noreferrer" icon={Navigation}>Get directions</Button><SavePlace place={place} /></div>}>
        <span className="flex flex-wrap gap-x-5 gap-y-1">{place.listedAs ? <span>{place.listedAs}</span> : null}<Rating place={place} /><OpenState place={place} />{area ? <strong className="font-semibold text-espresso">{niceKm(distanceKm(area, place))} away</strong> : null}</span>
      </PageHeader>

      <div className="mx-auto max-w-page px-3 sm:px-8">
        <div className="-mt-6 mb-5 flex flex-wrap items-center justify-between gap-3 px-2 sm:px-0">{back}<SourceCredit provider={place.provider} /></div>

        {place.photos.length ? (
          <ul className="no-bar mb-5 flex snap-x gap-4 overflow-x-auto pb-2">
            {place.photos.map((ph) => (
              <li key={ph.src} className="w-[82%] shrink-0 snap-start sm:w-[26rem]">
                <img src={ph.src} alt={`${place.name}, photo by ${ph.authors.map((a) => a.name).join(', ') || 'a Google Maps user'}`} loading="lazy" className="aspect-[4/3] w-full rounded-[1.75rem] bg-nude object-cover" />
                <p className="mt-2 px-2 text-sm text-espresso-soft">Photo: {ph.authors.length ? ph.authors.map((a) => <a key={a.name} className="link" href={a.url} target="_blank" rel="noreferrer">{a.name}</a>) : 'Google Maps user'}</p>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <Focus as="section" className="glass-thick p-6 sm:p-10">
            <h2 className="text-heading">Contact and visiting</h2>
            <dl className="mt-5">
              {facts.map(([Icon, k, v]) => <div key={k} className="grid grid-cols-[1.75rem_1fr] border-t border-gold/25 py-4 sm:grid-cols-[1.75rem_9.5rem_1fr]"><Icon className="mt-0.5 h-5 w-5 text-gold" strokeWidth={1.5} aria-hidden /><dt className="text-espresso-soft">{k}</dt><dd className="col-start-2 min-w-0 font-medium sm:col-start-3">{v}</dd></div>)}
            </dl>
            {place.mapsUrl ? <Button href={place.mapsUrl} target="_blank" rel="noreferrer" look="quiet" size="sm" icon={ExternalLink} className="-ml-4 mt-2">{place.provider === 'google' ? 'Open on Google Maps' : 'View or correct on OpenStreetMap'}</Button> : null}
          </Focus>

          <div className="grid gap-5">
            <Focus as="section" order={1} className="glass p-6 sm:p-8">
              <h2 className="flex items-center gap-3 text-heading"><CircleHelp className="h-6 w-6 text-gold" strokeWidth={1.4} aria-hidden />What we could not verify</h2>
              <dl className="mt-4">
                {medical ? <div className="border-t border-gold/25 py-3.5"><dt className="font-semibold">Medical qualifications</dt><dd className="mt-1 text-espresso-soft">Not verified. A map listing does not prove that someone is a qualified dermatologist. Ask for the doctor’s registration number and check it on the <a className="link" href="https://www.nmc.org.in/information-desk/indian-medical-register/" target="_blank" rel="noreferrer">Indian Medical Register</a>.</dd></div>
                  : <div className="border-t border-gold/25 py-3.5"><dt className="font-semibold">Not a medical practice, as far as the listing says</dt><dd className="mt-1 text-espresso-soft">For persistent acne, pigmentation, rashes or hair loss, see a doctor first.</dd></div>}
                <div className="border-t border-gold/25 py-3.5"><dt className="font-semibold">Services and prices</dt><dd className="mt-1 text-espresso-soft">Not confirmed. {place.listedAs ? `The listing only says “${place.listedAs}”.` : 'The listing does not describe them.'} Call before you travel.</dd></div>
              </dl>
              {medical ? <p className="border-t border-gold/25 pt-4"><Link to="/appointment" className="link font-semibold">Prepare a sheet for this visit</Link></p> : null}
            </Focus>
            {canMap(place.provider) && Number.isFinite(place.lat) ? <PlaceMap provider={place.provider} places={[place]} area={place} radius={0.3} single activeId={place.id} onSelect={() => {}} className="h-72" /> : null}
          </div>
        </div>

        {place.provider === 'google' ? (
          <section className="px-2 pt-16 sm:px-0">
            <h2 className="text-title">Reviews</h2>
            <p className="mt-2 max-w-prose text-espresso-soft">Up to five reviews, in the order Google considers most relevant. Google does not verify reviews. Luxora does not edit or filter them.</p>
            {place.reviews.length ? (
              <ul className="mt-7 grid gap-5 md:grid-cols-2">
                {place.reviews.map((r) => (
                  <li key={r.author + r.when} className="glass p-6">
                    <div className="flex items-center gap-3">
                      {r.avatar ? <img src={r.avatar} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-11 w-11 rounded-full" /> : null}
                      <div><a className="link font-semibold" href={r.url || place.mapsUrl} target="_blank" rel="noreferrer">{r.author}</a><p className="flex items-center gap-1 text-base text-espresso-soft"><Star className="h-4 w-4 fill-champagne text-gold" aria-hidden /><span className="sr-only">Rated</span>{r.rating} of 5, {r.when}</p></div>
                    </div>
                    <p className="mt-4 max-h-60 overflow-y-auto whitespace-pre-line">{r.text || 'Rating only, no written review.'}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-5 text-lg">No written reviews yet.</p>}
          </section>
        ) : null}
      </div>
    </>
  );
}
