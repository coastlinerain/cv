import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Contract for the contact-submit toast. `status` selects the accent (green
 * success / red error), `message` is the line shown to the user, and
 * `onDismiss` closes the toast (called by the close button and on auto-dismiss).
 *
 * These are the real props of the presentational `ContactToast` below — passing
 * `{ status, message, onDismiss }` renders the toast.
 */
export interface Props {
  status: 'success' | 'error';
  message: string;
  onDismiss: () => void;
}

/** Window event the inline form script fires after a submit attempt. */
const RESULT_EVENT = 'contact:result';

/** How long the toast stays visible before it dismisses itself (ms). */
const AUTO_DISMISS_MS = 6000;

/**
 * Type guard for the `contact:result` payload. The event arrives from a plain
 * inline `<script>`, so its detail is untrusted; narrow `unknown` to the toast
 * content shape before reading it.
 */
function isContactResult(value: unknown): value is Omit<Props, 'onDismiss'> {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.status === 'success' || candidate.status === 'error') &&
    typeof candidate.message === 'string'
  );
}

/**
 * Presentational toast. Renders a Framer Motion toast for the given status and
 * message, animating in/out (unless reduced motion is preferred). The caller
 * owns visibility and dismiss — this component just paints it.
 */
export function ContactToast({ status, message, onDismiss }: Props) {
  const reduce = Boolean(useReducedMotion());
  const isSuccess = status === 'success';

  return (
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
      <span className="flex-1 text-foreground">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded-sm text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        ✕
      </button>
    </motion.div>
  );
}

/**
 * Self-managing toast island (`client:idle`). The static contact form can't
 * pass runtime props to an island, so this wrapper listens for the
 * `contact:result` event the form's inline submit handler dispatches, validates
 * its payload, and hands it to the presentational `ContactToast` above.
 */
export default function ContactToastManager() {
  const [toast, setToast] = useState<Omit<Props, 'onDismiss'> | null>(null);

  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    const onResult = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      const detail: unknown = event.detail;
      if (!isContactResult(detail)) return;
      setToast({ status: detail.status, message: detail.message });
    };

    window.addEventListener(RESULT_EVENT, onResult);
    return () => window.removeEventListener(RESULT_EVENT, onResult);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(id);
  }, [toast, dismiss]);

  return (
    <AnimatePresence>
      {toast && (
        <ContactToast
          status={toast.status}
          message={toast.message}
          onDismiss={dismiss}
        />
      )}
    </AnimatePresence>
  );
}
