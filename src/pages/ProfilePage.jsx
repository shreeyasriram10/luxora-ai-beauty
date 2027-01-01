import { useState } from 'react';
import { Download, Eraser, ImageOff, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import { Dialog } from '../components/ui/Overlay';
import { Segmented, Switch } from '../components/ui/Segmented';
import { Focus } from '../lib/motion';
import { CLIMATES, HAIR_GOALS, SKIN_TYPES } from '../lib/routine';
import { useArea } from '../lib/area';
import { today, useStore } from '../lib/store';

export default function ProfilePage() {
  const store = useStore();
  const { profile, settings, readings, setProfile, setSettings, dropPhotos, clearAssessment, reset, notify } = store;
  const { forget } = useArea();
  const [ask, setAsk] = useState(null);
  const photos = readings.filter((r) => r.photo).length;

  const download = () => {
    const { profile: p, readings: r, routine, ticks, saved, settings: s, insight } = store;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ profile: p, insight, readings: r, routine, ticks, saved, settings: s }, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `luxora-journal-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Journal downloaded.');
  };
  const plain = (list) => list.map(({ value, label }) => ({ value, label }));

  return (
    <>
      <PageHeader title="Profile and settings">There is no account. These choices live in this browser and save as you make them.</PageHeader>
      <div className="mx-auto grid max-w-page items-start gap-5 px-3 sm:px-8 lg:grid-cols-2">
        <Focus as="section" className="glass-thick flex flex-col gap-7 p-6 sm:p-9">
          <h2 className="text-heading">About you</h2>
          <label className="block"><span className="mb-2 block font-semibold">First name</span><input className="field" value={profile.name} maxLength={40} autoComplete="given-name" placeholder="Used only to greet you" onChange={(e) => setProfile({ name: e.target.value })} /></label>
          <Segmented stack label="Skin" options={plain(SKIN_TYPES)} value={profile.skinType} onChange={(skinType) => setProfile({ skinType })} />
          <Segmented label="Hair goal" options={plain(HAIR_GOALS)} value={profile.hairGoal} onChange={(hairGoal) => setProfile({ hairGoal })} />
          <Segmented label="Climate" options={plain(CLIMATES)} value={profile.climate} onChange={(climate) => setProfile({ climate })} />
          <div className="-my-4"><Switch label="My skin reacts easily" hint="Leaves out acids and adds recovery nights." checked={profile.sensitive} onChange={(sensitive) => setProfile({ sensitive })} /></div>
          <div className="flex flex-wrap gap-3"><Button to="/assessment" look="glass">Update my concerns</Button><Button to="/routine" look="quiet">See my routine</Button></div>
        </Focus>

        <div className="grid gap-5">
          <Focus as="section" order={1} className="glass p-6 sm:p-9">
            <h2 className="text-heading">Settings</h2>
            <div className="mt-3 divide-y divide-gold/25">
              <Switch label="Keep photos with my readings" hint="Needed for maps and comparisons. When off, only the measurements of new readings are saved." checked={settings.keepPhotos} onChange={(keepPhotos) => setSettings({ keepPhotos })} />
              <Switch label="Reduce motion" hint="Stills the lens, drifting light and transitions. Your system setting is followed too." checked={settings.reduceMotion} onChange={(reduceMotion) => setSettings({ reduceMotion })} />
            </div>
          </Focus>
          <Focus as="section" order={2} id="data" className="glass p-6 sm:p-9">
            <h2 className="text-heading">Your data</h2>
            <p className="mt-3 text-espresso-soft">{readings.length ? `${readings.length} ${readings.length === 1 ? 'reading' : 'readings'} and ${photos} ${photos === 1 ? 'photo' : 'photos'} are stored in this browser.` : 'Nothing is stored yet.'} Clearing your browser data removes them too, so download a copy if they matter to you.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button look="glass" icon={Download} onClick={download}>Download my journal</Button>
              <Button look="glass" icon={ImageOff} disabled={!photos} onClick={() => setAsk('photos')}>Delete photos only</Button>
              <Button look="glass" icon={Eraser} disabled={!profile.assessedAt && !profile.concerns.length} onClick={() => setAsk('answers')}>Delete my answers</Button>
              <Button look="quiet" icon={Trash2} className="!text-rose" onClick={() => setAsk('all')}>Delete everything</Button>
            </div>
          </Focus>
        </div>
      </div>

      <Dialog open={ask === 'photos'} onClose={() => setAsk(null)} title={`Delete ${photos} ${photos === 1 ? 'photo' : 'photos'}?`} actions={<><Button onClick={() => { dropPhotos(); setAsk(null); notify('Photos deleted. Measurements kept.'); }}>Delete photos</Button><Button look="glass" onClick={() => setAsk(null)}>Keep them</Button></>}>
        Measurements and trends stay. Maps and comparisons will no longer be available. This cannot be undone.
      </Dialog>
      <Dialog open={ask === 'answers'} onClose={() => setAsk(null)} title="Delete your answers?" actions={<><Button onClick={() => { clearAssessment(); setAsk(null); notify('Your answers were deleted.'); }}>Delete answers</Button><Button look="glass" onClick={() => setAsk(null)}>Keep them</Button></>}>
        Your concerns, warnings, preferences, products and allergies will be removed. Readings and saved places stay. This cannot be undone.
      </Dialog>
      <Dialog open={ask === 'all'} onClose={() => setAsk(null)} title="Delete everything?" actions={<><Button onClick={() => { reset(); forget(); setAsk(null); notify('Everything deleted.'); }}>Delete everything</Button><Button look="glass" onClick={() => setAsk(null)}>Keep my journal</Button></>}>
        Your profile, readings, photos, routine and saved items will be removed from this browser. This cannot be undone.
      </Dialog>
    </>
  );
}
