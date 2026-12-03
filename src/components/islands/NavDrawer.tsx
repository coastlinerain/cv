import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Résumé', href: '#resume' },
  { label: 'Projects', href: '#projects' },
  { label: 'Terminal', href: '/tty' },
] as const;

/**
 * Slide-in drawer navigation island. A fixed hamburger button (top-right)
 * toggles a Framer Motion drawer that slides in from the right with three
 * links: Résumé (`#resume`), Projects (`#projects`), and Terminal (`/tty`).
 *
 * Accessibility: the button exposes `aria-expanded`, the drawer is
 * `aria-hidden` and `inert` while closed (so its off-screen links can't be
 * tabbed into), `Esc` closes it, and focus returns to the hamburger on close.
 * `useReducedMotion()` collapses the slide to an instant jump.
 */
export default function NavDrawer() {
  const [open, setOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  // `useReducedMotion()` is `null` on the first render while it resolves the
  // media query. Treat `null` as reduced so reduced-motion users don't get a
  // one-frame animation flash before the preference is known.
  const reduce = shouldReduceMotion !== false;

  const buttonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const wasOpen = useRef(false);

  // Esc closes the drawer.
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  // Focus trap: while open, keep Tab / Shift+Tab cycling among the drawer's
  // focusable elements so keyboard focus cannot escape into the page behind.
  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const getFocusable = () =>
      Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!drawer.contains(active) || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!drawer.contains(active) || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    drawer.addEventListener('keydown', handleKeyDown);
    return () => drawer.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  // Keep the drawer inert while closed so its off-screen links are not
  // focusable or clickable. `inert` is set imperatively because React 18 does
  // not handle the boolean attribute correctly.
  useEffect(() => {
    const drawer = drawerRef.current;
    if (drawer) drawer.inert = !open;
  }, [open]);

  // Focus management: move focus into the drawer on open, and return it to the
  // hamburger on close (but not on the initial mount).
  useEffect(() => {
    if (open) {
      firstLinkRef.current?.focus();
    } else if (wasOpen.current) {
      buttonRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-controls="nav-drawer"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        className="fixed top-4 right-4 z-[60] flex h-11 w-11 items-center justify-center rounded-md border border-border bg-elevated text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
            initial={reduce ? false : { opacity: 0 }}
            animate={reduce ? false : { opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/80"
          />
        )}
      </AnimatePresence>

      <motion.aside
        ref={drawerRef}
        id="nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
        initial={{ x: '100%' }}
        animate={open ? { x: 0 } : { x: '100%' }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: 'tween', duration: 0.25, ease: 'easeOut' }
        }
        className="fixed top-0 right-0 z-50 flex h-full w-72 flex-col border-l border-border bg-elevated p-6 shadow-xl"
      >
        <p className="mb-8 font-mono text-sm text-accent" aria-hidden="true">
          $ nav
        </p>
        <nav aria-label="Primary">
          <ul className="space-y-2">
            {NAV_ITEMS.map((item, index) => (
              <li key={item.label}>
                <a
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-4 py-3 font-mono text-lg text-foreground transition-colors hover:bg-accent/10 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </motion.aside>
    </>
  );
}
