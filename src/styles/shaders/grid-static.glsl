precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uGridColor;
uniform vec3 uBgColor;
uniform float uScanlineIntensity;

#define PI 3.14159265359

float sdGrid(vec3 p, float spacing, float thickness) {
  vec3 q = mod(p, spacing) - spacing * 0.5;
  return max(max(abs(q.x) - thickness, abs(q.z) - thickness), abs(q.y));
}

vec3 raymarch(vec3 ro, vec3 rd) {
  float t = 0.0;
  vec3 col = vec3(0.0);
  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    float d = sdGrid(p * 2.0, 1.0, 0.02);
    if (d < 0.001) {
      col = uGridColor * (1.0 - t * 0.1);
      break;
    }
    t += max(d, 0.01);
    if (t > 50.0) break;
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec3 ro = vec3(0.0, 1.5, -3.0);
  vec3 rd = normalize(vec3(uv, 1.0));

  vec3 color = uBgColor + raymarch(ro, rd);

  // Scanlines
  float scanline = sin(gl_FragCoord.y * 2.0 + uTime * 10.0) * uScanlineIntensity;
  color += vec3(scanline * 0.1);

  // Vignette the drawn content only, so the substrate stays exactly uBgColor
  // at the edges (html's background) while the grid still fades out.
  float vignette = 1.0 - length(uv) * 0.5;
  color = uBgColor + (color - uBgColor) * vignette;

  gl_FragColor = vec4(color, 1.0);
}
