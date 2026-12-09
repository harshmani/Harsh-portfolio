export const DISTORTION_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec2 vUv;
  varying float vRipple;

  void main() {
    vUv = uv;
    float dist = length(uv - 0.5);
    float ripple = sin(dist * 18.0 - uTime * 3.2) * exp(-dist * 3.6) * uHover;
    vRipple = ripple;
    vec3 pos = position + normal * (ripple * 0.04);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const DISTORTION_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec2 vUv;
  varying float vRipple;

  void main() {
    float wave = sin((vUv.x + vUv.y) * 8.0 + uTime * 1.4) * 0.5 + 0.5;
    vec3 blue = vec3(0.23, 0.51, 0.96);
    vec3 cyan = vec3(0.13, 0.83, 0.93);
    vec3 col = mix(blue, cyan, wave + vRipple * 2.0);
    float alpha = (0.06 + uHover * 0.08) * (1.0 - length(vUv - 0.5) * 1.2);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.18));
  }
`
