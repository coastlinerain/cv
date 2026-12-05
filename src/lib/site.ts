/**
 * Single source of truth for the portfolio owner's identity. Import this
 * anywhere the owner's name, title, or contact details are rendered so the
 * values stay consistent across pages, JSON-LD, the hero, and the CLI.
 */
export const SITE_OWNER = {
  name: 'CoastlineRain',
  jobTitle: 'Tech Enthusiast',
  email: 'enedev@proton.me',
  github: 'https://github.com/coastlinerain',
} as const;
