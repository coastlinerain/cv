import {
  resolvePath,
  type DirectoryNode,
  type FSNode,
  type Project,
} from './filesystem';
import { SITE_OWNER } from '../site';

/**
 * The mutable state a command may read while executing. `fs` is the virtual
 * filesystem root, `cwd` the current absolute directory, `history` the list of
 * previously-run commands (newest last), and `projects` the source data the
 * filesystem was built from.
 */
export type CommandContext = {
  fs: DirectoryNode;
  cwd: string;
  history: string[];
  projects: Project[];
};

/**
 * The outcome of running a command. `output` is a line per entry; `cwd` (when
 * present) replaces the current directory; `navigateTo` (when present) tells
 * the host to navigate to a route; `clear` (when true) tells the host to wipe
 * the terminal buffer.
 */
export type CommandResult = {
  output: string[];
  cwd?: string;
  navigateTo?: string;
  clear?: boolean;
};

/**
 * The command registry — the single source of truth for `help`. `name` is the
 * case-insensitive command token; `description` is the one-line help text.
 */
export const COMMANDS: { name: string; description: string }[] = [
  { name: 'whoami', description: 'print identity (name, title, contact)' },
  { name: 'help', description: 'list all commands' },
  { name: 'ls', description: "list a directory's contents" },
  { name: 'cd', description: 'change directory' },
  { name: 'cat', description: "print a file's contents" },
  { name: 'clear', description: 'clear the terminal buffer' },
  { name: 'history', description: "show this session's command history" },
];

/**
 * The identity printed by `whoami`. Derived from `SITE_OWNER` so it stays in
 * sync with the hero, JSON-LD, and page metadata.
 */
const IDENTITY: string[] = [
  `name: ${SITE_OWNER.name}`,
  `role: ${SITE_OWNER.jobTitle}`,
  `contact: ${SITE_OWNER.email}`,
];

/**
 * Join a (possibly relative) user-supplied path onto `cwd` and normalize it
 * lexically into an absolute `/`-separated path. `belowRoot` is true when a
 * `..` segment would climb above the filesystem root.
 */
function resolveTargetPath(
  cwd: string,
  input: string,
): { absolute: string; belowRoot: boolean } {
  const combined = input.startsWith('/')
    ? input
    : `${cwd === '/' ? '' : cwd}/${input}`;
  const segments: string[] = [];

  for (const raw of combined.split('/')) {
    if (raw === '' || raw === '.') continue;
    if (raw === '..') {
      if (segments.length === 0) {
        return { absolute: combined, belowRoot: true };
      }
      segments.pop();
      continue;
    }
    segments.push(raw);
  }

  return { absolute: `/${segments.join('/')}`, belowRoot: false };
}

/**
 * Resolve `input` against `ctx.cwd` and return the filesystem node it names,
 * or `null` if the path does not exist or climbs above the root.
 */
function resolveAgainstCwd(ctx: CommandContext, input: string): FSNode | null {
  const { absolute, belowRoot } = resolveTargetPath(ctx.cwd, input);
  if (belowRoot) return null;
  return resolvePath(ctx.fs, absolute);
}

function runWhoami(): CommandResult {
  return { output: [...IDENTITY] };
}

function runHelp(): CommandResult {
  const width = COMMANDS.reduce(
    (max, command) => Math.max(max, command.name.length),
    0,
  );
  return {
    output: COMMANDS.map(
      (command) => `${command.name.padEnd(width)}  ${command.description}`,
    ),
  };
}

const LS_FLAGS = new Set(['-a', '--all']);

/**
 * Split the raw argument string into `ls` flags and a single path. Flags may
 * appear before or after the path; any other dash-prefixed token is an error,
 * matching a real shell. `-` alone is treated as a path token (it is not a
 * flag this CLI supports).
 */
function parseLsArgs(args: string): {
  all: boolean;
  path: string;
  error?: string;
} {
  const tokens = args.split(/\s+/).filter((token) => token.length > 0);
  let all = false;
  let path = '';

  for (const token of tokens) {
    if (token.startsWith('-') && token !== '-') {
      if (!LS_FLAGS.has(token)) {
        const flag = token.replace(/^-+/, '');
        return {
          all,
          path,
          error: flag === '' ? 'ls: illegal option --' : `ls: illegal option -- ${flag}`,
        };
      }
      all = true;
      continue;
    }
    if (path === '') path = token;
  }

  return { all, path };
}

function runLs(ctx: CommandContext, args: string): CommandResult {
  const { all, path, error } = parseLsArgs(args);
  if (error) {
    return { output: [error] };
  }

  const input = path || ctx.cwd;
  const node = resolveAgainstCwd(ctx, input);
  if (!node) {
    return { output: [`ls: no such file or directory: ${input}`] };
  }
  if (node.type !== 'dir') {
    return { output: [`ls: not a directory: ${input}`] };
  }
  return {
    output: node.children
      .filter((child) => all || !child.name.startsWith('.'))
      .map((child) =>
        child.type === 'dir' ? `${child.name}/` : child.name,
      ),
  };
}

function runCd(ctx: CommandContext, args: string): CommandResult {
  if (!args) {
    return { output: ['cd: missing operand'] };
  }
  const { absolute, belowRoot } = resolveTargetPath(ctx.cwd, args);
  if (belowRoot) {
    return { output: [`cd: no such file or directory: ${args}`] };
  }
  const node = resolvePath(ctx.fs, absolute);
  if (!node) {
    return { output: [`cd: no such file or directory: ${args}`] };
  }
  if (node.type !== 'dir') {
    return { output: [`cd: not a directory: ${args}`] };
  }
  return { cwd: absolute, output: [] };
}

function runCat(ctx: CommandContext, args: string): CommandResult {
  if (!args) {
    return { output: ['cat: missing operand'] };
  }
  const node = resolveAgainstCwd(ctx, args);
  if (!node) {
    return { output: [`cat: no such file or directory: ${args}`] };
  }
  if (node.type !== 'file') {
    return { output: [`cat: ${args}: is a directory`] };
  }
  const lines = node.content.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return { output: lines };
}

function runHistory(ctx: CommandContext): CommandResult {
  return { output: [...ctx.history] };
}

/**
 * Parse the raw trimmed input line and dispatch to the matching command.
 * The first whitespace-separated token is the command (matched
 * case-insensitively); the remainder is passed through as its argument.
 * Unknown commands produce a single `zsh: command not found` line. The context
 * is never mutated.
 */
export function executeCommand(
  input: string,
  ctx: CommandContext,
): CommandResult {
  const trimmed = input.trim();
  if (trimmed === '') return { output: [] };

  const spaceIndex = trimmed.indexOf(' ');
  const rawCmd = spaceIndex === -1 ? trimmed : trimmed.slice(0, spaceIndex);
  const args = spaceIndex === -1 ? '' : trimmed.slice(spaceIndex + 1).trim();
  const cmd = rawCmd.toLowerCase();

  switch (cmd) {
    case 'whoami':
      return runWhoami();
    case 'help':
      return runHelp();
    case 'ls':
      return runLs(ctx, args);
    case 'cd':
      return runCd(ctx, args);
    case 'cat':
      return runCat(ctx, args);
    case 'clear':
      return { output: [], clear: true };
    case 'history':
      return runHistory(ctx);
    default:
      return { output: [`zsh: command not found: ${cmd}`] };
  }
}
