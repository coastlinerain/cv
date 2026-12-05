import { getImage } from 'astro:assets';

/** A resolved, optimised project thumbnail ready to pass to an island. */
export interface Thumb {
  src: string;
  width: number;
  height: number;
}

// Static glob so Vite can see every project asset at build time.
const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/projects/*.{png,jpg,jpeg,webp}',
);

/**
 * Resolves a project's `image` frontmatter value (a basename such as
 * `project-1.png`) to an optimised thumbnail. Returns `undefined` when the
 * file does not exist so callers can render the dithered fallback instead of
 * a broken `<img>`.
 */
export async function resolveThumb(
  imageName: string,
  width = 640,
): Promise<Thumb | undefined> {
  const key = Object.keys(modules).find((path) =>
    path.endsWith(`/${imageName}`),
  );
  if (!key) return undefined;

  const mod = await modules[key]();
  const image = await getImage({ src: mod.default, width });

  return {
    src: image.src,
    width: image.attributes.width,
    height: image.attributes.height,
  };
}
