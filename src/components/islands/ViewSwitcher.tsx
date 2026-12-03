import { useView } from './ViewProvider';
import ProjectsView from './ProjectsView';
import TerminalCLI from './TerminalCLI';
import Resume from './Resume';
import type { Project } from '@/lib/cli/filesystem';

interface ViewSwitcherProps {
  projects: Project[];
}

/**
 * View switcher island — conditionally renders the active view island.
 * Consumes view state from ViewProvider context.
 * Child views hydrate with the parent ViewProvider (client:idle).
 */
export default function ViewSwitcher({ projects }: ViewSwitcherProps) {
  const { activeView } = useView();

  return (
    <>
      {activeView === 'resume' && <Resume />}
      {activeView === 'projects' && <ProjectsView />}
      {activeView === 'terminal' && <TerminalCLI projects={projects} />}
    </>
  );
}