import { motion, useReducedMotion, type Variants } from 'framer-motion';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { executeCommand } from '@/lib/cli/commands';
import { createFilesystem, type Project } from '@/lib/cli/filesystem';
import { cn } from '@/lib/utils';

/**
 * Public contract for the terminal island. `projects` drives the virtual
 * filesystem at runtime; the content collection is wired in a later task.
 */
export interface Props {
  projects: Project[];
}

/** A tappable `ls` entry: the label shown and the command it pre-fills. */
interface Suggestion {
  label: string;
  command: string;
}

const CWD_KEY = 'cli:cwd';
const HISTORY_KEY = 'cli:history';

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

/**
 * Below-the-fold terminal island. Renders a prompt, a single text input, a
 * scrollable output buffer, and command history, backed by the virtual
 * filesystem and command registry in `lib/cli`. Persists `cwd` and `history`
 * to `sessionStorage`. Opened via the Hero CTA (links to `/tty`) or
 * `Cmd/Ctrl + K`. On touch devices, a successful `ls` renders tappable
 * entries that pre-fill the next command.
 */
export default function TerminalCLI({ projects }: Props) {
  const shouldReduceMotion = useReducedMotion();
  const reduce = Boolean(shouldReduceMotion);
  const inputRef = useRef<HTMLInputElement>(null);
  const bufferRef = useRef<HTMLDivElement>(null);

  const fs = useMemo(() => createFilesystem(projects), [projects]);

  const [output, setOutput] = useState<string[]>([]);
  const [cwd, setCwd] = useState<string>(() => {
    try {
      return sessionStorage.getItem(CWD_KEY) ?? '/';
    } catch {
      return '/';
    }
  });
  const [history, setHistory] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem(HISTORY_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isTouch, setIsTouch] = useState(false);

  const focusInput = () => inputRef.current?.focus();

  // Persist cwd + history.
  useEffect(() => {
    try {
      sessionStorage.setItem(CWD_KEY, cwd);
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Storage unavailable — persistence is best-effort.
    }
  }, [cwd, history]);

  // Cmd/Ctrl + K opens/focuses the terminal.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        focusInput();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Detect touch so a successful `ls` can render tappable entries.
  useEffect(() => {
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches
    ) {
      setIsTouch(true);
    }
    const onTouch = () => setIsTouch(true);
    window.addEventListener('touchstart', onTouch, {
      once: true,
      passive: true,
    });
    return () => window.removeEventListener('touchstart', onTouch);
  }, []);

  // Keep the newest output in view.
  useEffect(() => {
    const buffer = bufferRef.current;
    if (buffer) buffer.scrollTop = buffer.scrollHeight;
  }, [output]);

  const run = (raw: string) => {
    const command = raw.trim();
    const result = executeCommand(raw, { fs, cwd, history, projects });

    if (result.clear) {
      setOutput([]);
      setSuggestions([]);
    } else {
      setOutput((previous) => [
        ...previous,
        `$ ${cwd} ${command}`,
        ...result.output,
      ]);

      const token = command.split(/\s+/)[0]?.toLowerCase() ?? '';
      const isLs =
        token === 'ls' &&
        result.output.length > 0 &&
        !result.output[0].startsWith('ls:');
      setSuggestions(
        isLs
          ? result.output.map((entry) => ({
              label: entry,
              command: entry.endsWith('/')
                ? `cd ${entry.slice(0, -1)}`
                : `cat ${entry}`,
            }))
          : [],
      );
    }

    if (result.cwd) setCwd(result.cwd);
    if (result.navigateTo) window.location.assign(result.navigateTo);

    if (command) setHistory((previous) => [...previous, command]);
    setInput('');
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') run(input);
  };

  const applySuggestion = (command: string) => {
    setInput(command);
    inputRef.current?.focus();
  };

  return (
    <section
      id="cli"
      tabIndex={-1}
      onFocus={focusInput}
      onClick={focusInput}
      aria-label="Terminal"
      className="relative border-t border-border bg-background"
    >
      <motion.div
        variants={containerVariants}
        initial={reduce ? false : 'hidden'}
        animate={reduce ? false : 'visible'}
        className="mx-auto max-w-4xl px-6 py-20"
      >
        <div className="overflow-hidden rounded-lg border border-border bg-background">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2">
            <span
              className="h-3 w-3 rounded-full bg-error opacity-70"
              aria-hidden="true"
            />
            <span
              className="h-3 w-3 rounded-full bg-warning opacity-70"
              aria-hidden="true"
            />
            <span
              className="h-3 w-3 rounded-full bg-success opacity-70"
              aria-hidden="true"
            />
            <span className="ml-2 font-mono text-xs text-muted">
              terminal — {cwd}
            </span>
          </div>

          <div
            ref={bufferRef}
            className="max-h-80 overflow-y-auto px-4 py-3 font-mono text-sm"
          >
            {output.length === 0 ? (
              <div className="text-muted">
                Type <span className="text-accent">help</span> to list commands.
              </div>
            ) : (
              output.map((line, index) => (
                <div
                  key={index}
                  className={cn(
                    'whitespace-pre-wrap break-words',
                    line.startsWith('$ ') ? 'text-accent' : 'text-foreground',
                  )}
                >
                  {line}
                </div>
              ))
            )}
          </div>

          {isTouch && suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-border px-4 py-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.label}
                  type="button"
                  onClick={() => applySuggestion(suggestion.command)}
                  className="rounded-md border border-accent/40 bg-accent/10 px-2 py-1 font-mono text-xs text-accent transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 border-t border-border px-4 py-3 font-mono text-sm">
            <span className="text-accent" aria-hidden="true">
              $
            </span>
            <span className="text-muted" aria-hidden="true">
              {cwd}
            </span>
            <input
              ref={inputRef}
              type="text"
              aria-label="Terminal input"
              value={input}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setInput(event.target.value)
              }
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              className="flex-1 bg-transparent text-foreground outline-none placeholder:text-muted"
              placeholder="type a command (try `help`)"
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
