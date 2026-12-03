/**
 * Placeholder résumé content rendered by `<Resume />` on the landing page.
 * Every value below is a stand-in the owner must replace with their real
 * history before launch — search for `TODO(owner)` to find each one.
 */

/** A single line item inside a résumé section (a job, a degree, etc.). */
export interface ResumeEntry {
  /** Primary line — the job title or degree name. */
  title: string;
  /** Secondary line — the employer, school, or similar. */
  subtitle?: string;
  /** Date range or single date, e.g. "2022 — present". */
  period?: string;
  /** A short sentence or two describing the entry. */
  description?: string;
}

/** A titled group of entries, e.g. "Experience" or "Education". */
export interface ResumeSection {
  heading: string;
  entries: ResumeEntry[];
}

/** The one-paragraph professional summary shown above the section blocks. */
export const RESUME_SUMMARY =
  'TODO(owner): Replace with a 2–3 sentence professional summary that says who you are and what you do.';

/** Ordered résumé sections rendered as titled blocks beneath the summary. */
export const RESUME_SECTIONS: ResumeSection[] = [
  {
    heading: 'Experience',
    entries: [
      {
        title: 'TODO(owner): Job title',
        subtitle: 'TODO(owner): Company',
        period: 'TODO(owner): 20XX — present',
        description:
          'TODO(owner): One or two sentences describing what you built or owned here.',
      },
      {
        title: 'TODO(owner): Earlier job title',
        subtitle: 'TODO(owner): Company',
        period: 'TODO(owner): 20XX — 20XX',
      },
    ],
  },
  {
    heading: 'Education',
    entries: [
      {
        title: 'TODO(owner): Degree',
        subtitle: 'TODO(owner): School',
        period: 'TODO(owner): 20XX',
        description: 'TODO(owner): Field of study or notable coursework.',
      },
    ],
  },
];
