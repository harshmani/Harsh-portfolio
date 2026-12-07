'use client'

import { ReactNode, ReactElement, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname()
  const reduceMotion = useSafeReducedMotion()
  const [showLoader, setShowLoader] = useState(false)
  const isAdmin = pathname.startsWith('/admin')

  useEffect(() => {
    if (isAdmin || reduceMotion) return
    setShowLoader(true)
    const timer = window.setTimeout(() => setShowLoader(false), 650)
    return () => window.clearTimeout(timer)
  }, [isAdmin, pathname, reduceMotion])

  return (
    <>
      {children}
      {!isAdmin && !reduceMotion && showLoader && (
        <div className="cosmic-page-loader" role="status" aria-label="Loading portfolio">
          <img className="cosmic-page-loader__icon" src="/icon-192.png" alt="" width="48" height="48" />
        </div>
      )}
    </>
  )
}
