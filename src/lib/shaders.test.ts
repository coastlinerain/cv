import { describe, expect, it } from 'vitest';
import { BG_COLOR, DEFAULT_DEMO_ID, SHADER_DEMOS } from './shaders';
import { palette } from './theme';

const source = SHADER_DEMOS.find((d) => d.id === DEFAULT_DEMO_ID)!.source;

describe('shader registry', () => {
  it('defaults to platinum with three dither densities', () => {
    expect(DEFAULT_DEMO_ID).toBe('platinum');
    expect(SHADER_DEMOS.map((d) => d.id)).toEqual([
      'platinum',
      'coarse',
      'fine',
    ]);
    expect(SHADER_DEMOS.map((d) => d.ditherSize)).toEqual([4, 2, 8]);
  });

  it('uses the desktop token as the clear color', () => {
    expect(BG_COLOR).toBe(palette.desktop);
  });
});

describe('platinum fragment source', () => {
  it('declares the CRT uniform contract', () => {
    for (const uniform of [
      'uTime',
      'uResolution',
      'uDitherDark',
      'uDitherLight',
      'uDitherSize',
      'uMoireAngle',
      'uScanlinePitch',
      'uScanlineAlpha',
      'uRefreshSpeed',
      'uVignette',
      'uFlicker',
    ]) {
      expect(source).toContain(uniform);
    }
  });

  it('has no raymarch loop and no stale grid uniform', () => {
    expect(source).not.toMatch(/for\s*\(/);
    expect(source).not.toContain('uGridColor');
  });
});
