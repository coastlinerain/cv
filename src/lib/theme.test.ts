import { describe, expect, it } from 'vitest';
import {
  CONTRAST_REQUIREMENTS,
  DECOR_ONLY,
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

  it('pins the Workbench values', () => {
    expect(palette.desktop).toBe('#0B4FA8');
    expect(palette.desktopDeep).toBe('#083A7C');
    expect(palette.paper).toBe('#FFFFFF');
    expect(palette.chrome).toBe('#F2F2F2');
    expect(palette.ink).toBe('#16181A');
    expect(palette.inkMuted).toBe('#5A5F66');
    expect(palette.amber).toBe('#E8750A');
    expect(palette.selection).toBe('#0B4FA8');
  });

  it('never uses a decoration-only colour for text', () => {
    const textTokens = CONTRAST_REQUIREMENTS.flatMap(({ fg, bg }) => [fg, bg]);
    for (const decor of DECOR_ONLY) expect(textTokens).not.toContain(decor);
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
    expect(contrastRatio('#000000', '#0B4FA8')).toBeCloseTo(
      contrastRatio('#0B4FA8', '#000000'),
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
