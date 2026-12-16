'use client'

import { ReactElement, useEffect, useRef } from 'react'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

type InkMark = { x: number; y: number; radius: number; alpha: number; vx: number; vy: number }

/** A small, short-lived brush bloom at the pointer. Canvas stays transparent and never blocks input. */
export default function SumiInkInteraction(): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const reducedMotion = useSafeReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || lowFx || reducedMotion || !window.matchMedia('(pointer: fine)').matches) return
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) return

    let marks: InkMark[] = []
    let raf = 0
    let last = { x: -100, y: -100 }
    let width = 0
    let height = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const addMark = (x: number, y: number) => {
      const dx = x - last.x
      const dy = y - last.y
      const distance = Math.hypot(dx, dy)
      if (distance < 16.7) return
      last = { x, y }
      const speed = Math.min(distance, 72)
      marks.push({
        x, y,
        radius: 2 + Math.random() * 2 + speed * 0.035,
        alpha: 0.14 + speed * 0.0007,
        vx: dx / Math.max(distance, 1) * 0.22 + (Math.random() - 0.5) * 0.12,
        vy: dy / Math.max(distance, 1) * 0.22 + (Math.random() - 0.5) * 0.12,
      })
      if (marks.length > 28) marks = marks.slice(-28)
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const draw = () => {
      raf = 0
      context.clearRect(0, 0, width, height)
      marks = marks.filter((mark) => mark.alpha > 0.008)
      const ink = document.documentElement.dataset.theme === 'night' ? '245, 241, 232' : '23, 23, 23'
      marks.forEach((mark) => {
        mark.x += mark.vx
        mark.y += mark.vy
        mark.radius += 0.12
        mark.alpha *= 0.965
        const wash = context.createRadialGradient(mark.x, mark.y, 0, mark.x, mark.y, mark.radius * 4)
        wash.addColorStop(0, `rgba(${ink}, ${mark.alpha})`)
        wash.addColorStop(0.42, `rgba(${ink}, ${mark.alpha * 0.34})`)
        wash.addColorStop(1, `rgba(${ink}, 0)`)
        context.fillStyle = wash
        context.beginPath()
        context.arc(mark.x, mark.y, mark.radius * 4, 0, Math.PI * 2)
        context.fill()
      })
      if (marks.length) raf = requestAnimationFrame(draw)
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') addMark(event.clientX, event.clientY)
    }
    const onVisibilityChange = () => {
      if (!document.hidden) return
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      marks = []
      context.clearRect(0, 0, width, height)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (raf) cancelAnimationFrame(raf)
      marks = []
      context.clearRect(0, 0, width, height)
    }
  }, [lowFx, reducedMotion])

  return <canvas ref={canvasRef} className="sumi-pointer-wash" aria-hidden="true" />
}
