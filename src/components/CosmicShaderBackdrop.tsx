'use client'

import { Component, ReactElement, ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    )
  } catch {
    return false
  }
}

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const BACKDROP_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const BACKDROP_FRAGMENT_SHADER = /* glsl */ `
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

    float t = uTime * 0.14;
    float scrollShift = uScroll * 2.4;

    vec2 q = vec2(
      fbm(uv * 1.45 + vec2(0.0, t + scrollShift * 0.35)),
      fbm(uv * 1.45 + vec2(4.2, -t * 0.8 + scrollShift * 0.25))
    );
    float ridge = fbm(uv * 1.85 + q * 1.4 + vec2(t * 0.4, -scrollShift * 0.2));

    // Smooth plasma contour lines that shift gently while scrolling
    float contour = smoothstep(0.42, 0.54, sin((ridge + uScroll * 0.65) * 14.0) * 0.5 + 0.5);

    // Subtle pointer aura
    float distPtr = length(uv - ptr);
    float pointerGlow = exp(-distPtr * 3.4) * 0.35;

    vec3 crimson = vec3(1.0, 0.18, 0.33);
    vec3 cyan = vec3(0.0, 0.94, 1.0);
    vec3 violet = vec3(0.66, 0.33, 0.97);

    float band = smoothstep(0.22, 0.82, ridge);
    vec3 aurora = mix(violet, cyan, band);
    aurora = mix(aurora, crimson, smoothstep(0.55, 0.95, q.x) * 0.55 + pointerGlow);
    aurora += cyan * contour * 0.18;

    float vignette = 1.0 - smoothstep(0.35, 1.15, length(uv));
    float alpha = (0.045 + band * 0.08 + pointerGlow * 0.14) * vignette;
    alpha *= mix(1.0, 0.55, uLightMix);

    gl_FragColor = vec4(aurora, clamp(alpha, 0.0, 0.22));
  }
`

function ShaderAuroraPlane({ lightMode }: { lightMode: boolean }): ReactElement {
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 })
  const scrollRef = useRef(0)
  const { size } = useThree()

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uLightMix: { value: lightMode ? 1 : 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(1, 1) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      pointerRef.current.tx = e.clientX / Math.max(1, window.innerWidth)
      pointerRef.current.ty = 1 - e.clientY / Math.max(1, window.innerHeight)
    }
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollRef.current = window.scrollY / max
    }
    onScroll()
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useFrame((state) => {
    const mat = materialRef.current
    if (!mat) return
    const p = pointerRef.current
    p.x += (p.tx - p.x) * 0.05
    p.y += (p.ty - p.y) * 0.05
    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uScroll.value += (scrollRef.current - mat.uniforms.uScroll.value) * 0.06
    mat.uniforms.uLightMix.value += ((lightMode ? 1 : 0) - mat.uniforms.uLightMix.value) * 0.08
    mat.uniforms.uPointer.value.set(p.x, p.y)
    mat.uniforms.uResolution.value.set(size.width, size.height)
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={BACKDROP_VERTEX_SHADER}
        fragmentShader={BACKDROP_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}

function ScrollSparkleField({ compact, lightMode }: { compact: boolean; lightMode: boolean }): ReactElement {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const g = groupRef.current
    if (!g) return
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const scrollProgress = window.scrollY / max
    g.rotation.y = state.clock.elapsedTime * 0.03 + scrollProgress * 0.9
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.08) * 0.08 + scrollProgress * 0.35
    g.position.y = -scrollProgress * 0.65
  })

  return (
    <group ref={groupRef}>
      <Sparkles
        count={compact ? 18 : 38}
        scale={[7, 5, 3]}
        size={compact ? 1.5 : 2.1}
        speed={0.28}
        opacity={lightMode ? 0.25 : 0.48}
        color={lightMode ? '#0369a1' : '#38bdf8'}
      />
    </group>
  )
}

export default function CosmicShaderBackdrop(): ReactElement | null {
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const mode = useAppSelector((s) => s.theme.mode)
  const reduce = useSafeReducedMotion()
  const [ready, setReady] = useState(false)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    if (lowFx || reduce) return
    if (
      'connection' in navigator &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    ) {
      return
    }
    if (!hasWebGL()) return
    setCompact(window.matchMedia('(max-width: 768px)').matches)
    setReady(true)
  }, [lowFx, reduce])

  if (!ready || lowFx || reduce) return null

  const lightMode = mode === 'daybreak'

  return (
    <WebGLErrorBoundary>
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      >
        <Canvas
          dpr={[1, compact ? 1 : 1.35]}
          camera={{ position: [0, 0, 4], fov: 45 }}
          gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
        >
          <ShaderAuroraPlane lightMode={lightMode} />
          <ScrollSparkleField compact={compact} lightMode={lightMode} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}
