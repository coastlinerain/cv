import { describe, expect, it } from 'vitest';
import {
  CONTRAST_REQUIREMENTS,
  RADIUS,
  contrastRatio,
  palette,
  relativeLuminance,
} from './theme';

describe('palette', () => {
  it('defines every token as a 6-digit hex', () => {
    for (const [name, value] of Object.entries(palette)) {
      expect(value, name).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it('pins the Platinum values', () => {
    expect(palette.face).toBe('#DDDDDD');
    expect(palette.ink).toBe('#000000');
    expect(palette.selection).toBe('#000080');
    expect(palette.ditherDark).toBe('#1B1B1B');
  });

  it('keeps radius at zero', () => {
    expect(RADIUS).toBe(0);
  });
});

describe('contrastRatio', () => {
  it('returns 21 for black on white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#000000', '#DDDDDD')).toBeCloseTo(
      contrastRatio('#DDDDDD', '#000000'),
      5,
    );
  });

  it('throws on a malformed hex', () => {
    expect(() => relativeLuminance('#GGG')).toThrow(/hex/i);
  });
});

describe('contrast requirements', () => {
  it('meets every documented pair', () => {
    for (const { fg, bg, min } of CONTRAST_REQUIREMENTS) {
      const ratio = contrastRatio(palette[fg], palette[bg]);
      expect(ratio, `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
    }
  });
});
