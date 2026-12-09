'use client'

import { ReactElement, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface OrbitalSystemProps {
  compact?: boolean
}

/** Dual tilted orbital rings and orbiting celestial satellites around the planet. */
export default function OrbitalSystem({ compact = false }: OrbitalSystemProps): ReactElement {
  const innerRingRef = useRef<THREE.Mesh>(null)
  const outerRingRef = useRef<THREE.Mesh>(null)
  const moonOneRef = useRef<THREE.Mesh>(null)
  const moonTwoRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (innerRingRef.current) innerRingRef.current.rotation.z += delta * 0.22
    if (outerRingRef.current) outerRingRef.current.rotation.z -= delta * 0.14

    if (moonOneRef.current) {
      moonOneRef.current.position.set(Math.cos(t * 0.65) * 1.48, Math.sin(t * 0.65) * 0.42, Math.sin(t * 0.65) * 1.25)
    }
    if (moonTwoRef.current) {
      moonTwoRef.current.position.set(
        Math.cos(-t * 0.42 + 2.1) * 1.76,
        Math.cos(-t * 0.42 + 2.1) * 0.55,
        Math.sin(-t * 0.42 + 2.1) * 1.45,
      )
    }
  })

  const segments = compact ? 52 : 96

  return (
    <>
      <mesh ref={innerRingRef} rotation={[1.08, 0.12, -0.22]}>
        <torusGeometry args={[1.48, 0.013, 6, segments]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.55} />
      </mesh>

      <mesh ref={outerRingRef} rotation={[0.74, -0.3, 0.58]}>
        <torusGeometry args={[1.76, 0.009, 5, segments]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.32} depthWrite={false} />
      </mesh>

      <mesh ref={moonOneRef}>
        <sphereGeometry args={[0.055, 14, 14]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.9} roughness={0.25} />
      </mesh>

      {!compact && (
        <mesh ref={moonTwoRef}>
          <octahedronGeometry args={[0.048, 0]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.8} roughness={0.3} />
        </mesh>
      )}
    </>
  )
}
