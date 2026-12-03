import { useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export type ViewType = 'resume' | 'projects' | 'terminal';

export interface Props {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const VIEWS: readonly ViewType[] = ['resume', 'projects', 'terminal'];
const VIEW_LABELS: Record<ViewType, string> = {
  resume: 'Résumé',
  projects: 'Projects',
  terminal: 'Terminal',
};

/**
 * Centered top navigation bar island.
 * Fixed position, keyboard accessible, respects prefers-reduced-motion.
 */
export default function NavBar({ activeView, onViewChange }: Props) {
  const shouldReduceMotion = useReducedMotion();
  const reduce = Boolean(shouldReduceMotion);
  const navRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([null, null, null]);

  // Focus management for keyboard navigation
  const focusButton = useCallback((index: number) => {
    buttonRefs.current[index]?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, currentIndex: number) => {
      let nextIndex = currentIndex;

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault();
          nextIndex = (currentIndex + 1) % VIEWS.length;
          focusButton(nextIndex);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          nextIndex = (currentIndex - 1 + VIEWS.length) % VIEWS.length;
          focusButton(nextIndex);
          break;
        case 'Home':
          event.preventDefault();
          focusButton(0);
          break;
        case 'End':
          event.preventDefault();
          focusButton(VIEWS.length - 1);
          break;
        default:
          return;
      }
    },
    [focusButton],
  );

  const handleClick = useCallback(
    (view: ViewType) => {
      onViewChange(view);
    },
    [onViewChange],
  );

  const handleKeyActivate = useCallback(
    (event: React.KeyboardEvent, view: ViewType) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onViewChange(view);
      }
    },
    [onViewChange],
  );

  // Ensure nav is in DOM for focus management
  useEffect(() => {
    navRef.current?.focus();
  }, []);

  return (
    <nav
      ref={navRef}
      role="navigation"
      aria-label="Main navigation"
      className={cn(
        'fixed top-0 z-50 left-1/2 -translate-x-1/2',
        'flex items-center gap-2',
        'px-4 py-2',
        'bg-bg/80 backdrop-blur-sm border-b border-border',
        'rounded-full',
        reduce ? 'transition-none' : 'transition-all duration-200',
      )}
    >
      {VIEWS.map((view, index) => {
        const isActive = view === activeView;
        return (
          <button
            key={view}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="button"
            aria-current={isActive ? 'page' : undefined}
            aria-label={VIEW_LABELS[view]}
            onClick={() => handleClick(view)}
            onKeyDown={(e) => {
              handleKeyActivate(e, view);
              handleKeyDown(e, index);
            }}
            className={cn(
              'relative',
              'px-4 py-2',
              'font-mono text-sm',
              'rounded-md',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              'transition-colors duration-150',
              isActive
                ? 'text-accent bg-accent-dim'
                : 'text-muted hover:text-fg hover:bg-elevated',
              reduce && 'transition-none',
            )}
          >
            {VIEW_LABELS[view]}
          </button>
        );
      })}
    </nav>
  );
}
