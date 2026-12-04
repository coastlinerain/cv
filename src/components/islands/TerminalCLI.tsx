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

/**
 * Below-the-fold terminal island. Renders a prompt, a single text input, a
 * scrollable output buffer, and command history, backed by the virtual
 * filesystem and command registry in `lib/cli`. Persists `cwd` and `history`
 * to `sessionStorage`. Reached from the `/tty` page or via
 * `Cmd/Ctrl + K`. On touch devices, a successful `ls` renders tappable
 * entries that pre-fill the next command.
 */
export default function TerminalCLI({ projects }: Props) {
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
      className="relative border-t border-border"
    >
      <div className="w-full">
        <div data-testid="crt-panel" className="crt">
          <div className="flex items-center gap-2 border-b border-[color:var(--shadow-deep)] px-3 py-1 text-[12px] text-[color:var(--crt-muted)]">
            <span>terminal — {cwd}</span>
          </div>

          <div
            ref={bufferRef}
            className="max-h-80 overflow-y-auto px-3 py-2 text-[15px]"
          >
            {output.length === 0 ? (
              <div className="text-[color:var(--crt-muted)]">
                Type{' '}
                <span className="text-[color:var(--phosphor)]">help</span> to
                list commands.
              </div>
            ) : (
              output.map((line, index) => (
                <div
                  key={index}
                  className={cn(
                    'whitespace-pre-wrap break-words',
                    line.startsWith('$ ')
                      ? 'text-[color:var(--phosphor)]'
                      : 'text-[color:var(--crt-muted)]',
                  )}
                >
                  {line}
                </div>
              ))
            )}
          </div>

          {isTouch && suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-[color:var(--shadow-deep)] px-3 py-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.label}
                  type="button"
                  onClick={() => applySuggestion(suggestion.command)}
                  className="border border-[color:var(--crt-muted)] px-2 py-1 text-[12px] text-[color:var(--phosphor)] hover:bg-[color:var(--crt-muted)] hover:text-[color:var(--ink)]"
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 border-t border-[color:var(--shadow-deep)] px-3 py-2 text-[15px]">
            <span className="text-[color:var(--phosphor)]" aria-hidden="true">
              $
            </span>
            <span className="text-[color:var(--crt-muted)]" aria-hidden="true">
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
              className="flex-1 bg-transparent text-[color:var(--phosphor)] outline-none placeholder:text-[color:var(--crt-muted)]"
              placeholder="type a command (try `help`)"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
