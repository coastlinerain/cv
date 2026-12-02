import { describe, expect, it } from 'vitest';
import {
  compileShader,
  createProgram,
  DEFAULT_VERTEX_SOURCE,
  getUniformLocation,
} from './shader';

const fakeGl = (overrides = {}) =>
  ({
    createShader: () => ({}),
    shaderSource: () => {},
    compileShader: () => {},
    getShaderParameter: () => true, // GL_COMPILE_STATUS
    createProgram: () => ({}),
    attachShader: () => {},
    linkProgram: () => {},
    getProgramParameter: () => true, // GL_LINK_STATUS
    getShaderInfoLog: () => '',
    getProgramInfoLog: () => '',
    ...overrides,
  }) as unknown as WebGLRenderingContext;

describe('compileShader', () => {
  it('returns a shader when compile succeeds', () => {
    expect(compileShader(fakeGl(), 0x8b30, 'void main(){}')).toBeDefined();
  });
  it('throws the info log when compile fails', () => {
    const gl = fakeGl({
      getShaderParameter: () => false,
      getShaderInfoLog: () => 'bad glsl',
    });
    expect(() => compileShader(gl, 0x8b30, 'nope')).toThrow(/bad glsl/);
  });
});

describe('createProgram', () => {
  it('throws the program info log when linking fails', () => {
    const gl = fakeGl({
      getProgramParameter: () => false,
      getProgramInfoLog: () => 'link failed',
    });
    expect(() => createProgram(gl, 'v', 'f')).toThrow(/link failed/);
  });
});

describe('DEFAULT_VERTEX_SOURCE', () => {
  it('declares a position attribute and writes gl_Position', () => {
    expect(DEFAULT_VERTEX_SOURCE).toContain('attribute vec2 aPosition;');
    expect(DEFAULT_VERTEX_SOURCE).toContain('gl_Position');
  });
});

describe('getUniformLocation', () => {
  it('returns the uniform location from gl', () => {
    const gl = fakeGl({ getUniformLocation: () => ({}) });
    const program = {} as unknown as WebGLProgram;
    expect(getUniformLocation(gl, program, 'uTime')).toBeDefined();
  });
  it('returns null when the uniform is not found', () => {
    const gl = fakeGl({ getUniformLocation: () => null });
    const program = {} as unknown as WebGLProgram;
    expect(getUniformLocation(gl, program, 'missing')).toBeNull();
  });
});
