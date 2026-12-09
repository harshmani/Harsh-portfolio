export const GRADIENT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Lightweight single-pass analytical aurora shader (zero nested fBm loops for silky 60fps).
export const GRADIENT_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uLightMix;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  varying vec2 vUv;

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    vec2 ptr = (uPointer - 0.5) * aspect;

    float t = uTime * 0.22;
    float s = uScroll * 3.14159;

    float wave1 = sin(uv.x * 2.4 + t + cos(uv.y * 1.9 - s * 0.5));
    float wave2 = cos(uv.y * 2.6 - t * 0.8 + sin(uv.x * 2.1 + s * 0.4));
    float band = smoothstep(-0.65, 0.85, (wave1 + wave2) * 0.5);

    float distPtr = length(uv - ptr);
    float pointerGlow = exp(-distPtr * 3.2) * 0.3;

    vec3 electricBlue = vec3(0.23, 0.51, 0.96);
    vec3 cyan = vec3(0.13, 0.83, 0.93);
    vec3 violet = vec3(0.55, 0.36, 0.96);

    vec3 aurora = mix(violet, electricBlue, band);
    aurora = mix(aurora, cyan, smoothstep(0.35, 0.95, wave1 * 0.5 + 0.5) * 0.55 + pointerGlow);

    float vignette = 1.0 - smoothstep(0.4, 1.25, length(uv));
    float alpha = (0.03 + band * 0.065 + pointerGlow * 0.12) * vignette;
    alpha *= mix(1.0, 0.45, uLightMix);

    gl_FragColor = vec4(aurora, clamp(alpha, 0.0, 0.18));
  }
`
