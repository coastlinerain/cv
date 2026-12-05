/**
 * Résumé content rendered by `<Resume />` on the landing page.
 *
 * TODO(owner): replace every sample value below with your real history before
 * launch. The copy is plausible placeholder text so the layout can be judged;
 * none of it is a claim about the owner.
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

/** A labelled group of skills, rendered as a definition list row. */
export interface SkillGroup {
  label: string;
  items: string[];
}

/** The one-paragraph professional summary shown above the section blocks. */
export const RESUME_SUMMARY =
  `Hello reader! My name is CoastlineRain and i enjoy creating and learning new things. Most of 
  the projects i showcase here are from my student era, which are all open-source. I have also 
  worked with various companies and used a vast array of tools, frameworks, languagues... you name it.
  with how quick times are changing for devs i strongly believe in adaptability and being flexible 
  with your tool harness.`;

/** Ordered résumé sections rendered as titled blocks beneath the summary. */
export const RESUME_SECTIONS: ResumeSection[] = [
  {
    heading: 'Experience',
    entries: [
      {
        title: 'Junior Fullstack Dev',
        subtitle: 'Phonos',
        period: '2023-2023',
        description:
          `I spent a month working with this speech therapist and developed an application 
          to help children with speech and reading comprehension. The application 
          involved reading or writing sentences that appeared on the screen for a 
          set amount of time, with customizable difficulty levels and various
          categories, ranging from individual words and phrases to full texts.
          Unfortunately, I cannot showcase it, as it is closed-source software.`,
      },
      {
        title: 'Junior Fullstack Dev',
        subtitle: 'Opscura',
        period: '2025-2025',
        description: `
          Junior fullstack developer on a product that segments and encrypts operational 
          technology (OT) networks and ships a network manager. 
          I redesigned the dashboard of the web application, refactored parts of 
          the codebase and added endpoints to the API. It was my first 
          close look at systems and networking;
          I have run my home network on a NAS ever since.       
        `
      },
      {
        title: 'Junior Fullstack Dev',
        subtitle: 'CEIT',
        period: '2026-2026',
        description: `
          Junior fullstack developer on a product that segments and encrypts operational 
          technology (OT) networks and ships a network manager. 
          I redesigned the dashboard of the web application, refactored parts of 
          the codebase and added endpoints to the API. It was my first 
          close look at systems and networking;
          I have run my home network on a NAS ever since.       
        `
      },
    ],
  },
  {
    heading: 'Education',
    entries: [
      {
        title: 'BSc Computer Science',
        subtitle: 'University of Lisbon',
        period: '2011-2015',
        description:
          'Thesis on ordered dithering for low-bit-depth displays.',
      },
    ],
  },
];

/** Grouped skills shown after education. Plain lists, never chips. */
export const RESUME_SKILLS: SkillGroup[] = [
  { label: 'Languages', items: ['TypeScript', 'JavaScript', 'Java', 'C++', 'Python', 'Rust', 'SQL', 'MQL (MongoDB)'] },
  { label: 'Frontend', items: ['React', 'Astro', 'Angular', 'WebGL'] },
  { label: 'Backend', items: ['Spring Boot', 'Flask', 'Express.js'] },

  {
    label: 'Infrastructure',
    items: ['Bun', 'Node', 'Postgres', 'MariaDB', 'Docker or Podman', 'Netlify', 'RabbitMQ'],
  },
];
