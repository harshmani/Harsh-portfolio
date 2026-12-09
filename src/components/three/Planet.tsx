'use client'

import { MutableRefObject, ReactElement, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import { LIQUID_FRAGMENT_SHADER, LIQUID_VERTEX_SHADER } from '@/shaders/liquid'

interface PlanetProps {
  compact?: boolean
  pointerRef: MutableRefObject<{ x: number; y: number; tx: number; ty: number }>
  children?: React.ReactNode
}

/** Floating GLSL-shaded planet with a subtle geodesic wireframe atmosphere. */
export default function Planet({ compact = false, pointerRef, children }: PlanetProps): ReactElement {
  const groupRef = useRef<THREE.Group>(null)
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
      groupRef.current.rotation.y +=
        delta * 0.14 + (p.x * 0.28 - groupRef.current.rotation.y) * 0.02
      groupRef.current.rotation.x +=
        (Math.sin(state.clock.elapsedTime * 0.32) * 0.1 + p.y * 0.22 - groupRef.current.rotation.x) *
        0.04
      const targetScale = 0.76 + heroProgress * 0.08
      const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.08)
      groupRef.current.scale.setScalar(nextScale)
    }

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, p.x * 0.24, 0.04)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, -p.y * 0.24, 0.04)
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <Float speed={1.5} rotationIntensity={0.32} floatIntensity={0.52}>
      <group ref={groupRef} scale={0.76}>
        <mesh>
          <icosahedronGeometry args={[1.08, compact ? 3 : 5]} />
          <shaderMaterial
            ref={shaderRef}
            uniforms={uniforms}
            vertexShader={LIQUID_VERTEX_SHADER}
            fragmentShader={LIQUID_FRAGMENT_SHADER}
            transparent
            depthWrite={false}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[1.15, 28, 20]} />
          <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.13} />
        </mesh>

        {children}
      </group>
    </Float>
  )
}
