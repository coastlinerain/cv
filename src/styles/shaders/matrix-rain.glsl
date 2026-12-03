precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uGridColor;
uniform vec3 uBgColor;
uniform float uScanlineIntensity;

float hash(float p) {
  return fract(sin(p) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / uResolution.y;

  float cells = 28.0;
  float cx = floor(uv.x * cells * aspect);
  float cy = floor(uv.y * cells);

  float seed = hash(cx);
  float speed = 0.4 + seed * 0.8;
  float head = fract(seed - uTime * speed * 0.3) * (cells + 10.0);

  float trail = clamp(1.0 - (cy - head) * 0.3, 0.0, 1.0) * step(head, cy);
  float glyph = step(
    0.85,
    hash(cx * 7.3 + cy * 13.1 + floor(uTime * 4.0 + seed * 50.0))
  );

  vec3 color = uBgColor + uGridColor * glyph * trail;

  float scanline = sin(gl_FragCoord.y * 2.0) * uScanlineIntensity;
  color += vec3(scanline * 0.08);

  gl_FragColor = vec4(color, 1.0);
}
