/**
 * Minimal view state store for cross-island communication.
 * Zero dependencies, works in both React and Astro islands.
 */

import type { View } from './viewState';

export type { View };
export type ViewType = View;

let activeView: ViewType = 'resume';
const listeners = new Set<(view: ViewType) => void>();

export const viewStore = {
  get: (): ViewType => activeView,
  set: (view: ViewType) => {
    activeView = view;
    listeners.forEach((fn) => fn(view));
  },
  subscribe: (fn: (view: ViewType) => void): (() => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};