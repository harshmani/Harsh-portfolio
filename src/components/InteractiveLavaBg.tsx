'use client'

import { useEffect, useRef, ReactElement } from 'react'
import { useAppSelector } from '@/store/hooks'

export default function InteractiveLavaBg(): ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mode = useAppSelector((s) => s.theme.mode)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const isNight = mode === 'night'

  useEffect(() => {
    if (lowFx) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let animationFrameId: number
    let width = (canvas.width = Math.floor(window.innerWidth / 2))
    let height = (canvas.height = Math.floor(window.innerHeight / 2))
    let paused = document.hidden

    const mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      active: false,
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX / 2
      mouse.targetY = e.clientY / 2
      mouse.active = true
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.targetX = e.touches[0].clientX / 2
        mouse.targetY = e.touches[0].clientY / 2
        mouse.active = true
      }
    }

    const handleResize = () => {
      width = canvas.width = Math.floor(window.innerWidth / 2)
      height = canvas.height = Math.floor(window.innerHeight / 2)
    }

    const blobs = [
      {
        x: width * 0.2,
        y: height * 0.3,
        vx: 0.15,
        vy: 0.12,
        r: 120,
        col: isNight ? 'rgba(255, 45, 85, 0.16)' : 'rgba(225, 29, 72, 0.08)',
      },
      {
        x: width * 0.75,
        y: height * 0.45,
        vx: -0.12,
        vy: 0.18,
        r: 140,
        col: isNight ? 'rgba(0, 240, 255, 0.14)' : 'rgba(2, 132, 199, 0.07)',
      },
      {
        x: width * 0.5,
        y: height * 0.75,
        vx: 0.14,
        vy: -0.15,
        r: 130,
        col: isNight ? 'rgba(168, 85, 247, 0.15)' : 'rgba(124, 58, 237, 0.06)',
      },
    ]

    const render = () => {
      if (paused) return
      mouse.x += (mouse.targetX - mouse.x) * 0.05
      mouse.y += (mouse.targetY - mouse.y) * 0.05

      ctx.clearRect(0, 0, width, height)

      blobs.forEach((b) => {
        b.x += b.vx
        b.y += b.vy
        if (b.x < -b.r) b.x = width + b.r
        if (b.x > width + b.r) b.x = -b.r
        if (b.y < -b.r) b.y = height + b.r
        if (b.y > height + b.r) b.y = -b.r

        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r)
        grad.addColorStop(0, b.col)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fill()
      })

      if (mouse.active) {
        const mouseGrad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 110)
        mouseGrad.addColorStop(
          0,
          isNight ? 'rgba(255, 45, 85, 0.22)' : 'rgba(225, 29, 72, 0.10)',
        )
        mouseGrad.addColorStop(1, 'transparent')
        ctx.fillStyle = mouseGrad
        ctx.beginPath()
        ctx.arc(mouse.x, mouse.y, 110, 0, Math.PI * 2)
        ctx.fill()
      }

      animationFrameId = requestAnimationFrame(render)
    }

    const handleVisibility = () => {
      paused = document.hidden
      if (!paused) {
        cancelAnimationFrame(animationFrameId)
        animationFrameId = requestAnimationFrame(render)
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('resize', handleResize)
    document.addEventListener('visibilitychange', handleVisibility)

    if (!paused) {
      animationFrameId = requestAnimationFrame(render)
    }

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [isNight, lowFx])

  if (lowFx) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-70"
      style={{ transform: 'translateZ(0)' }}
      aria-hidden="true"
    />
  )
}
