import { useEffect, useState } from 'react';
import ViewTabs from './ViewTabs';
import { viewStore } from '@/lib/viewStore';
import { DEFAULT_VIEW, parseView, viewHref, type View } from '@/lib/viewState';

/**
 * Owns the landing page's active view. Initializes from `?view=`, pushes a
 * history entry on user-initiated change, and re-syncs on `popstate`. The
 * Astro-rendered panels cannot share this module instance across bundles, so
 * `window` carries a `viewchange` event as the cross-bundle bridge.
 */
export default function ViewProvider() {
  const [activeView, setActiveView] = useState<View>(DEFAULT_VIEW);

  useEffect(() => {
    const sync = (view: View) => {
      viewStore.set(view);
      setActiveView(view);
      window.dispatchEvent(new CustomEvent('viewchange', { detail: view }));
    };

    sync(parseView(window.location.search));

    const handlePopState = () =>
      sync(parseView(window.location.search));

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleViewChange = (view: View) => {
    const href = viewHref(view);
    if (window.location.pathname + window.location.search !== href) {
      window.history.pushState({ view }, '', href);
    }
    viewStore.set(view);
    setActiveView(view);
    window.dispatchEvent(new CustomEvent('viewchange', { detail: view }));
    // Only a user-initiated change scrolls to the top; history navigation
    // keeps the browser's own scroll restoration.
    window.scrollTo(0, 0);
  };

  return <ViewTabs activeView={activeView} onViewChange={handleViewChange} />;
}
