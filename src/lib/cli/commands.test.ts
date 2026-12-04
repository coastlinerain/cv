import { describe, expect, it } from 'vitest';
import { COMMANDS, executeCommand, type CommandContext } from './commands';
import { createFilesystem, type Project } from './filesystem';

const projects: Project[] = [
  {
    title: 'My Cool Project',
    description: 'A thing I built',
    stack: ['Astro'],
    link: 'https://x.dev',
    image: 'a.png',
    featured: true,
  },
];

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    fs: createFilesystem(projects),
    cwd: '/',
    history: [],
    projects,
    ...overrides,
  };
}

describe('COMMANDS', () => {
  it('registers all 7 commands', () => {
    expect(COMMANDS.map((c) => c.name)).toEqual([
      'whoami',
      'help',
      'ls',
      'cd',
      'cat',
      'clear',
      'history',
    ]);
  });
});

describe('executeCommand', () => {
  it('help does not list secret command', () => {
    const r = executeCommand('help', ctx());
    expect(r.output.join('\n')).not.toMatch(/secret/);
  });

  it('unknown command returns a single zsh error line', () => {
    const r = executeCommand('frobnicate', ctx());
    expect(r.output).toEqual(['zsh: command not found: frobnicate']);
  });

  it('cd into a file is rejected and cwd unchanged', () => {
    const r = executeCommand('cd /projects/my-cool-project.md', ctx());
    expect(r.cwd).toBeUndefined();
    expect(r.output.join()).toMatch(/not a directory/i);
  });

  it('cd into a nonexistent path is rejected and cwd unchanged', () => {
    const r = executeCommand('cd /nope', ctx());
    expect(r.cwd).toBeUndefined();
    expect(r.output.join()).toMatch(/no such file or directory/i);
  });

  it('cd .. at root is rejected and cwd unchanged', () => {
    const r = executeCommand('cd ..', ctx());
    expect(r.cwd).toBeUndefined();
    expect(r.output.join()).toMatch(/no such file or directory/i);
  });

  it('cd into a directory changes cwd', () => {
    const r = executeCommand('cd /projects', ctx());
    expect(r.cwd).toBe('/projects');
    expect(r.output).toEqual([]);
  });

  it('cd resolves relative paths against cwd', () => {
    expect(executeCommand('cd projects', ctx()).cwd).toBe('/projects');
    expect(executeCommand('cd ..', ctx({ cwd: '/projects' })).cwd).toBe('/');
  });

  it('ls lists directory children with a trailing slash on dirs', () => {
    const r = executeCommand('ls', ctx());
    expect(r.output).toEqual(['projects/', 'skills/', 'about/']);
  });

  it('ls rejects a file path', () => {
    const r = executeCommand('ls /projects/my-cool-project.md', ctx());
    expect(r.output.join()).toMatch(/not a directory/i);
  });

  it('cat prints file content', () => {
    const r = executeCommand('cat /projects/my-cool-project.md', ctx());
    expect(r.output[1]).toBe("title: 'My Cool Project'");
    expect(r.output.join('\n')).toContain('A thing I built');
  });

  it('cat a directory is rejected', () => {
    const r = executeCommand('cat /projects', ctx());
    expect(r.output.join()).toMatch(/is a directory/i);
  });

  it('cat a missing file is rejected', () => {
    const r = executeCommand('cat /nope', ctx());
    expect(r.output.join()).toMatch(/no such file or directory/i);
  });

  it('whoami prints identity', () => {
    const r = executeCommand('whoami', ctx());
    expect(r.output.join('\n')).toMatch(/name/i);
  });

  it('clear sets clear flag', () => {
    const r = executeCommand('clear', ctx());
    expect(r.clear).toBe(true);
  });

  it('history prints session history', () => {
    const r = executeCommand('history', ctx({ history: ['whoami', 'ls'] }));
    expect(r.output).toEqual(['whoami', 'ls']);
  });

  it('matches commands case-insensitively', () => {
    expect(executeCommand('HELP', ctx()).output.join('\n')).toMatch(/whoami/);
    expect(executeCommand('WHoAmI', ctx()).output.join('\n')).toMatch(/name/i);
  });

  it('ignores empty input', () => {
    expect(executeCommand('   ', ctx()).output).toEqual([]);
  });
});

describe('ls flags', () => {
  it('hides dotfiles from plain ls', () => {
    const r = executeCommand('ls', ctx());
    expect(r.output).toEqual(['projects/', 'skills/', 'about/']);
  });

  it('shows dotfiles with -a and --all', () => {
    for (const flag of ['-a', '--all']) {
      const r = executeCommand(`ls ${flag}`, ctx());
      expect(r.output).toEqual([
        'projects/',
        'skills/',
        'about/',
        '.secret.txt',
      ]);
    }
  });

  it('accepts the flag after the path', () => {
    const r = executeCommand('ls /projects -a', ctx());
    expect(r.output).toEqual(['my-cool-project.md']);
  });

  it('rejects an unknown flag even next to a valid one', () => {
    const r = executeCommand('ls -a -z', ctx());
    expect(r.output).toEqual(['ls: illegal option -- z']);
  });

  it('prints the joke with cat', () => {
    const r = executeCommand('cat .secret.txt', ctx());
    expect(r.output).toEqual([
      'Congratulations, you ran `ls -a`.',
      '',
      'This file is 0 bytes of secrecy. The actual secret',
      'is a secret page, and you are reading the wrong one.',
    ]);
  });
});

describe('ls edge cases', () => {
  it('treats a dotfile path as a file, not hidden logic', () => {
    expect(executeCommand('ls .secret.txt', ctx()).output).toEqual([
      'ls: not a directory: .secret.txt',
    ]);
  });

  it('does not resolve a relative dotfile to root from a subdir', () => {
    expect(
      executeCommand('cat .secret.txt', ctx({ cwd: '/about' })).output,
    ).toEqual(['cat: no such file or directory: .secret.txt']);
  });

  it('does not print an empty flag name for --', () => {
    expect(executeCommand('ls --', ctx()).output).toEqual([
      'ls: illegal option --',
    ]);
  });
});
