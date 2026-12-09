'use client'

import { ReactElement, useEffect, useRef, useState } from 'react'
import SpaceScene, { supportsWebGL } from '@/components/three/SpaceScene'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

/** Interactive 3D space environment behind the Hero portrait stage. Pauses automatically offscreen. */
export default function CosmicThreeAccent(): ReactElement {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const reduce = useSafeReducedMotion()
  const [ready, setReady] = useState(false)
  const [compact, setCompact] = useState(false)
  const [active, setActive] = useState(true)

  useEffect(() => {
    if (lowFx || reduce) return
    if (
      'connection' in navigator &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    ) {
      return
    }
    if (!supportsWebGL()) return
    const isSmall = window.matchMedia('(max-width: 640px)').matches
    const lowCores = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
    setCompact(isSmall || lowCores)
    setReady(true)

    const host = hostRef.current
    const observer = host
      ? new IntersectionObserver(
          ([entry]) => setActive(entry.isIntersecting && !document.hidden),
          { threshold: 0.01 },
        )
      : null
    if (host && observer) observer.observe(host)

    const onVisibility = () => setActive(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)

    const onPointerMove = (event: PointerEvent) => {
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
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [lowFx, reduce])

  return (
    <div ref={hostRef} className="cosmic-three-accent" aria-hidden="true">
      {ready && !lowFx && !reduce ? (
        <SpaceScene compact={compact} active={active} pointerRef={pointerRef} />
      ) : null}
    </div>
  )
}
