'use client'

import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { supportsWebGL, WebGLSafeBoundary } from '@/components/three/SpaceScene'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { THEME_PRESETS } from '@/lib/themePresets'

function SealGeometry({ inkHex, accentHex }: { inkHex: string; accentHex: string }) {
  const group = useRef<Group>(null)
  useFrame((state, delta) => {
    if (!group.current) return
    const dt = Math.min(delta, 0.05)
    group.current.rotation.y += dt * 0.32
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.65) * 0.18
  })
  return (
    <group ref={group} rotation={[0.15, 0, -0.15]}>
      <mesh>
        <torusGeometry args={[0.78, 0.045, 6, 48]} />
        <meshBasicMaterial color={inkHex} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.61, 0.018, 5, 40]} />
        <meshBasicMaterial color={accentHex} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.72, 0.72, 0.12]} />
        <meshBasicMaterial color={inkHex} wireframe />
      </mesh>
    </group>
  )
}

export default function InkSeal3D() {
  const host = useRef<HTMLDivElement>(null)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const mode = useAppSelector((s) => s.theme.mode)
  const preset = useAppSelector((s) => s.theme.preset)
  const night = mode !== 'daybreak'
  const reduce = useSafeReducedMotion()
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(false)
  const [colors, setColors] = useState(() => {
    const p = THEME_PRESETS['sumi-e'].palette
    return { ink: p.nightInkColor, accent: p.shuGlowColor }
  })

  useEffect(() => {
    const p = THEME_PRESETS[preset]?.palette || THEME_PRESETS['sumi-e'].palette
    const fallbackInk = night ? p.nightInkColor : p.inkColor
    const fallbackAccent = night ? p.shuGlowColor : p.sealColor
    if (typeof window === 'undefined') {
      setColors({ ink: fallbackInk, accent: fallbackAccent })
      return
    }
    const styles = getComputedStyle(document.documentElement)
    const inkVar = styles.getPropertyValue(night ? '--night-ink' : '--ink').trim()
    const accentVar = styles.getPropertyValue('--accent').trim()
    setColors({
      ink: /^#[0-9a-f]{6}$/i.test(inkVar) ? inkVar : fallbackInk,
      accent: /^#[0-9a-f]{6}$/i.test(accentVar) ? accentVar : fallbackAccent,
    })
  }, [night, preset])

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
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [lowFx, reduce])

  const fallbackSeal = THEME_PRESETS[preset]?.sealMark || '道'

  return (
    <div ref={host} className="ink-seal-3d" aria-hidden="true">
      {ready && !lowFx && !reduce ? (
        <WebGLSafeBoundary>
          <Canvas
            frameloop={active ? 'always' : 'never'}
            dpr={1}
            camera={{ position: [0, 0, 3.4], fov: 40 }}
            gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
          >
            <SealGeometry inkHex={colors.ink} accentHex={colors.accent} />
          </Canvas>
        </WebGLSafeBoundary>
      ) : (
        <span className="ink-seal-fallback">{fallbackSeal}</span>
      )}
    </div>
  )
}
