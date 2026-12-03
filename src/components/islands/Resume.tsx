import { RESUME_SECTIONS, RESUME_SUMMARY } from '@/lib/resume';

/** Convert a heading like "Work Experience" into a URL-safe fragment id. */
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Zero-interactivity React component for the résumé view.
 * Mirrors the Astro `Resume.astro` component but as a React island
 * so it can be conditionally rendered inside ViewSwitcher.
 * No hydration needed beyond what ViewSwitcher provides.
 */
export default function Resume() {
  return (
    <section
      id="resume"
      className="border-t border-border bg-background"
      aria-label="Résumé"
    >
      <div className="mx-auto max-w-4xl px-6 py-20">
        <div className="mb-10 text-center">
          <p className="mb-2 font-mono text-sm text-accent" aria-hidden="true">
            $ cat resume.md
          </p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Résumé
          </h2>
        </div>

        <p className="mx-auto mb-12 max-w-2xl text-center text-base leading-relaxed text-muted md:text-lg">
          {RESUME_SUMMARY}
        </p>

        <div className="space-y-12">
          {RESUME_SECTIONS.map((section) => (
            <section key={section.heading} aria-labelledby={`resume-${slugify(section.heading)}`}>
              <h3
                id={`resume-${slugify(section.heading)}`}
                className="mb-6 border-b border-border pb-3 font-mono text-sm uppercase tracking-widest text-accent"
              >
                {section.heading}
              </h3>
              <ol className="space-y-6">
                {section.entries.map((entry, index) => (
                  <li key={index} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h4 className="font-sans text-lg font-semibold text-foreground">
                        {entry.title}
                      </h4>
                      {entry.period && (
                        <span className="font-mono text-sm text-muted">
                          {entry.period}
                        </span>
                      )}
                    </div>
                    {entry.subtitle && (
                      <p className="font-mono text-sm text-accent">
                        {entry.subtitle}
                      </p>
                    )}
                    {entry.description && (
                      <p className="max-w-2xl text-sm leading-relaxed text-muted">
                        {entry.description}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}