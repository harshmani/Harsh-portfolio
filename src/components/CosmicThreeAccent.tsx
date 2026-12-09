'use client'

import { Component, ReactElement, ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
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

class HeroThreeErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  void main() {
    float wave =
      sin(position.x * 3.4 + uTime * 1.1) *
      cos(position.y * 3.2 - uTime * 0.85) *
      sin(position.z * 3.0 + uTime * 0.7);
    float disp = wave * (0.045 + uScroll * 0.03);
    vec3 displaced = position + normal * disp;

    vNormal = normalize(normalMatrix * normal);
    vPosition = displaced;
    vDisplacement = disp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  void main() {
    vec3 n = normalize(vNormal);
    float flow = sin(
      vPosition.y * 5.2 +
      sin(vPosition.x * 3.8 + uTime * 0.55) * 1.15 -
      uTime * 0.4 +
      uScroll * 3.0
    );
    float bands = smoothstep(-0.72, 0.82, flow);
    float rim = pow(1.0 - max(dot(n, vec3(0.0, 0.0, 1.0)), 0.0), 2.1);

    vec3 deep = vec3(0.09, 0.09, 0.34);
    vec3 violet = vec3(0.45, 0.27, 0.96);
    vec3 cyan = vec3(0.14, 0.82, 0.98);
    vec3 crimson = vec3(1.0, 0.18, 0.35);

    vec3 color = mix(deep, violet, bands * 0.82);
    color = mix(color, cyan, smoothstep(0.65, 1.0, flow) * 0.62 + rim * 0.48);
    color = mix(color, crimson, smoothstep(0.02, 0.06, vDisplacement) * 0.35 + rim * 0.16);

    gl_FragColor = vec4(color, 0.92);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

function OrbitalCore({
  compact,
  pointerRef,
}: {
  compact: boolean
  pointerRef: React.MutableRefObject<{ x: number; y: number; tx: number; ty: number }>
}): ReactElement {
  const groupRef = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const farRingRef = useRef<THREE.Mesh>(null)
  const shaderRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
    }),
    [],
  )

  useFrame((state, delta) => {
    const p = pointerRef.current
    p.x += (p.tx - p.x) * 0.04
    p.y += (p.ty - p.y) * 0.04

    const heroProgress = Math.min(1, window.scrollY / Math.max(1, window.innerHeight))

    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime
      shaderRef.current.uniforms.uScroll.value +=
        (heroProgress - shaderRef.current.uniforms.uScroll.value) * 0.08
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.16 + (p.x * 0.28 - groupRef.current.rotation.y) * 0.02
      groupRef.current.rotation.x +=
        (Math.sin(state.clock.elapsedTime * 0.35) * 0.1 + p.y * 0.22 - groupRef.current.rotation.x) * 0.04
      const targetScale = 0.76 + heroProgress * 0.08
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.08),
      )
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.22
    }
    if (farRingRef.current) {
      farRingRef.current.rotation.z -= delta * 0.15
    }

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, p.x * 0.22, 0.04)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, -p.y * 0.22, 0.04)
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <>
      <ambientLight intensity={1.1} color="#8bbcff" />
      <pointLight position={[2.2, 2.5, 3]} intensity={3.4} distance={12} color="#8b5cf6" />
      <pointLight position={[-3, -1.5, 1.5]} intensity={2.2} distance={10} color="#22d3ee" />

      <Sparkles
        count={compact ? 26 : 64}
        scale={[4.4, 3.8, 3.2]}
        size={compact ? 1.6 : 2.2}
        speed={0.35}
        opacity={0.62}
        color="#b8c9ff"
      />

      <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.55}>
        <group ref={groupRef} scale={0.76}>
          <mesh>
            <icosahedronGeometry args={[1.08, compact ? 3 : 5]} />
            <shaderMaterial
              ref={shaderRef}
              uniforms={uniforms}
              vertexShader={CORE_VERTEX_SHADER}
              fragmentShader={CORE_FRAGMENT_SHADER}
              transparent
              depthWrite={false}
            />
          </mesh>

          <mesh>
            <sphereGeometry args={[1.14, 28, 20]} />
            <meshBasicMaterial color="#70d9ff" wireframe transparent opacity={0.14} />
          </mesh>

          <mesh ref={ringRef} rotation={[1.08, 0.12, -0.22]}>
            <torusGeometry args={[1.48, 0.013, 6, compact ? 56 : 96]} />
            <meshBasicMaterial color="#97a4ff" transparent opacity={0.5} />
          </mesh>

          <mesh ref={farRingRef} rotation={[0.74, -0.3, 0.58]}>
            <torusGeometry args={[1.76, 0.009, 5, compact ? 56 : 96]} />
            <meshBasicMaterial color="#ff2d55" transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </group>
      </Float>
    </>
  )
}

/** React Three Fiber + Drei + Custom GLSL Shader orbital accent behind the hero portrait. */
export default function CosmicThreeAccent(): ReactElement | null {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const lowFx = useAppSelector((state) => state.theme.lowFx)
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
    const isSmall = window.matchMedia('(max-width: 640px)').matches
    const lowCores = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
    setCompact(isSmall || lowCores)
    setReady(true)

    const onPointerMove = (event: PointerEvent) => {
      const host = hostRef.current
      if (!host || event.pointerType === 'touch') return
      const rect = host.getBoundingClientRect()
      const within =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      pointerRef.current.tx = within
        ? (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5
        : 0
      pointerRef.current.ty = within
        ? (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5
        : 0
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [lowFx, reduce])

  if (!ready || lowFx || reduce) {
    return <div ref={hostRef} className="cosmic-three-accent" aria-hidden="true" />
  }

  return (
    <HeroThreeErrorBoundary>
      <div ref={hostRef} className="cosmic-three-accent" aria-hidden="true">
        <Canvas
          dpr={[1, compact ? 1 : 1.35]}
          camera={{ position: [0, 0, 5.2], fov: 36 }}
          gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
        >
          <OrbitalCore compact={compact} pointerRef={pointerRef} />
        </Canvas>
      </div>
    </HeroThreeErrorBoundary>
  )
}
