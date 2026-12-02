import { describe, expect, it } from 'vitest';
import { createKonamiListener, KONAMI_SEQUENCE } from './konami';

const makeWindow = () => {
  const handlers: Record<string, EventListener> = {};
  return {
    addEventListener: (e: string, h: EventListener) => { handlers[e] = h; },
    removeEventListener: (e: string) => { delete handlers[e]; },
    handlers,
  } as unknown as Window & { handlers: Record<string, EventListener> };
};

it('fires onSuccess after the full sequence', () => {
  const w = makeWindow();
  let fired = 0;
  createKonamiListener(() => fired++, w);
  for (const key of KONAMI_SEQUENCE) w.handlers.keydown?.({ key } as KeyboardEvent);
  expect(fired).toBe(1);
});

it('resets on a wrong key and does not fire', () => {
  const w = makeWindow();
  let fired = 0;
  createKonamiListener(() => fired++, w);
  w.handlers.keydown?.({ key: 'ArrowUp' } as KeyboardEvent);
  w.handlers.keydown?.({ key: 'x' } as KeyboardEvent);
  for (const key of KONAMI_SEQUENCE) w.handlers.keydown?.({ key } as KeyboardEvent);
  expect(fired).toBe(1);
});

describe('createKonamiListener review focus', () => {
  it('fires exactly once per completed sequence and resets for the next', () => {
    const w = makeWindow();
    let fired = 0;
    createKonamiListener(() => fired++, w);
    for (const key of KONAMI_SEQUENCE) w.handlers.keydown?.({ key } as KeyboardEvent);
    for (const key of KONAMI_SEQUENCE) w.handlers.keydown?.({ key } as KeyboardEvent);
    expect(fired).toBe(2);
  });

  it('tolerates b/a pressed while a modifier is held (case-insensitive)', () => {
    const w = makeWindow();
    let fired = 0;
    createKonamiListener(() => fired++, w);
    for (const key of KONAMI_SEQUENCE.slice(0, -2)) w.handlers.keydown?.({ key } as KeyboardEvent);
    w.handlers.keydown?.({ key: 'B' } as KeyboardEvent);
    w.handlers.keydown?.({ key: 'A' } as KeyboardEvent);
    expect(fired).toBe(1);
  });

  it('restarts rather than resets when the wrong key is itself the sequence start', () => {
    const w = makeWindow();
    let fired = 0;
    createKonamiListener(() => fired++, w);
    w.handlers.keydown?.({ key: 'ArrowUp' } as KeyboardEvent);
    w.handlers.keydown?.({ key: 'ArrowUp' } as KeyboardEvent);
    w.handlers.keydown?.({ key: 'ArrowDown' } as KeyboardEvent);
    // Wrong key at index 3, but 'ArrowUp' is the sequence start: restart at index 1.
    w.handlers.keydown?.({ key: 'ArrowUp' } as KeyboardEvent);
    for (const key of KONAMI_SEQUENCE.slice(1)) w.handlers.keydown?.({ key } as KeyboardEvent);
    expect(fired).toBe(1);
  });

  it('returns a cleanup that removes the keydown listener', () => {
    const w = makeWindow();
    const cleanup = createKonamiListener(() => {}, w);
    expect(w.handlers.keydown).toBeDefined();
    cleanup();
    expect(w.handlers.keydown).toBeUndefined();
  });
});
