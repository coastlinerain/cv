precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uGridColor;
uniform vec3 uBgColor;
uniform float uScanlineIntensity;

float hash(float n) {
  return fract(sin(n) * 43758.5453123);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float t = uTime * 0.15;

  vec3 color = uBgColor;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 c = vec2(
      hash(fi * 13.1) * 2.0 - 1.0 + sin(t + fi * 2.1) * 0.4,
      hash(fi * 7.7) * 2.0 - 1.0 + cos(t * 1.3 + fi * 1.7) * 0.4,
    );
    float r = 0.4 + hash(fi * 3.3) * 0.3;
    float d = length(uv - c);
    float glow = max(1.0 - d / r, 0.0);
    color += uGridColor * glow * glow * 0.35;
  }

  float scanline = sin(gl_FragCoord.y * 2.0) * uScanlineIntensity;
  color += vec3(scanline * 0.06);

  gl_FragColor = vec4(color, 1.0);
}
