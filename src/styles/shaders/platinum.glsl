precision highp float;

// Platinum Dither CRT — the System 7 desktop pattern rendered as a CRT.
// Constant cost per pixel: no raymarch loop, no dynamic array indexing.

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uDitherDark;
uniform vec3 uDitherLight;
uniform float uDitherSize;
uniform float uMoireAngle;
uniform float uScanlinePitch;
uniform float uScanlineAlpha;
uniform float uRefreshSpeed;
uniform float uVignette;
uniform float uFlicker;

// 2×2 ordered dither. The arithmetic form avoids GLSL ES 1.0's
// restricted dynamic indexing of matrices/arrays.
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}

float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

float bayer8(vec2 a) {
  return bayer4(0.5 * a) * 0.25 + bayer2(a);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uResolution;

  // Slow moiré: two diagonal line fields at slightly different angles.
  float a1 = radians(uMoireAngle);
  float a2 = radians(uMoireAngle + 0.4);
  vec2 d1 = vec2(cos(a1), sin(a1));
  vec2 d2 = vec2(cos(a2), sin(a2));
  float l1 = 0.5 + 0.5 * sin(dot(px, d1) * 0.08 + uTime * 0.15);
  float l2 = 0.5 + 0.5 * sin(dot(px, d2) * 0.082 - uTime * 0.11);
  float bands = l1 * l2;

  // 1-bit ordered dither between the two desktop grays.
  float density = clamp(uv.y * 0.55 + bands * 0.55, 0.0, 1.0);
  float threshold =
      uDitherSize < 3.0 ? bayer2(px)
    : uDitherSize < 6.0 ? bayer4(px)
    : bayer8(px);
  vec3 color = mix(uDitherDark, uDitherLight, step(threshold, density));

  // CRT scanlines, faintly phosphor-tinted.
  float scan = 0.5 + 0.5 * sin(px.y * 6.28318 / uScanlinePitch);
  color += vec3(0.2, 1.0, 0.4) * scan * uScanlineAlpha;

  // Rolling refresh bar.
  float band = exp(-pow((uv.y - fract(uTime * uRefreshSpeed)) * 8.0, 2.0));
  color += vec3(0.05) * band;

  // Vignette.
  float edge = smoothstep(0.4, 1.1, length(uv - 0.5) * 1.4);
  color *= 1.0 - uVignette * edge;

  // Flicker.
  color *= 1.0 + sin(uTime * 3.14159) * uFlicker;

  gl_FragColor = vec4(color, 1.0);
}
