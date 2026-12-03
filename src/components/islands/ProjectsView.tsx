import { useReducedMotion } from 'framer-motion';
import { MOCK_PROJECTS, type MockProject } from '@/lib/mockProjects';

/** Public contract for the projects view island — no external props needed. */
export interface Props {}

/**
 * Landing page projects grid: three mock project cards laid out in a single
 * row on desktop (≥768px) and stacked on mobile. Respects
 * `prefers-reduced-motion` via Framer Motion's `useReducedMotion` hook.
 */
export default function ProjectsView({}: Props) {
  useReducedMotion(); // Respect prefers-reduced-motion; no animations in this component

  return (
    <section id="projects" aria-label="Projects" className="w-full">
      <div
        data-testid="projects-container"
        className="flex flex-col gap-6 md:flex-row md:gap-8"
        role="list"
      >
        {MOCK_PROJECTS.map((project: MockProject) => (
          <article
            key={project.title}
            className="flex-1 flex flex-col gap-4 rounded-md border border-border bg-elevated p-6 transition-colors hover:border-border-hover"
          >
            <header>
              <h3 className="font-mono text-lg font-semibold text-foreground">
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {project.title}
                </a>
              </h3>
            </header>
            <p className="text-sm leading-relaxed text-muted">
              {project.description}
            </p>
            <ul
              className="mt-auto flex flex-wrap gap-2"
              aria-label="Technology stack"
            >
              {project.stack.map((tech) => (
                <li key={tech}>
                  <span className="inline-flex items-center rounded-sm bg-accent-dim px-2 py-1 font-mono text-xs text-accent-hover">
                    {tech}
                  </span>
                </li>
              ))}
            </ul>
            <footer className="mt-4 pt-4 border-t border-border">
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-4 py-2 font-mono text-sm text-accent transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                View project
              </a>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
