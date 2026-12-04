import type { CollectionEntry } from 'astro:content';
import { resolveThumb, type Thumb } from './projectImages';

/**
 * The presentation shape shared by the landing Finder grid and the
 * `/projects` page. The thumbnail is pre-resolved so an Astro component (or an
 * island) never has to touch `astro:assets`.
 */
export interface ProjectCard {
  title: string;
  description: string;
  stack: string[];
  link: string;
  slug: string;
  thumb?: Thumb;
}

/** Maps content entries to cards, resolving each thumbnail. */
export async function buildCards(
  entries: CollectionEntry<'projects'>[],
): Promise<ProjectCard[]> {
  return Promise.all(
    entries.map(async (entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      stack: entry.data.stack,
      link: entry.data.link,
      slug: entry.slug,
      thumb: await resolveThumb(entry.data.image),
    })),
  );
}
