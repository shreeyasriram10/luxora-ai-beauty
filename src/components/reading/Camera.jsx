import { useEffect, useRef, useState } from 'react';
import { Camera as CameraIcon, X } from 'lucide-react';
import { toCanvas } from '../../lib/image';
import Button from '../ui/Button';

const reasons = {
  NotAllowedError: 'Camera access is off for this site. Allow it in your browser’s address bar, or choose a photo instead.',
  NotFoundError: 'No camera was found on this device. Choose a photo instead.',
  NotReadableError: 'Another app is using your camera. Close it and try again.',
};

export default function Camera({ facing, onCapture, onClose }) {
  const video = useRef(null);
  const [state, setState] = useState('starting');
  const [error, setError] = useState('');

  useEffect(() => {
    let stream;
    let live = true;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotFoundError');
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } } });
        if (!live) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.current.srcObject = stream;
        await video.current.play();
        setState('live');
      } catch (e) {
        if (live) setError(reasons[e.name] ?? 'The camera did not start. Choose a photo instead.');
      }
    })();
    return () => { live = false; stream?.getTracks().forEach((t) => t.stop()); };
  }, [facing]);

  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-espresso text-ivory sm:aspect-[4/3]">
      <video ref={video} playsInline muted className={`h-full w-full object-cover ${facing === 'user' ? '-scale-x-100' : ''}`} />
      {error ? <p role="alert" className="absolute inset-0 grid place-items-center bg-espresso p-8 text-center text-lg">{error}</p> : null}
      {state === 'live' && facing === 'user' ? (
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <ellipse cx="50" cy="46" rx="25" ry="34" fill="none" stroke="#fbe7c2" strokeWidth=".5" strokeDasharray="2 1.6" />
        </svg>
      ) : null}
      <button type="button" onClick={onClose} aria-label="Close camera" className="glass-key absolute right-4 top-4 grid h-12 w-12 place-items-center text-espresso"><X className="h-5 w-5" aria-hidden /></button>
      <div className="absolute inset-x-0 bottom-5 flex justify-center">
        {state === 'live' ? <Button look="glass" size="lg" icon={CameraIcon} onClick={() => onCapture(toCanvas(video.current))}>Take photo</Button> : null}
      </div>
    </div>
  );
}
