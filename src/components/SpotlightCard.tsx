'use client'

import { useRef, ReactNode, PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  tilt?: boolean
  variant?: 'default' | 'elevated' | 'accent'
}

export default function SpotlightCard({
  children,
  className = '',
  tilt = true,
  variant = 'default',
}: SpotlightCardProps): ReactElement {
  const cardRef = useRef<HTMLDivElement>(null)
  const reduced = useSafeReducedMotion()
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const card = cardRef.current
    if (!card || reduced || lowFx || event.pointerType === 'touch' || !window.matchMedia('(pointer: fine)').matches) return
    const rect = card.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    card.style.setProperty('--spot-x', `${x}px`)
    card.style.setProperty('--spot-y', `${y}px`)
    card.dataset.spotlightActive = 'true'

    if (tilt && window.matchMedia('(pointer: fine)').matches) {
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = ((y - centerY) / centerY) * -6
      const rotateY = ((x - centerX) / centerX) * 6
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`
    }
  }

  const handlePointerLeave = () => {
    const card = cardRef.current
    if (!card) return
    delete card.dataset.spotlightActive
    card.style.transform = ''
  }

  const variantClasses =
    variant === 'accent'
      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
      : variant === 'elevated'
        ? 'bg-[var(--bg-elevated)]'
        : ''

  return (
    <div
      ref={cardRef}
      className={`ui-panel framer-card-3d relative min-w-0 overflow-hidden ${variantClasses} ${className}`}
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
