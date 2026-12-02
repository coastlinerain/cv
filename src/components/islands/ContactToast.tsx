import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Public contract for the contact-submit toast. `status` selects the accent
 * (green success / red error), `message` is the line shown to the user, and
 * `onDismiss` closes the toast (called by the close button and on auto-dismiss).
 */
export interface Props {
  status: 'success' | 'error';
  message: string;
  onDismiss: () => void;
}

/** Payload the contact form's submit handler dispatches on `contact:result`. */
interface ContactResultDetail {
  status: Props['status'];
  message: Props['message'];
}

/** Window event the inline form script fires after a submit attempt. */
const RESULT_EVENT = 'contact:result';

/** How long the toast stays visible before it dismisses itself (ms). */
const AUTO_DISMISS_MS = 6000;

/**
 * Non-critical toast island (`client:idle`). It has no required props: the
 * static contact form is a plain HTML form, so the island self-manages its
 * visibility by listening for the `contact:result` window event that the
 * form's inline submit handler dispatches. `Props` above is the shape of the
 * toast state — the component folds the event payload plus an internal
 * dismiss callback into it.
 */
export default function ContactToast() {
  const reduce = Boolean(useReducedMotion());
  const [toast, setToast] = useState<Props | null>(null);

  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    const onResult = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      const detail = event.detail as ContactResultDetail | null;
      if (!detail) return;
      setToast({
        status: detail.status,
        message: detail.message,
        onDismiss: dismiss,
      });
    };

    window.addEventListener(RESULT_EVENT, onResult);
    return () => window.removeEventListener(RESULT_EVENT, onResult);
  }, [dismiss]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(id);
  }, [toast, dismiss]);

  const isSuccess = toast?.status === 'success';

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={reduce ? false : { opacity: 0, y: 16, scale: 0.97 }}
          animate={reduce ? false : { opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? undefined : { opacity: 0, y: 8, scale: 0.97 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className={cn(
            'fixed bottom-6 right-6 z-50 flex max-w-sm items-start gap-3 rounded-md border bg-elevated px-4 py-3 font-mono text-sm shadow-lg',
            isSuccess ? 'border-accent/40' : 'border-error/40',
          )}
        >
          <span
            aria-hidden="true"
            className={isSuccess ? 'text-accent' : 'text-error'}
          >
            {isSuccess ? '✓' : '✕'}
          </span>
          <span className="flex-1 text-foreground">{toast.message}</span>
          <button
            type="button"
            onClick={toast.onDismiss}
            aria-label="Dismiss notification"
            className="rounded-sm text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
