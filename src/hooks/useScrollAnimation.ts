'use client'

import { RefObject } from 'react'
import { gsap, registerGsapMotion, useGSAP } from '@/lib/gsapMotion'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

/**
 * Reusable GSAP ScrollTrigger hook that automatically respects `lowFx`,
 * `prefers-reduced-motion`, and cleans up all timelines & ScrollTriggers on unmount.
 */
export function useScrollAnimation(
  scopeRef: RefObject<HTMLElement | null>,
  callback: (ctx: { gsap: typeof gsap }) => void | (() => void),
  dependencies: unknown[] = [],
): void {
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const reduce = useSafeReducedMotion()

  useGSAP(
    () => {
      if (lowFx || reduce || !scopeRef.current) return
      registerGsapMotion()
      return callback({ gsap })
    },
    { scope: scopeRef, dependencies: [lowFx, reduce, ...dependencies], revertOnUpdate: true },
  )
}
