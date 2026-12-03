import { useEffect, useState } from 'react';
import NavBar from './NavBar';
import { viewStore, type ViewType } from '@/lib/viewStore';

/**
 * Provider island for view state management.
 * Manages view state via shared store and renders NavBar.
 * ViewSwitcher (Astro) reads from the same store.
 * Hydrated at idle priority since it's non-critical for initial paint.
 */
export default function ViewProvider() {
  const [activeView, setActiveView] = useState<ViewType>(() => viewStore.get());

  useEffect(() => {
    // Sync with store on mount
    setActiveView(viewStore.get());
    const unsubscribe = viewStore.subscribe(setActiveView);
    return unsubscribe;
  }, []);

  const handleViewChange = (view: ViewType) => {
    viewStore.set(view);
    // Notify the Astro-rendered ViewSwitcher's inline script. The module
    // singleton is bundled separately per island, so it can't cross that
    // boundary — but `window` is shared by every bundle on the page.
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('viewchange', { detail: view }));
    }
  };

  return <NavBar activeView={activeView} onViewChange={handleViewChange} />;
}