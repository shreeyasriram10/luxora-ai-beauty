import PageHeader from '../components/PageHeader';
import { Focus } from '../lib/motion';

const A = ({ href, children }) => <a className="link" href={href} target="_blank" rel="noreferrer">{children}</a>;
const parts = [
  ['Photos', <>Photos are read by models running inside your browser. They are never uploaded. If you keep them with your readings, they are saved in this browser until you delete them in Profile.</>],
  ['Product labels', <>Label photos are read by a text reader running inside your browser. They are never uploaded and never saved. If you keep a product, only its name and ingredient text stay in this browser.</>],
  ['Your answers', <>Your beauty profile, routine, products and saved places are stored in this browser only. There is no account and no copy on our side. If you choose “Put this into words”, your answers are sent once to Google’s Gemini to write a summary, without your name, photos or location. On Gemini’s free tier Google may use that text to improve its products, so leave out anything private.</>],
  ['Location', <>We ask only when you press “Use my location”. Your position is rounded to about 100 metres, sent to our server to run one search, and passed to the map provider. We do not save it, log it or check it in the background. It is forgotten when you close the tab or press “Forget”.</>],
  ['Maps and places', <>Place information comes from <A href="https://www.openstreetmap.org/copyright">OpenStreetMap</A> or Google Maps, as shown beside the results. Map images load from the provider, which sees your IP address as any website does. When Google Maps is used, the <A href="https://maps.google.com/help/terms_maps/">Google Maps Terms</A> and <A href="https://policies.google.com/privacy">Google Privacy Policy</A> apply to you.</>],
  ['What Luxora is not', <>Luxora gives cosmetic guidance. It does not diagnose, treat or replace a doctor. Listings, ratings and reviews come from third parties. We do not verify them, and no business pays to appear.</>],
  ['Terms of use', <>Luxora is a free project offered as it is, without guarantees. Check addresses, hours, prices and qualifications yourself before you book or buy. Do not copy or resell place data from this site.</>],
];

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy and terms">In plain words: your photos and answers stay with you.</PageHeader>
      <div className="mx-auto max-w-page px-3 sm:px-8"><Focus className="glass p-6 sm:p-12"><dl>{parts.map(([t, body]) => <div key={t} className="grid gap-x-12 gap-y-2 border-t border-gold/25 py-7 first:border-t-0 first:pt-0 lg:grid-cols-[15rem_1fr]"><dt className="font-display text-heading font-light">{t}</dt><dd className="max-w-prose text-lg">{body}</dd></div>)}</dl></Focus></div>
    </>
  );
}
