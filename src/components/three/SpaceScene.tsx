'use client'

import { Component, MutableRefObject, ReactElement, ReactNode, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import Planet from './Planet'
import OrbitalSystem from './OrbitalSystem'
import StarField from './StarField'

export function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl')),
    )
  } catch {
    return false
  }
}

export class WebGLSafeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? null : this.props.children
  }
}

interface SpaceSceneProps {
  compact: boolean
  active?: boolean
  pointerRef: MutableRefObject<{ x: number; y: number; tx: number; ty: number }>
}

/** Shared Hero 3D Space Canvas combining the GLSL planet, orbital system, and starfield. */
export default function SpaceScene({ compact, active = true, pointerRef }: SpaceSceneProps): ReactElement {
  return (
    <WebGLSafeBoundary>
      <Suspense fallback={null}>
        <Canvas
          frameloop={active ? 'always' : 'never'}
          dpr={[0.75, compact ? 1 : 1.1]}
          camera={{ position: [0, 0, 5.2], fov: 36 }}
          gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
        >
          <ambientLight intensity={1.15} color="#8bbcff" />
          <pointLight position={[2.2, 2.5, 3]} intensity={3.2} distance={12} color="#3b82f6" />
          <pointLight position={[-3, -1.5, 1.5]} intensity={2.4} distance={10} color="#22d3ee" />
          <StarField compact={compact} />
          <Planet compact={compact} pointerRef={pointerRef}>
            <OrbitalSystem compact={compact} />
          </Planet>
        </Canvas>
      </Suspense>
    </WebGLSafeBoundary>
  )
}
