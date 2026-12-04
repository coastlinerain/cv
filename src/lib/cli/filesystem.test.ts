import { describe, expect, it } from 'vitest';
import {
  createFilesystem,
  resolvePath,
  type DirectoryNode,
  type FileNode,
} from './filesystem';

const projects = [
  {
    title: 'A',
    description: 'd',
    stack: ['Astro'],
    link: 'https://x.dev',
    image: 'a.png',
    featured: true,
  },
];

describe('createFilesystem', () => {
  it('lists top-level directories', () => {
    const root = createFilesystem(projects);
    const names = root.children.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(['projects', 'skills', 'about']));
  });

  it('resolves a project file inside projects/', () => {
    const root = createFilesystem(projects);
    const node = resolvePath(root, '/projects/a.md');
    expect(node?.type).toBe('file');
  });

  it('creates a kebab-cased file for each project title', () => {
    const root = createFilesystem([
      {
        title: 'My Cool Project',
        description: 'd',
        stack: [],
        link: '',
        image: '',
        featured: false,
      },
    ]);
    expect(resolvePath(root, '/projects/my-cool-project.md')?.type).toBe('file');
  });

  it('writes frontmatter and body into each project file', () => {
    const root = createFilesystem(projects);
    const node = resolvePath(root, '/projects/a.md') as FileNode;
    expect(node.content).toContain("title: 'A'");
    expect(node.content).toContain("stack:\n  - 'Astro'");
    expect(node.content).toContain('featured: true');
    expect(node.content).toContain('\n---\n\nd\n');
  });
});

describe('resolvePath', () => {
  it('returns null for nonexistent paths', () => {
    expect(resolvePath(createFilesystem(projects), '/nope')).toBeNull();
  });

  it('returns null when .. escapes root', () => {
    expect(resolvePath(createFilesystem(projects), '/../..')).toBeNull();
  });

  it('supports . in paths', () => {
    const root = createFilesystem(projects);
    expect(resolvePath(root, '/projects/./a.md')?.type).toBe('file');
  });

  it('supports .. navigation within the tree', () => {
    const root = createFilesystem(projects);
    const node = resolvePath(root, '/projects/../about');
    expect(node?.type).toBe('dir');
    expect((node as DirectoryNode).name).toBe('about');
  });

  it('resolves / to the root directory', () => {
    const root = createFilesystem(projects);
    expect(resolvePath(root, '/')).toBe(root);
  });
});

describe('hidden dotfile', () => {
  it('includes the hidden dotfile at the root', () => {
    const root = createFilesystem([]);
    expect(root.children.map((child) => child.name)).toContain('.secret.txt');
  });

  it('gives the dotfile the exact joke', () => {
    const root = createFilesystem([]);
    const node = resolvePath(root, '/.secret.txt');
    expect(node?.type).toBe('file');
    if (node?.type !== 'file') throw new Error('expected a file');
    expect(node.content).toBe(
      [
        'Congratulations, you ran `ls -a`.',
        '',
        'This file is 0 bytes of secrecy. The actual secret',
        'is a secret page, and you are reading the wrong one.',
      ].join('\n'),
    );
  });
});
