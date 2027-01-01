import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCopy, FileText, Plus, Printer } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import { Empty } from '../components/ui/Overlay';
import { SKIN_TYPES } from '../data/concerns';
import { buildSheet, sheetAsText } from '../lib/appointment';
import { Focus } from '../lib/motion';
import { labelOf } from '../lib/routine';
import { niceDate, useStore } from '../lib/store';

const long = { day: 'numeric', month: 'long', year: 'numeric' };

export default function AppointmentPage() {
  const { profile, readings, shelf, notify } = useStore();
  const skinReading = readings.find((r) => r.kind === 'skin');
  const sheet = useMemo(() => buildSheet(profile, { skin: skinReading }, shelf), [profile, skinReading, shelf]);
  const [name, setName] = useState(profile.name);
  const [medicines, setMedicines] = useState('');
  const [notes, setNotes] = useState('');
  const [off, setOff] = useState([]);
  const [mine, setMine] = useState([]);
  const [draft, setDraft] = useState('');
  const [photo, setPhoto] = useState(true);
  const all = [...sheet.questions, ...mine];
  const questions = all.filter((q) => !off.includes(q));
  const skin = `${labelOf(SKIN_TYPES, profile.skinType)}${profile.sensitive ? ', reacts easily' : ''}`;
  const date = niceDate(Date.now(), long);

  if (sheet.empty) {
    return (
      <>
        <PageHeader title="Appointment sheet">One page for your doctor: what is wrong, how long, what you use, and what to ask.</PageHeader>
        <div className="mx-auto max-w-page px-3 sm:px-8"><Focus className="glass-thick p-7 sm:p-12"><Empty icon={FileText} title="First, tell Luxora what is bothering you" to="/assessment" action="Answer a few questions">The sheet is written from your answers, so it needs at least one concern.</Empty></Focus></div>
      </>
    );
  }

  const copy = async () => {
    const text = sheetAsText(sheet, { name: name.trim(), skin, questions, notes: notes.trim(), medicines: medicines.trim(), date });
    try { await navigator.clipboard.writeText(text); notify('Copied. Paste it into a message to the clinic.'); } catch { notify('Your browser blocked copying. Select the sheet and copy it by hand.'); }
  };
  const add = (e) => { e.preventDefault(); const q = draft.trim(); if (q && !all.includes(q)) setMine((m) => [...m, q]); setDraft(''); };

  return (
    <>
      <div className="print:hidden"><PageHeader title="Appointment sheet" aside={<div className="flex flex-wrap gap-3 lg:mb-2"><Button icon={Printer} onClick={() => window.print()}>Print or save as PDF</Button><Button look="glass" icon={ClipboardCopy} onClick={copy}>Copy as text</Button></div>}>Appointments are short. Hand this over and nothing gets forgotten.</PageHeader></div>

      <div className="mx-auto grid max-w-page items-start gap-6 px-3 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 print:block print:max-w-none print:p-0">
        <section aria-label="Edit the sheet" className="glass grid gap-7 p-5 sm:p-8 print:hidden">
          <label className="block"><span className="mb-2 block font-semibold">Name on the sheet</span><input className="field" value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} placeholder="Optional" /></label>
          <label className="block"><span className="mb-2 block font-semibold">Medicines and health conditions</span><textarea rows={3} maxLength={400} className="field" value={medicines} onChange={(e) => setMedicines(e.target.value)} placeholder="Tablets, supplements, pregnancy, anything ongoing" /><span className="mt-2 block text-base text-espresso-soft">Left blank, the sheet has a line to fill in by hand.</span></label>
          <fieldset><legend className="font-semibold">Questions to ask</legend>
            <ul className="mt-2">{all.map((q) => <li key={q}><label className="flex cursor-pointer gap-3 border-t border-gold/25 py-3 leading-snug"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#7f5e28]" checked={!off.includes(q)} onChange={() => setOff((o) => (o.includes(q) ? o.filter((x) => x !== q) : [...o, q]))} />{q}</label></li>)}</ul>
          </fieldset>
          <form onSubmit={add} className="-mt-3 flex gap-2"><label className="sr-only" htmlFor="own">Your own question</label><input id="own" className="field" value={draft} maxLength={140} onChange={(e) => setDraft(e.target.value)} placeholder="Your own question" /><button type="submit" aria-label="Add question" className="glass-key grid h-[3.4rem] w-[3.4rem] shrink-0 place-items-center"><Plus className="h-5 w-5" aria-hidden /></button></form>
          <label className="block"><span className="mb-2 block font-semibold">Anything else</span><textarea rows={3} maxLength={400} className="field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="When it started, what makes it better or worse" /></label>
          {sheet.photo ? <label className="flex cursor-pointer gap-3"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#7f5e28]" checked={photo} onChange={(e) => setPhoto(e.target.checked)} />Mention my photo reading</label> : null}
          <p className="text-base text-espresso-soft">Name, medicines and notes typed here are not saved. Print or copy before you leave this page. <Link className="link font-semibold" to="/assessment">Change my concerns</Link> or <Link className="link font-semibold" to="/check">add products by label</Link>.</p>
        </section>

        <article aria-label="Your appointment sheet" className="sheet">
          <header className="flex items-baseline justify-between gap-4 border-b-2 border-[#2a1a12] pb-3"><h2 className="font-display text-[2rem] font-light leading-none">{name.trim() || 'My appointment notes'}</h2><p className="shrink-0">{date}</p></header>
          {sheet.warnings.length ? <Part title="Please look at this first"><ul className="list-disc pl-5 font-semibold">{sheet.warnings.map((w) => <li key={w}>{w}</li>)}</ul></Part> : null}
          {sheet.reasons.length ? <Part title="Why I am here"><dl>{sheet.reasons.map((r) => <div key={r.id} className="flex justify-between gap-6 py-0.5"><dt className="font-semibold">{r.label}</dt><dd>{r.lasted}</dd></div>)}</dl></Part> : null}
          <Part title="My skin"><p>{skin}{photo && sheet.photo ? `. A photo in the Luxora app on ${niceDate(sheet.photo.at)} ${sheet.photo.seen.length ? `picked up ${sheet.photo.seen.join(', ')}` : 'showed nothing marked'}. This is not a medical measurement.` : ''}</p></Part>
          <Part title="What I use now">{sheet.using.length || sheet.typed ? <ul className="list-disc pl-5">{sheet.using.map((u) => <li key={u.id}>{u.name}{u.key.length ? ` (${u.key.join(', ')})` : ''}</li>)}{sheet.typed ? <li>{sheet.typed}</li> : null}</ul> : <Blank />}</Part>
          <div className="grid gap-x-8 sm:grid-cols-2 print:grid-cols-2">
            <Part title="Medicines and conditions">{medicines.trim() ? <p className="whitespace-pre-wrap">{medicines.trim()}</p> : <Blank />}</Part>
            <Part title="Allergies, and what I avoid">{sheet.avoids.length ? <p>{sheet.avoids.join(', ')}</p> : <Blank />}</Part>
          </div>
          {questions.length ? <Part title="My questions"><ul>{questions.map((q) => <li key={q} className="flex gap-3 py-0.5"><span aria-hidden className="mt-[0.3em] h-[0.85em] w-[0.85em] shrink-0 border border-[#2a1a12]" />{q}</li>)}</ul></Part> : null}
          {notes.trim() ? <Part title="Also"><p className="whitespace-pre-wrap">{notes.trim()}</p></Part> : null}
          <Part title="What the doctor said"><Blank lines={3} /></Part>
          <footer className="mt-4 text-[0.82em] text-[#5c4636]">Written by the patient with Luxora. It is not a diagnosis.</footer>
        </article>
      </div>
    </>
  );
}

const Part = ({ title, children }) => <section className="mt-4 break-inside-avoid"><h3 className="mb-1 font-sans text-[1.02em] font-bold">{title}</h3>{children}</section>;
const Blank = ({ lines = 1 }) => <div aria-label="Space to write">{Array.from({ length: lines }, (_, i) => <div key={i} className="h-7 border-b border-[#b9a68f]" />)}</div>;
