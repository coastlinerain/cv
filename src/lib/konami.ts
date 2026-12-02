/**
 * The Konami code key sequence, in the order each key must be pressed.
 * Arrow keys are matched by their `KeyboardEvent.key` values (`ArrowUp`,
 * `ArrowDown`, `ArrowLeft`, `ArrowRight`); the trailing `b`/`a` letters are
 * matched case-insensitively so the code still works while Shift is held.
 */
export const KONAMI_SEQUENCE: string[] = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

/**
 * Normalize a single `KeyboardEvent.key` value for matching against the
 * sequence. Single-character keys (letters, digits, punctuation) are
 * lower-cased so modifier-held letters still match, while named keys such as
 * `ArrowUp` are returned unchanged (they have no case).
 *
 * @param key - The raw `KeyboardEvent.key` value.
 * @returns The normalized key.
 */
function normalizeKey(key: string): string {
  return key.length === 1 ? key.toLowerCase() : key;
}

/**
 * Attach a `keydown` listener that watches for the Konami code and invokes
 * `onSuccess` once each time the full sequence is completed. The internal
 * buffer resets after a successful match, on an unexpected key, or when the
 * unexpected key is itself the first key of the sequence (in which case the
 * buffer restarts at position one rather than dropping to zero).
 *
 * @param onSuccess - Called once per completed sequence.
 * @param target - The event target to listen on (defaults to `window`).
 * @returns A cleanup function that removes the `keydown` listener.
 */
export function createKonamiListener(
  onSuccess: () => void,
  target: Window = window,
): () => void {
  let index = 0;

  const handler = (event: KeyboardEvent): void => {
    const key = normalizeKey(event.key);

    if (key === KONAMI_SEQUENCE[index]) {
      index += 1;
      if (index === KONAMI_SEQUENCE.length) {
        index = 0;
        onSuccess();
      }
      return;
    }

    index = key === KONAMI_SEQUENCE[0] ? 1 : 0;
  };

  target.addEventListener('keydown', handler);

  return () => {
    target.removeEventListener('keydown', handler);
  };
}
