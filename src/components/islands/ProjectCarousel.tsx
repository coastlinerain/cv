import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
  type Variants,
} from 'framer-motion';
import {
  useCallback,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Project } from '@/lib/cli/filesystem';

/** Public contract for the featured-projects carousel island. */
export interface Props {
  projects: Project[];
}

/** Minimum horizontal drag distance (px) that registers as a swipe. */
const SWIPE_THRESHOLD = 80;

/**
 * Direction-aware card variants. `direction` is `1` when advancing to the next
 * card and `-1` when moving to the previous, so the entering card slides in
 * from the side it is arriving from and the exiting card leaves to the
 * opposite side.
 */
const cardVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 120 : -120,
    opacity: 0,
    scale: 0.96,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, ease: 'easeOut' },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -120 : 120,
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.25, ease: 'easeIn' },
  }),
};

/**
 * Below-the-fold carousel of `featured: true` projects. The active card can be
 * changed with the arrow buttons, the `←`/`→` keys while focused, or a
 * horizontal drag/swipe. Transitions run through Framer Motion's
 * `AnimatePresence`; hovering the active card gives it a slight scale/rotate.
 * Renders nothing when there are no featured projects.
 */
export default function ProjectCarousel({ projects }: Props) {
  const shouldReduceMotion = useReducedMotion();
  const reduce = Boolean(shouldReduceMotion);

  const featured = projects.filter((project) => project.featured);
  const count = featured.length;

  const [[index, direction], setIndex] = useState<[number, number]>([0, 0]);

  const paginate = useCallback(
    (dir: number) => {
      setIndex(([current]) => [(current + dir + count) % count, dir]);
    },
    [count],
  );

  if (count === 0) return null;

  const active = featured[index];

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') paginate(-1);
    if (event.key === 'ArrowRight') paginate(1);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_THRESHOLD || velocity.x < -0.4) {
      paginate(1);
    } else if (offset.x > SWIPE_THRESHOLD || velocity.x > 0.4) {
      paginate(-1);
    }
  };

  return (
    <section
      aria-label="Featured projects"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative border-t border-border bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="mx-auto max-w-4xl px-6 py-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="mb-2 font-mono text-sm text-accent">$ ls featured/</p>
            <h2 className="font-sans text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Featured Projects
            </h2>
          </div>
          <span className="font-mono text-sm text-muted">
            {index + 1} / {count}
          </span>
        </div>

        <div className="relative min-h-[20rem]">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.article
              key={active.title}
              custom={direction}
              variants={cardVariants}
              initial={reduce ? false : 'enter'}
              animate={reduce ? false : 'center'}
              exit={reduce ? undefined : 'exit'}
              drag={reduce ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={handleDragEnd}
              whileHover={reduce ? undefined : { scale: 1.02, rotate: 0.5 }}
              className="cursor-grab overflow-hidden rounded-lg border border-border bg-elevated shadow-lg active:cursor-grabbing"
            >
              <div className="flex flex-col gap-6 p-8 sm:flex-row sm:items-start">
                <div className="flex-1">
                  <h3 className="mb-3 font-sans text-2xl font-semibold text-foreground">
                    {active.title}
                  </h3>
                  <p className="mb-5 leading-relaxed text-muted">
                    {active.description}
                  </p>
                  <ul className="mb-6 flex flex-wrap gap-2" aria-label="Stack">
                    {active.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-accent/40 bg-accent/10 px-2 py-1 font-mono text-xs text-accent"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={active.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-5 py-2 font-mono text-sm text-accent transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    View project
                  </a>
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => paginate(-1)}
            aria-label="Previous project"
            className="rounded-md border border-border bg-elevated p-2 text-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Project slides"
          >
            {featured.map((project, dotIndex) => (
              <button
                key={project.title}
                type="button"
                role="tab"
                aria-selected={dotIndex === index}
                aria-label={`Project ${dotIndex + 1}: ${project.title}`}
                onClick={() => setIndex([dotIndex, dotIndex > index ? 1 : -1])}
                className={cn(
                  'h-2 w-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  dotIndex === index ? 'bg-accent' : 'bg-border-hover',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => paginate(1)}
            aria-label="Next project"
            className="rounded-md border border-border bg-elevated p-2 text-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
