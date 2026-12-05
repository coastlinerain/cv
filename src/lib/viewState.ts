/**
 * The landing page's three exclusive views, serialized as `?view=` so a view
 * is linkable and the browser's Back/Forward buttons work.
 */
export type View = 'resume' | 'projects' | 'terminal';

/** Views in tab order. */
export const VIEWS: readonly View[] = ['resume', 'projects', 'terminal'];

/** The view shown when the URL carries no (or an invalid) `view` param. */
export const DEFAULT_VIEW: View = 'resume';

function isView(value: string | null): value is View {
  return value !== null && (VIEWS as readonly string[]).includes(value);
}

/**
 * Reads the active view from a query string (with or without the leading
 * `?`). Unknown or missing values fall back to {@link DEFAULT_VIEW}.
 */
export function parseView(search: string): View {
  const params = new URLSearchParams(
    search.startsWith('?') ? search.slice(1) : search,
  );
  const candidate = params.get('view');
  return isView(candidate) ? candidate : DEFAULT_VIEW;
}

/** Canonical href for a view; the default view omits the query string. */
export function viewHref(view: View): string {
  return view === DEFAULT_VIEW ? '/' : `/?view=${view}`;
}
