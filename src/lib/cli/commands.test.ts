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
  it('registers all 8 commands', () => {
    expect(COMMANDS.map((c) => c.name)).toEqual([
      'whoami',
      'help',
      'ls',
      'cd',
      'cat',
      'clear',
      'history',
      'secret',
    ]);
  });
});

describe('executeCommand', () => {
  it('help lists secret command', () => {
    const r = executeCommand('help', ctx());
    expect(r.output.join('\n')).toMatch(/secret/);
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

  it('secret navigates to /secret', () => {
    expect(executeCommand('secret', ctx()).navigateTo).toBe('/secret');
  });

  it('matches commands case-insensitively', () => {
    expect(executeCommand('HELP', ctx()).output.join('\n')).toMatch(/secret/);
    expect(executeCommand('Secret', ctx()).navigateTo).toBe('/secret');
  });

  it('ignores empty input', () => {
    expect(executeCommand('   ', ctx()).output).toEqual([]);
  });
});
