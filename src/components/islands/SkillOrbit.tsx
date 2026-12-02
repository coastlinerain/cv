import { motion, useReducedMotion, type Variants } from 'framer-motion';

/** A skill label pinned to a point on one of the orbital rings. */
interface PositionedSkill {
  label: string;
  /** Horizontal position as a percentage of the container width (0–100). */
  x: number;
  /** Vertical position as a percentage of the container height (0–100). */
  y: number;
}

/** A concentric orbital ring and the skills distributed around it. */
interface Ring {
  /** Ring radius as a percentage of the container's half-width (0–50). */
  radius: number;
  skills: string[];
}

/**
 * Skill inventory, grouped from core (inner ring) to peripheral (outer ring).
 * Hardcoded here rather than read from `public/skills.json` so the island is
 * self-contained; no such file exists in `public/` at the time of writing.
 */
const RINGS: Ring[] = [
  { radius: 16, skills: ['TypeScript', 'React', 'Node.js'] },
  { radius: 30, skills: ['Astro', 'Tailwind CSS', 'Framer Motion', 'Vite'] },
  { radius: 44, skills: ['Git', 'Docker', 'Linux', 'SQL', 'GraphQL'] },
];

/**
 * Flatten `RINGS` into positioned nodes. Each node's angle is distributed
 * evenly around its ring, starting at the top (-90°), so labels never overlap
 * within a ring.
 */
const SKILLS: PositionedSkill[] = RINGS.flatMap((ring) => {
  const count = ring.skills.length;
  return ring.skills.map((label, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    return {
      label,
      x: 50 + ring.radius * Math.cos(angle),
      y: 50 + ring.radius * Math.sin(angle),
    };
  });
});

const ringVariants: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: (index: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: 0.1 + index * 0.12, duration: 0.7, ease: 'easeOut' },
  }),
};

const nodeVariants: Variants = {
  hidden: { opacity: 0, scale: 0 },
  visible: (index: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: 0.35 + index * 0.05, duration: 0.4, ease: 'backOut' },
  }),
};

const coreVariants: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

/**
 * Below-the-fold skills section. Three concentric orbital rings carry skill
 * labels around a terminal-prompt core. Rings and nodes animate in when the
 * section scrolls into view; `useReducedMotion()` renders the fully visible
 * static layout with no animation. A visually-hidden list keeps the skill
 * names available to screen readers.
 */
export default function SkillOrbit() {
  const shouldReduceMotion = useReducedMotion();
  const reduce = Boolean(shouldReduceMotion);

  return (
    <section
      aria-label="Skills"
      className="relative border-t border-border bg-background"
    >
      <div className="mx-auto max-w-4xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="mb-2 font-mono text-sm text-accent">$ ls skills/</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Skill Orbit
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted">
            The tools I reach for, orbiting a terminal core.
          </p>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-md select-none">
          {RINGS.map((ring, ringIndex) => (
            <motion.div
              key={ringIndex}
              variants={ringVariants}
              custom={ringIndex}
              initial={reduce ? false : 'hidden'}
              whileInView={reduce ? undefined : 'visible'}
              viewport={{ once: true, amount: 0.3 }}
              aria-hidden="true"
              className="absolute rounded-full border border-border"
              style={{
                width: `${ring.radius * 2}%`,
                height: `${ring.radius * 2}%`,
                left: `${50 - ring.radius}%`,
                top: `${50 - ring.radius}%`,
              }}
            />
          ))}

          {SKILLS.map((skill, index) => (
            <div
              key={skill.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${skill.x}%`, top: `${skill.y}%` }}
            >
              <motion.span
                variants={nodeVariants}
                custom={index}
                initial={reduce ? false : 'hidden'}
                whileInView={reduce ? undefined : 'visible'}
                viewport={{ once: true, amount: 0.3 }}
                className="inline-flex whitespace-nowrap rounded-md border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-xs text-accent"
              >
                {skill.label}
              </motion.span>
            </div>
          ))}

          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <motion.div
              variants={coreVariants}
              initial={reduce ? false : 'hidden'}
              whileInView={reduce ? undefined : 'visible'}
              viewport={{ once: true, amount: 0.3 }}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/40 bg-background font-mono text-2xl text-accent"
            >
              $
            </motion.div>
          </div>
        </div>

        <ul className="sr-only">
          {SKILLS.map((skill) => (
            <li key={skill.label}>{skill.label}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
