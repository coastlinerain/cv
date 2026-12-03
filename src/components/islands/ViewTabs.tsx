import { useCallback, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import type { View } from '@/lib/viewState';

export interface Props {
  activeView: View;
  onViewChange: (view: View) => void;
}

const VIEWS: readonly View[] = ['resume', 'projects', 'terminal'];
const LABELS: Record<View, string> = {
  resume: 'Résumé',
  projects: 'Projects',
  terminal: 'Terminal',
};

/**
 * Folder-tab strip for the three landing views. Implements the WAI-ARIA tabs
 * pattern with manual activation: arrow keys move focus, Enter/Space (a native
 * button click) activates. The chrome has no transitions, so no motion hook is
 * needed.
 */
export default function ViewTabs({ activeView, onViewChange }: Props) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([null, null, null]);

  const moveFocus = useCallback((index: number) => {
    buttonRefs.current[index]?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex = index;

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault();
          nextIndex = (index + 1) % VIEWS.length;
          break;
        case 'ArrowLeft':
          event.preventDefault();
          nextIndex = (index - 1 + VIEWS.length) % VIEWS.length;
          break;
        case 'Home':
          event.preventDefault();
          nextIndex = 0;
          break;
        case 'End':
          event.preventDefault();
          nextIndex = VIEWS.length - 1;
          break;
        default:
          return;
      }

      moveFocus(nextIndex);
    },
    [moveFocus],
  );

  return (
    <div
      role="tablist"
      aria-label="Views"
      className="mb-4 flex items-end gap-1 border-b border-ink"
    >
      {VIEWS.map((view, index) => {
        const isActive = view === activeView;
        return (
          <button
            key={view}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            id={`tab-${view}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${view}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onViewChange(view)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'border border-ink px-4 py-1 text-[13px]',
              isActive
                ? 'relative -mb-px border-b-face bg-face text-ink'
                : 'mt-1 bg-mid text-ink-muted hover:bg-face-light',
            )}
          >
            {LABELS[view]}
          </button>
        );
      })}
    </div>
  );
}
