'use client'

import { useEffect } from 'react'
import { setLenisOverlayLocked } from '@/lib/smoothScroll'

let locks = 0
let restore: (() => void) | undefined

function acquireLock() {
  locks += 1
  if (locks === 1) {
    const body = document.body
    const html = document.documentElement
    const y = window.scrollY
    const previous = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow, htmlOverflow: html.style.overflow }
    setLenisOverlayLocked(true)
    body.style.position = 'fixed'
    body.style.top = `-${y}px`
    body.style.width = '100%'
    body.style.overflow = 'hidden'
    html.style.overflow = 'hidden'
    restore = () => {
      Object.assign(body.style, { position: previous.position, top: previous.top, width: previous.width, overflow: previous.overflow })
      html.style.overflow = previous.htmlOverflow
      window.scrollTo({ top: y, behavior: 'instant' })
      setLenisOverlayLocked(false)
    }
  }
  let released = false
  return () => {
    if (released) return
    released = true
    locks -= 1
    if (locks === 0) { restore?.(); restore = undefined }
  }
}

/** Lock the page behind an overlay while allowing its own scroll area to move. */
export function useOverlayScrollLock(open: boolean) {
  useEffect(() => {
    if (open) return acquireLock()
  }, [open])
}
