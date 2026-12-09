export const GRADIENT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export const GRADIENT_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uLightMix;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    vec2 ptr = (uPointer - 0.5) * aspect;

    float t = uTime * 0.12;
    float scrollShift = uScroll * 2.2;

    vec2 q = vec2(
      fbm(uv * 1.45 + vec2(0.0, t + scrollShift * 0.32)),
      fbm(uv * 1.45 + vec2(4.2, -t * 0.8 + scrollShift * 0.22))
    );
    float ridge = fbm(uv * 1.85 + q * 1.35 + vec2(t * 0.35, -scrollShift * 0.18));

    float contour = smoothstep(0.44, 0.55, sin((ridge + uScroll * 0.6) * 13.0) * 0.5 + 0.5);
    float distPtr = length(uv - ptr);
    float pointerGlow = exp(-distPtr * 3.5) * 0.35;

    vec3 electricBlue = vec3(0.23, 0.51, 0.96);
    vec3 cyan = vec3(0.13, 0.83, 0.93);
    vec3 violet = vec3(0.55, 0.36, 0.96);

    float band = smoothstep(0.22, 0.82, ridge);
    vec3 aurora = mix(violet, electricBlue, band);
    aurora = mix(aurora, cyan, smoothstep(0.52, 0.94, q.x) * 0.6 + pointerGlow);
    aurora += cyan * contour * 0.16;

    float vignette = 1.0 - smoothstep(0.35, 1.15, length(uv));
    float alpha = (0.04 + band * 0.08 + pointerGlow * 0.14) * vignette;
    alpha *= mix(1.0, 0.52, uLightMix);

    gl_FragColor = vec4(aurora, clamp(alpha, 0.0, 0.22));
  }
`
