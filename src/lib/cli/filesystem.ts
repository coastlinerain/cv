/**
 * A node in the virtual filesystem backing the CLI easter egg. A node is either
 * a directory (with children) or a file (with text content).
 */
export type FSNode = DirectoryNode | FileNode;

/**
 * A directory node. The root of the filesystem is a directory named `/`.
 */
export interface DirectoryNode {
  type: 'dir';
  name: string;
  children: FSNode[];
}

/**
 * A file node holding plain-text content (frontmatter + body for projects).
 */
export interface FileNode {
  type: 'file';
  name: string;
  content: string;
}

/**
 * A portfolio project. Declared here as the structural contract for the CLI
 * filesystem; the content collection in a later task satisfies this shape.
 */
export interface Project {
  title: string;
  description: string;
  stack: string[];
  link: string;
  image: string;
  featured: boolean;
}

/**
 * Quote a string as a single-quoted YAML scalar, doubling internal single
 * quotes so the value round-trips cleanly.
 */
function quote(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

/**
 * Kebab-case a title into a URL/file slug: lowercase, strip punctuation, and
 * collapse whitespace runs to a single hyphen.
 */
function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Render a project as YAML frontmatter, one line per field, with `stack` as a
 * bulleted list.
 */
function toFrontmatter(project: Project): string {
  const lines: string[] = ['---'];
  lines.push(`title: ${quote(project.title)}`);
  lines.push(`description: ${quote(project.description)}`);
  lines.push('stack:');
  for (const item of project.stack) {
    lines.push(`  - ${quote(item)}`);
  }
  lines.push(`link: ${quote(project.link)}`);
  lines.push(`image: ${quote(project.image)}`);
  lines.push(`featured: ${project.featured}`);
  lines.push('---');
  return lines.join('\n');
}

/**
 * The joke in `.secret.txt`. Kept short so it reads in one terminal screen;
 * plain `ls` hides it and only `ls -a` reveals it.
 */
const SECRET_CONTENT = [
  'Congratulations, you ran `ls -a`.',
  '',
  'This file is 0 bytes of secrecy. The actual secret',
  'is a secret page, and you are reading the wrong one.',
].join('\n');

/**
 * Build the virtual filesystem root. The root has three directories —
 * `projects/`, `skills/`, and `about/` — and each project becomes a `.md` file
 * inside `projects/` whose name is the kebab-cased title and whose content is
 * the project's frontmatter followed by its description as the body.
 */
export function createFilesystem(projects: Project[]): DirectoryNode {
  const projectFiles: FSNode[] = projects.map((project) => {
    const name = `${slugify(project.title)}.md`;
    const content = `${toFrontmatter(project)}\n\n${project.description}\n`;
    return { type: 'file', name, content };
  });

  return {
    type: 'dir',
    name: '/',
    children: [
      { type: 'dir', name: 'projects', children: projectFiles },
      { type: 'dir', name: 'skills', children: [] },
      { type: 'dir', name: 'about', children: [] },
      { type: 'file', name: '.secret.txt', content: SECRET_CONTENT },
    ],
  };
}

/**
 * Resolve an absolute `/`-separated path against the filesystem root. Supports
 * `.` and `..` segments. Returns the matching node, or `null` when the path
 * does not exist or `..` would climb above the root.
 */
export function resolvePath(root: DirectoryNode, path: string): FSNode | null {
  if (!path.startsWith('/')) return null;

  const segments = path.split('/').filter((segment) => segment.length > 0);
  const chain: DirectoryNode[] = [root];
  let current: DirectoryNode = root;

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];

    if (segment === '.') continue;

    if (segment === '..') {
      if (chain.length <= 1) return null;
      chain.pop();
      current = chain[chain.length - 1];
      continue;
    }

    const child = current.children.find((candidate) => candidate.name === segment);
    if (!child) return null;

    if (i === segments.length - 1) return child;

    if (child.type !== 'dir') return null;

    current = child;
    chain.push(child);
  }

  return current;
}
