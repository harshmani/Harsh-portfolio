'use client'

import { ReactElement, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GRADIENT_FRAGMENT_SHADER, GRADIENT_VERTEX_SHADER } from '@/shaders/gradient'
import StarField from '@/components/three/StarField'
import { supportsWebGL, WebGLSafeBoundary } from '@/components/three/SpaceScene'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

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
        vertexShader={GRADIENT_VERTEX_SHADER}
        fragmentShader={GRADIENT_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}

export default function CosmicShaderBackdrop(): ReactElement | null {
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const mode = useAppSelector((s) => s.theme.mode)
  const reduce = useSafeReducedMotion()
  const [ready, setReady] = useState(false)
  const [compact, setCompact] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)

  useEffect(() => {
    if (lowFx || reduce) return
    if (
      'connection' in navigator &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    ) {
      return
    }
    if (!supportsWebGL()) return
    const isSmall = window.matchMedia('(max-width: 768px)').matches
    const lowPower = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 6
    // The hero already owns a 3D canvas. Avoid stacking a full-screen WebGL renderer on phones.
    if (isSmall || lowPower) return
    setCompact(isSmall)
    setReady(true)

    const onVisibility = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [lowFx, reduce])

  if (!ready || lowFx || reduce) return null

  const lightMode = mode === 'daybreak'

  return (
    <WebGLSafeBoundary>
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <Suspense fallback={null}>
          <Canvas
            frameloop={tabHidden ? 'never' : 'always'}
            dpr={compact ? 0.65 : 0.85}
            camera={{ position: [0, 0, 4], fov: 45 }}
            gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
            style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            <ShaderAuroraPlane lightMode={lightMode} />
            <StarField compact={compact} count={compact ? 16 : 36} lightMode={lightMode} />
          </Canvas>
        </Suspense>
      </div>
    </WebGLSafeBoundary>
  )
}
