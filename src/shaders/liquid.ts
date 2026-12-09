export const LIQUID_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  void main() {
    float wave =
      sin(position.x * 3.4 + uTime * 1.05) *
      cos(position.y * 3.1 - uTime * 0.85) *
      sin(position.z * 2.9 + uTime * 0.7);
    float disp = wave * (0.042 + uScroll * 0.032);
    vec3 displaced = position + normal * disp;

    vNormal = normalize(normalMatrix * normal);
    vPosition = displaced;
    vDisplacement = disp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`

export const LIQUID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  void main() {
    vec3 n = normalize(vNormal);
    float flow = sin(
      vPosition.y * 5.0 +
      sin(vPosition.x * 3.6 + uTime * 0.5) * 1.15 -
      uTime * 0.38 +
      uScroll * 2.8
    );
    float bands = smoothstep(-0.72, 0.82, flow);
    float rim = pow(1.0 - max(dot(n, vec3(0.0, 0.0, 1.0)), 0.0), 2.15);

    vec3 deepSpace = vec3(0.05, 0.09, 0.24);
    vec3 electricBlue = vec3(0.23, 0.51, 0.96);
    vec3 violet = vec3(0.55, 0.36, 0.96);
    vec3 cyan = vec3(0.13, 0.83, 0.93);

    vec3 color = mix(deepSpace, violet, bands * 0.78);
    color = mix(color, electricBlue, smoothstep(0.15, 0.85, flow) * 0.55);
    color = mix(color, cyan, smoothstep(0.68, 1.0, flow) * 0.52 + rim * 0.56);
    color += electricBlue * smoothstep(0.02, 0.06, vDisplacement) * 0.25;

    gl_FragColor = vec4(color, 0.93);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
