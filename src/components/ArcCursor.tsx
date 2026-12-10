'use client'

import { useEffect, useRef, ReactElement } from 'react'
import { useAppSelector } from '@/store/hooks'

export default function ArcCursor(): ReactElement | null {
  const cursorRef = useRef<HTMLDivElement>(null)
  const customCursor = useAppSelector((s) => s.theme.customCursor)

  useEffect(() => {
    if (!customCursor) return undefined
    if (!window.matchMedia('(pointer: fine)').matches) return undefined

    const cursor = cursorRef.current
    if (!cursor) return undefined

    const move = (event: PointerEvent) => {
      cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
      cursor.dataset.visible = 'true'
      const target = event.target as HTMLElement | null
      cursor.dataset.locked = target?.closest?.(
        'a, button, input, textarea, select, [role="button"]',
      )
        ? 'true'
        : 'false'
    }
    const leave = () => {
      cursor.dataset.visible = 'false'
    }

    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [customCursor])

  if (!customCursor) return null

  return (
    <div
      ref={cursorRef}
      className="arc-cursor"
      data-visible="false"
      data-locked="false"
      aria-hidden="true"
    >
      <span className="arc-cursor__aurora" />
      <span className="arc-cursor__core" />
      <span className="arc-cursor__ring" />
    </div>
  )
}
