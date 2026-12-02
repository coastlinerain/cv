/**
 * Minimal pass-through vertex shader used when no custom vertex stage is
 * needed. Declares a 2D position attribute and writes it straight through as
 * the clip-space position (z = 0, w = 1).
 */
export const DEFAULT_VERTEX_SOURCE = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

/**
 * Compiles a single GLSL shader and returns the compiled shader object.
 *
 * @param gl - The WebGL rendering context.
 * @param type - The shader type (e.g. `gl.VERTEX_SHADER` or `gl.FRAGMENT_SHADER`).
 * @param source - The GLSL source string.
 * @returns The compiled shader.
 * @throws {Error} If shader creation fails, or compilation fails with the
 *   GLSL info log as the message.
 */
export function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('Unable to create shader.');
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'Unknown shader compile error.';
    throw new Error(log);
  }

  return shader;
}

/**
 * Compiles a vertex and fragment shader, attaches both to a program, and
 * links them into a ready-to-use WebGL program.
 *
 * @param gl - The WebGL rendering context.
 * @param vertexSource - The GLSL vertex shader source.
 * @param fragmentSource - The GLSL fragment shader source.
 * @returns The linked program.
 * @throws {Error} If program creation or linking fails with the program info
 *   log as the message.
 */
export function createProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram {
  const program = gl.createProgram();
  if (!program) {
    throw new Error('Unable to create program.');
  }

  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? 'Unknown program link error.';
    throw new Error(log);
  }

  return program;
}

/**
 * Looks up the location of a uniform variable within a linked program.
 *
 * @param gl - The WebGL rendering context.
 * @param program - The linked program.
 * @param name - The uniform variable name.
 * @returns The uniform location, or `null` if the uniform is not found or
 *   inactive.
 */
export function getUniformLocation(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  name: string,
): WebGLUniformLocation | null {
  return gl.getUniformLocation(program, name);
}
