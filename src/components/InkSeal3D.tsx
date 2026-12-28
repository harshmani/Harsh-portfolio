'use client'

import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { supportsWebGL, WebGLSafeBoundary } from '@/components/three/SpaceScene'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

function SealGeometry({ night }: { night: boolean }) {
  const group = useRef<Group>(null)
  useFrame((state, delta) => {
    if (!group.current) return
    const dt = Math.min(delta, 0.05)
    group.current.rotation.y += dt * 0.32
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.65) * 0.18
  })
  return <group ref={group} rotation={[0.15, 0, -0.15]}>
    <mesh><torusGeometry args={[0.78, 0.045, 6, 48]} /><meshBasicMaterial color={night ? '#e3daca' : '#292720'} /></mesh>
    <mesh><torusGeometry args={[0.61, 0.018, 5, 40]} /><meshBasicMaterial color={night ? '#d9574a' : '#a3352b'} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.72, 0.72, 0.12]} /><meshBasicMaterial color={night ? '#e3daca' : '#292720'} wireframe /></mesh>
  </group>
}

export default function InkSeal3D() {
  const host = useRef<HTMLDivElement>(null)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const night = useAppSelector((s) => s.theme.mode !== 'daybreak')
  const reduce = useSafeReducedMotion()
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (lowFx || reduce || !supportsWebGL() || !host.current) return
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting && !document.hidden))
    observer.observe(host.current)
    const onVisibility = () => {
      const rect = host.current?.getBoundingClientRect()
      setActive(!document.hidden && !!rect && rect.bottom > 0 && rect.top < window.innerHeight)
    }
    document.addEventListener('visibilitychange', onVisibility)
    setReady(true)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility) }
  }, [lowFx, reduce])
  return <div ref={host} className="ink-seal-3d" aria-hidden="true">
    {ready && !lowFx && !reduce ? <WebGLSafeBoundary>
      <Canvas frameloop={active ? 'always' : 'never'} dpr={1} camera={{ position: [0, 0, 3.4], fov: 40 }}
        gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}>
        <SealGeometry night={night} />
      </Canvas>
    </WebGLSafeBoundary> : <span className="ink-seal-fallback">道</span>}
  </div>
}
