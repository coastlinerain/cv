import { createContext, useState, useContext } from 'react';
import NavBar from './NavBar';
import ViewSwitcher from './ViewSwitcher';
import type { Project } from '@/lib/cli/filesystem';

export type ViewType = 'resume' | 'projects' | 'terminal';

interface ViewContextValue {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const ViewContext = createContext<ViewContextValue | null>(null);

export function useView() {
  const context = useContext(ViewContext);
  if (!context) {
    throw new Error('useView must be used within a ViewProvider');
  }
  return context;
}

interface ViewProviderProps {
  projects: Project[];
}

/**
 * Provider island for view state management.
 * Renders NavBar and ViewSwitcher as React children, sharing context.
 * Hydrated at idle priority since it's non-critical for initial paint.
 */
export default function ViewProvider({ projects }: ViewProviderProps) {
  const [activeView, setActiveView] = useState<ViewType>('resume');

  return (
    <ViewContext.Provider value={{ activeView, setActiveView }}>
      <NavBar activeView={activeView} onViewChange={setActiveView} />
      <ViewSwitcher projects={projects} />
    </ViewContext.Provider>
  );
}