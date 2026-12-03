import { describe, expect, it } from 'vitest';
import { DEFAULT_VIEW, VIEWS, parseView, viewHref } from './viewState';

describe('parseView', () => {
  it.each([
    ['?view=resume', 'resume'],
    ['?view=projects', 'projects'],
    ['?view=terminal', 'terminal'],
  ])('parses %s', (search, expected) => {
    expect(parseView(search)).toBe(expected);
  });

  it.each(['', '?', '?view=', '?view=nope', '?foo=1'])(
    'falls back to the default for %s',
    (search) => {
      expect(parseView(search)).toBe(DEFAULT_VIEW);
    },
  );

  it('ignores other params', () => {
    expect(parseView('?utm=x&view=terminal')).toBe('terminal');
  });
});

describe('viewHref', () => {
  it('omits the default view', () => {
    expect(viewHref('resume')).toBe('/');
  });
  it('serializes the other views', () => {
    expect(viewHref('projects')).toBe('/?view=projects');
    expect(viewHref('terminal')).toBe('/?view=terminal');
  });
});

describe('VIEWS', () => {
  it('lists the three views in tab order', () => {
    expect(VIEWS).toEqual(['resume', 'projects', 'terminal']);
  });
});
