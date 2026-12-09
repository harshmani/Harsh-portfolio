'use client'

import { PointerEvent, ReactElement, ReactNode, useRef } from 'react'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

interface MagneticButtonProps {
  children: ReactNode
  className?: string
  strength?: number
}

/** Subtle pointer-magnetic pull for primary CTAs and nav pills (desktop fine-pointer only). */
export default function MagneticButton({
  children,
  className = 'inline-block',
  strength = 0.22,
}: MagneticButtonProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const reduce = useSafeReducedMotion()

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || lowFx || reduce || e.pointerType === 'touch') return
    if (!window.matchMedia('(pointer: fine)').matches) return
    const rect = el.getBoundingClientRect()
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = ''
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  )
}
