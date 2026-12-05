import { defineCollection, z } from 'astro:content';

/**
 * Zod schema for portfolio projects. `image` is a path relative to
 * `src/assets/projects/`. This shape is the structural contract consumed by
 * the CLI filesystem (`src/lib/cli/filesystem.ts`).
 */
const projectsSchema = z.object({
  title: z.string(),
  description: z.string(),
  stack: z.array(z.string()),
  link: z.string().url(),
  image: z.string(),
  featured: z.boolean().default(false),
});

export const collections = {
  projects: defineCollection({
    type: 'content',
    schema: projectsSchema,
  }),
};

export type Project = z.infer<typeof projectsSchema>;
