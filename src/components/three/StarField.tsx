'use client'

import { ReactElement, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'

interface StarFieldProps {
  compact?: boolean
  count?: number
  lightMode?: boolean
  scrollReactive?: boolean
}

/** Procedural multi-depth starfield + Drei sparkles that drift smoothly on scroll. */
export default function StarField({
  compact = false,
  count,
  lightMode = false,
  scrollReactive = true,
}: StarFieldProps): ReactElement {
  const groupRef = useRef<THREE.Group>(null)
  const starCount = count ?? (compact ? 48 : 130)

  const positions = useMemo(() => {
    const arr = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i += 1) {
      const seed = i + 1
      arr[i * 3] = Math.sin(seed * 127.1) * 4.4
      arr[i * 3 + 1] = Math.sin(seed * 311.7) * 3.6
      arr[i * 3 + 2] = -1.6 - ((seed * 37) % 100) / 22
    }
    return arr
  }, [starCount])

  useFrame((state, delta) => {
    const g = groupRef.current
    if (!g) return
    g.rotation.z += delta * 0.018
    if (scrollReactive) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const progress = window.scrollY / max
      g.rotation.y = state.clock.elapsedTime * 0.025 + progress * 0.75
      g.position.y = -progress * 0.55
    }
  })

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={lightMode ? '#0369a1' : '#bae6fd'}
          size={0.022}
          transparent
          opacity={lightMode ? 0.25 : 0.58}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <Sparkles
        count={compact ? 18 : 42}
        scale={[5.2, 4.2, 3.2]}
        size={compact ? 1.5 : 2.1}
        speed={0.32}
        opacity={lightMode ? 0.22 : 0.5}
        color={lightMode ? '#3b82f6' : '#38bdf8'}
      />
    </group>
  )
}
