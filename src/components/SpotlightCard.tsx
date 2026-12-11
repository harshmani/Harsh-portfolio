'use client'

import { useRef, ReactNode, PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { gsap, registerGsapMotion, useGSAP } from '@/lib/gsapMotion'
import { useAppSelector } from '@/store/hooks'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  tilt?: boolean
}

export default function SpotlightCard({
  children,
  className = '',
  tilt = true,
}: SpotlightCardProps): ReactElement {
  const cardRef = useRef<HTMLDivElement>(null)
  const rotateXTo = useRef<((value: number) => void) | null>(null)
  const rotateYTo = useRef<((value: number) => void) | null>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useGSAP(
    () => {
      const card = cardRef.current
      if (
        !card ||
        lowFx ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.matchMedia('(pointer: fine)').matches
      ) return

      registerGsapMotion()
      gsap.set(card, { transformPerspective: 900, transformStyle: 'preserve-3d' })
      rotateXTo.current = gsap.quickTo(card, 'rotationX', { duration: 0.34, ease: 'power3.out' })
      rotateYTo.current = gsap.quickTo(card, 'rotationY', { duration: 0.34, ease: 'power3.out' })

      return () => {
        gsap.killTweensOf(card)
        rotateXTo.current = null
        rotateYTo.current = null
      }
    },
    { scope: cardRef, dependencies: [lowFx, tilt], revertOnUpdate: true },
  )

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const card = cardRef.current
    if (
      !card ||
      lowFx ||
      event.pointerType === 'touch' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) return
    const rect = card.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    card.style.setProperty('--spot-x', `${x}px`)
    card.style.setProperty('--spot-y', `${y}px`)
    card.dataset.spotlightActive = 'true'

    if (tilt) {
      const centerX = Math.max(rect.width / 2, 1)
      const centerY = Math.max(rect.height / 2, 1)
      const rotateX = ((y - centerY) / centerY) * -4
      const rotateY = ((x - centerX) / centerX) * 4
      rotateXTo.current?.(rotateX)
      rotateYTo.current?.(rotateY)
    }
  }

  const handlePointerLeave = () => {
    const card = cardRef.current
    if (!card) return
    delete card.dataset.spotlightActive
    rotateXTo.current?.(0)
    rotateYTo.current?.(0)
  }

  return (
    <div
      ref={cardRef}
      className={`framer-card-3d relative min-w-0 overflow-hidden ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        className="spotlight-card__light pointer-events-none absolute inset-0 z-0"
        style={{
          background: 'radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot), transparent 60%)',
        }}
      />
      <div
        className="spotlight-card__border pointer-events-none absolute -inset-[1px] rounded-[inherit] z-0"
        style={{
          background: 'radial-gradient(220px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--line-glow), transparent 70%)',
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
          padding: '1px',
        }}
      />
      <div className="relative z-10 h-full min-w-0">{children}</div>
    </div>
  )
}
