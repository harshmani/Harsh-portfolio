export const GRADIENT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Lightweight wet-on-wet watercolor ink-wash shader.
// Light mode (uLightMix = 1.0): cobalt & Prussian blue washes pooling on white paper.
// Dark mode (uLightMix = 0.0): luminous white & chalk-silver washes floating on dark paper.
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

    float t = uTime * 0.16;
    float s = uScroll * 3.14159;

    float washA = sin(uv.x * 2.1 + t + cos(uv.y * 1.7 - s * 0.45));
    float washB = cos(uv.y * 2.3 - t * 0.75 + sin(uv.x * 1.9 + s * 0.35));
    float ripple = sin(length(uv * 2.6) - t * 0.9 + washA * 0.8);
    float pigment = smoothstep(-0.55, 0.88, (washA + washB) * 0.42 + ripple * 0.16);

    float distPtr = length(uv - ptr);
    float pointerWash = exp(-distPtr * 2.8) * 0.28;

    // Light mode: Cobalt / Prussian Blue fountain-pen watercolor wash
    vec3 cobaltDeep = vec3(0.06, 0.22, 0.72);
    vec3 ceruleanWash = vec3(0.14, 0.40, 0.90);
    vec3 lightWash = mix(cobaltDeep, ceruleanWash, pigment);

    // Dark mode: Luminous chalk-white & faint moonlit silver wash
    vec3 chalkWhite = vec3(0.95, 0.95, 0.92);
    vec3 silverInk = vec3(0.74, 0.82, 0.96);
    vec3 darkWash = mix(silverInk, chalkWhite, pigment);

    vec3 inkWash = mix(darkWash, lightWash, uLightMix);

    float vignette = 1.0 - smoothstep(0.35, 1.32, length(uv));
    float alpha = (0.02 + pigment * 0.055 + pointerWash * 0.10) * vignette;
    alpha *= mix(0.85, 1.0, uLightMix);

    gl_FragColor = vec4(inkWash, clamp(alpha, 0.0, 0.14));
  }
`
