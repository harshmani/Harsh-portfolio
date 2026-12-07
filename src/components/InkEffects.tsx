'use client'

import { ReactNode, ReactElement, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sparkles } from 'lucide-react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname()
  const reduceMotion = useSafeReducedMotion()
  const [showLoader, setShowLoader] = useState(true)
  const isAdmin = pathname.startsWith('/admin')

  useEffect(() => {
    if (isAdmin || reduceMotion) {
      setShowLoader(false)
      return
    }
    setShowLoader(true)
    const timer = window.setTimeout(() => setShowLoader(false), 1150)
    return () => window.clearTimeout(timer)
  }, [isAdmin, pathname, reduceMotion])

  return (
    <>
      {children}
      {!isAdmin && !reduceMotion && showLoader && (
        <div className="cosmic-page-loader" role="status" aria-label="Initializing Harsh.dev">
          <span className="nav-brand__mark cosmic-page-loader__mark" aria-hidden="true">
            <Sparkles className="cosmic-page-loader__sparkles" size={21} />
          </span>
          <span className="cosmic-page-loader__message">INITIALIZING // COSMIC PORTFOLIO</span>
        </div>
      )}
    </>
  )
}
