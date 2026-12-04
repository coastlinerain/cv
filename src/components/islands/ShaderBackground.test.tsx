import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ShaderBackground from './ShaderBackground';

// jsdom has no WebGL; the island must not throw when canvas.getContext('webgl')
// is null and must still render the (empty) fixed canvas.
const getContextSpy = vi
  .spyOn(HTMLCanvasElement.prototype, 'getContext')
  .mockReturnValue(null);

let rafCallback: FrameRequestCallback | null = null;
vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
  rafCallback = callback;
  return 1;
});
vi.stubGlobal('cancelAnimationFrame', () => {});

/** Minimal WebGL stub: enough for the compile/bind/draw call sequence. */
function createFakeGl() {
  const uniform1f = vi.fn();
  const uniform3f = vi.fn();
  const drawArrays = vi.fn();
  const gl = {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    COMPILE_STATUS: 3,
    LINK_STATUS: 4,
    ARRAY_BUFFER: 5,
    STATIC_DRAW: 6,
    FLOAT: 7,
    TRIANGLES: 8,
    COLOR_BUFFER_BIT: 9,
    createShader: vi.fn(() => ({})),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    getShaderInfoLog: vi.fn(() => ''),
    createProgram: vi.fn(() => ({})),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    getProgramInfoLog: vi.fn(() => ''),
    getUniformLocation: vi.fn(() => ({})),
    createBuffer: vi.fn(() => ({})),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    viewport: vi.fn(),
    clearColor: vi.fn(),
    clear: vi.fn(),
    useProgram: vi.fn(),
    uniform1f,
    uniform2f: vi.fn(),
    uniform3f,
    drawArrays,
    deleteBuffer: vi.fn(),
    deleteProgram: vi.fn(),
  };
  return {
    gl: gl as unknown as WebGLRenderingContext,
    uniform1f,
    uniform3f,
    drawArrays,
  };
}

describe('ShaderBackground', () => {
  it('renders a fixed, decorative canvas and degrades gracefully without WebGL', () => {
    const { container } = render(<ShaderBackground />);

    const canvas = container.querySelector('canvas');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas).toHaveClass('fixed');
  });

  it('draws with the dither-dark substrate (#1B1B1B) and 4×4 default', () => {
    const { gl, uniform1f, uniform3f, drawArrays } = createFakeGl();
    getContextSpy.mockReturnValue(gl);
    rafCallback = null;

    render(<ShaderBackground />);

    // jsdom reports `document.hidden === false`, so the island schedules the
    // animation loop; run one synthetic frame and assert the draw happened.
    if (rafCallback) {
      act(() => rafCallback?.(16));
    }

    expect(drawArrays).toHaveBeenCalledWith(gl.TRIANGLES, 0, 6);
    expect(uniform3f).toHaveBeenCalledWith(
      expect.anything(),
      0x1b / 255,
      0x1b / 255,
      0x1b / 255,
    );
    expect(uniform1f).toHaveBeenCalledWith(expect.anything(), 4);
  });

  it('draws a single static frame and never schedules RAF under reduced motion', () => {
    const { gl, drawArrays } = createFakeGl();
    getContextSpy.mockReturnValue(gl);
    rafCallback = null;

    const matchMedia = vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);

    try {
      render(<ShaderBackground />);

      expect(rafCallback).toBeNull();
      expect(drawArrays).toHaveBeenCalledWith(gl.TRIANGLES, 0, 6);
    } finally {
      matchMedia.mockRestore();
    }
  });
});
