import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import { contactTopics } from '../data/siteContent';
import { Focus } from '../lib/motion';
import { useStore } from '../lib/store';

// Set VITE_CONTACT_EMAIL to open the visitor's mail app instead of GitHub.
const EMAIL = import.meta.env.VITE_CONTACT_EMAIL;
const ISSUES = 'https://github.com/shreeyasriram10/luxora-ai-beauty/issues/new';

export default function ContactPage() {
  const [params] = useSearchParams();
  const { notify } = useStore();
  const about = params.get('about')?.slice(0, 80) ?? '';
  const first = contactTopics.find((t) => t.value === params.get('topic'))?.value ?? 'question';
  const [topic, setTopic] = useState(first);
  const [message, setMessage] = useState(about ? `I am interested in ${about}. ` : '');
  const [tried, setTried] = useState(false);
  const short = message.trim().length < 10;
  const bad = tried && short;

  const submit = (e) => {
    e.preventDefault();
    setTried(true);
    if (short) { document.getElementById('message').focus(); return; }
    const label = contactTopics.find((t) => t.value === topic).label;
    const title = about && topic !== 'question' && topic !== 'problem' ? `${label}: ${about}` : label;
    if (EMAIL) window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Luxora: ${title}`)}&body=${encodeURIComponent(message)}`;
    else window.open(`${ISSUES}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(message)}`, '_blank', 'noopener');
    notify(EMAIL ? 'Your mail app should be open. Press send there.' : 'GitHub opened in a new tab. Press the submit button there to send it.');
  };

  return (
    <>
      <PageHeader title="Talk to us">Ask a question, report a problem, or say which formula or membership you would want.</PageHeader>
      <div className="mx-auto grid max-w-page items-start gap-10 px-3 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16">
        <Focus className="glass-thick p-6 sm:p-10">
          <form noValidate onSubmit={submit} className="grid gap-7">
            <label className="block"><span className="mb-2 block font-semibold">What is it about?</span>
              <select className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>{contactTopics.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
            </label>
            <div>
              <label htmlFor="message" className="mb-2 block font-semibold">Your message</label>
              <textarea id="message" rows={7} className="field resize-y" value={message} onChange={(e) => setMessage(e.target.value)} aria-invalid={bad} aria-describedby={bad ? 'message-error' : undefined} placeholder="Tell us about your skin or hair goals, or what went wrong" />
              {bad ? <p id="message-error" role="alert" className="mt-2 text-rose">Write a sentence or two so we know how to help.</p> : null}
            </div>
            <div><Button type="submit" size="lg" icon={ExternalLink}>{EMAIL ? 'Continue in my mail app' : 'Continue on GitHub'}</Button></div>
          </form>
        </Focus>
        <Focus as="aside" order={1} className="px-3 lg:px-0 lg:pt-6">
          <h2 className="text-heading">{EMAIL ? 'What happens next' : 'Messages are public'}</h2>
          <p className="mt-4 text-lg text-espresso-soft">{EMAIL ? 'Your mail app opens with this message filled in. Nothing is sent until you press send.' : 'Luxora is an open project, so messages become public issues on GitHub and you need a GitHub account to post one. Leave out photos, health details and anything you would not want others to read.'}</p>
          <h2 className="mt-10 text-heading">Worried about your skin?</h2>
          <p className="mt-4 text-lg text-espresso-soft">Please see a dermatologist. We cannot give medical advice here.</p>
        </Focus>
      </div>
    </>
  );
}
