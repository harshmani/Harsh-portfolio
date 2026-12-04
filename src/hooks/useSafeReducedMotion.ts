'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Returns `false` on the server and during the initial client hydration pass so
 * SSR HTML and initial client render always match, then reflects the user's
 * OS `prefers-reduced-motion` setting after mount.
 */
export function useSafeReducedMotion(): boolean {
  const prefersReduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return mounted ? Boolean(prefersReduced) : false
}
