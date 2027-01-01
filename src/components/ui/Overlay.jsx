import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ease } from '../../lib/motion';
import { useStore } from '../../lib/store';
import Button from './Button';

/** Modal dialog on the native element, so focus and Escape are handled for us. */
export function Dialog({ open, onClose, title, children, actions }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (open && el && !el.open) el.showModal();
  }, [open]);
  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.dialog
          ref={ref}
          aria-labelledby="dialog-title"
          onCancel={(e) => { e.preventDefault(); onClose(); }}
          onClick={(e) => { if (e.target === ref.current) onClose(); }}
          className="glass-thick m-auto w-[min(32rem,calc(100vw-2rem))] !bg-[rgba(255,250,242,0.88)] p-8 text-espresso backdrop:bg-espresso/40 backdrop:backdrop-blur-sm sm:p-10"
          initial={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.97, filter: 'blur(8px)' }}
          transition={{ duration: 0.35, ease }}
        >
          <h2 id="dialog-title" className="text-heading">{title}</h2>
          <div className="mt-3 text-espresso-soft">{children}</div>
          <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </motion.dialog>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

export function Toasts() {
  const { toasts, dismiss } = useStore();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-[60] flex flex-col items-center gap-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease }}
            className="glass-dark pointer-events-auto flex max-w-xl items-center gap-3 !rounded-[1.5rem] py-2 pl-6 pr-2"
          >
            <p className="py-2 leading-snug">{t.message}</p>
            {t.action ? (
              <button type="button" className="min-h-[2.75rem] shrink-0 rounded-full px-4 font-semibold text-[#f3d8a5] hover:bg-white/10" onClick={() => { t.action.run(); dismiss(t.id); }}>
                {t.action.label}
              </button>
            ) : null}
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/10">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function Empty({ title, children, to, action, icon: Icon }) {
  return (
    <div className="flex flex-col items-start gap-5 py-2">
      {Icon ? <span className="glass-key grid h-14 w-14 place-items-center text-gold"><Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden /></span> : null}
      <div>
        <h3 className="text-sub">{title}</h3>
        <p className="mt-2 max-w-md text-espresso-soft">{children}</p>
      </div>
      {to ? <Button to={to} look="glass">{action}</Button> : null}
    </div>
  );
}
