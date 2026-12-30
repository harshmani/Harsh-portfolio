'use client'

import { ReactElement, useEffect, useRef } from 'react'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

interface FluidField {
  width: number
  height: number
  vx: Float32Array
  vy: Float32Array
  nextVx: Float32Array
  nextVy: Float32Array
  dye: Float32Array
  nextDye: Float32Array
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

function sample(field: Float32Array, x: number, y: number, width: number, height: number): number {
  const px = clamp(x, 0, width - 1)
  const py = clamp(y, 0, height - 1)
  const x0 = Math.floor(px)
  const y0 = Math.floor(py)
  const x1 = Math.min(x0 + 1, width - 1)
  const y1 = Math.min(y0 + 1, height - 1)
  const tx = px - x0
  const ty = py - y0
  const top = field[y0 * width + x0] * (1 - tx) + field[y0 * width + x1] * tx
  const bottom = field[y1 * width + x0] * (1 - tx) + field[y1 * width + x1] * tx
  return top * (1 - ty) + bottom * ty
}

/** Low-resolution dye advection creates a lightweight, pointer-driven ink-fluid wake. */
export default function SumiInkInteraction(): ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const themeConfig = useAppSelector((state) => state.content.profile?.themeConfig)
  const reducedMotion = useSafeReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || themeConfig?.enableInkCursor === false || lowFx || reducedMotion || !window.matchMedia('(pointer: fine) and (hover: hover)').matches) return
    const context = canvas.getContext('2d', { alpha: true, desynchronized: true })
    if (!context) return

    const dyeCanvas = document.createElement('canvas')
    const dyeContext = dyeCanvas.getContext('2d', { alpha: true })
    if (!dyeContext) return

    let field: FluidField
    let image: ImageData
    let raf = 0
    let width = 0
    let height = 0
    let dpr = 1
    let lastPointer = { x: -1, y: -1, time: 0 }
    let ink = [23, 23, 23]

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(1, 0, 0, 1, 0, 0)
      const gridWidth = clamp(Math.round(width / 18), 48, 96)
      const gridHeight = clamp(Math.round(height / 18), 30, 72)
      const length = gridWidth * gridHeight
      field = {
        width: gridWidth,
        height: gridHeight,
        vx: new Float32Array(length),
        vy: new Float32Array(length),
        nextVx: new Float32Array(length),
        nextVy: new Float32Array(length),
        dye: new Float32Array(length),
        nextDye: new Float32Array(length),
      }
      dyeCanvas.width = gridWidth
      dyeCanvas.height = gridHeight
      image = dyeContext.createImageData(gridWidth, gridHeight)
      context.clearRect(0, 0, canvas.width, canvas.height)
      lastPointer = { x: -1, y: -1, time: 0 }
    }

    const disturb = (event: PointerEvent) => {
      if (document.hidden || event.pointerType === 'touch') return
      const now = performance.now()
      const dx = lastPointer.x < 0 ? 0 : event.clientX - lastPointer.x
      const dy = lastPointer.y < 0 ? 0 : event.clientY - lastPointer.y
      const distance = Math.hypot(dx, dy)
      if (distance < 7 && now - lastPointer.time < 28) return
      lastPointer = { x: event.clientX, y: event.clientY, time: now }

      const gx = (event.clientX / Math.max(width, 1)) * (field.width - 1)
      const gy = (event.clientY / Math.max(height, 1)) * (field.height - 1)
      const cellX = Math.max(width / field.width, 1)
      const cellY = Math.max(height / field.height, 1)
      const velocityX = clamp((dx / cellX) * 0.34, -2.5, 2.5)
      const velocityY = clamp((dy / cellY) * 0.34, -2.5, 2.5)
      const intensity = (0.68 + Math.min(distance / 60, 1) * 0.7) * Math.max(0, Math.min(100, themeConfig?.inkTrailStrength ?? 70)) / 70
      const radius = 3.4 + Math.min(distance / 60, 1) * 1.4
      const targetSurface = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('.chapter-tone') || document.documentElement
      const computedStyle = getComputedStyle(targetSurface)
      const inkColor = computedStyle.getPropertyValue('--manga-ink').trim()
      const inkMatch = /^#([0-9a-f]{6})$/i.exec(inkColor)
      const rgbMatch = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(computedStyle.color)
      if (inkMatch) {
        ink = [0, 2, 4].map((offset) => parseInt(inkMatch[1].slice(offset, offset + 2), 16))
      } else if (rgbMatch) {
        ink = [parseInt(rgbMatch[1], 10), parseInt(rgbMatch[2], 10), parseInt(rgbMatch[3], 10)]
      } else {
        ink = document.documentElement.dataset.theme === 'night' ? [241, 235, 221] : [23, 23, 21]
      }

      for (let y = Math.max(0, Math.floor(gy - radius * 3)); y <= Math.min(field.height - 1, Math.ceil(gy + radius * 3)); y += 1) {
        for (let x = Math.max(0, Math.floor(gx - radius * 3)); x <= Math.min(field.width - 1, Math.ceil(gx + radius * 3)); x += 1) {
          const ox = x - gx
          const oy = y - gy
          const weight = Math.exp(-(ox * ox + oy * oy) / (radius * radius * 1.6))
          const index = y * field.width + x
          field.vx[index] = clamp(field.vx[index] + velocityX * weight, -4, 4)
          field.vy[index] = clamp(field.vy[index] + velocityY * weight, -4, 4)
          field.dye[index] = Math.min(0.92, field.dye[index] + weight * intensity * 0.27)
        }
      }
      if (!raf) raf = requestAnimationFrame(draw)
    }

    const draw = () => {
      raf = 0
      if (document.hidden) return
      const { width: gridWidth, height: gridHeight } = field
      let maxDye = 0

      for (let y = 0; y < gridHeight; y += 1) {
        for (let x = 0; x < gridWidth; x += 1) {
          const index = y * gridWidth + x
          const backX = x - field.vx[index] * 1.18
          const backY = y - field.vy[index] * 1.18
          const advectedX = sample(field.vx, backX, backY, gridWidth, gridHeight)
          const advectedY = sample(field.vy, backX, backY, gridWidth, gridHeight)
          const advectedDye = sample(field.dye, backX, backY, gridWidth, gridHeight)
          const left = field.dye[y * gridWidth + Math.max(0, x - 1)]
          const right = field.dye[y * gridWidth + Math.min(gridWidth - 1, x + 1)]
          const up = field.dye[Math.max(0, y - 1) * gridWidth + x]
          const down = field.dye[Math.min(gridHeight - 1, y + 1) * gridWidth + x]
          const diffusion = (left + right + up + down) * 0.25

          field.nextVx[index] = advectedX * 0.982
          field.nextVy[index] = advectedY * 0.982
          const dye = (advectedDye * 0.94 + diffusion * 0.06) * 0.992
          field.nextDye[index] = dye
          if (dye > maxDye) maxDye = dye
        }
      }

      ;[field.vx, field.nextVx] = [field.nextVx, field.vx]
      ;[field.vy, field.nextVy] = [field.nextVy, field.vy]
      ;[field.dye, field.nextDye] = [field.nextDye, field.dye]

      const pixels = image.data
      for (let i = 0; i < field.dye.length; i += 1) {
        const offset = i * 4
        const density = field.dye[i]
        pixels[offset] = ink[0]
        pixels[offset + 1] = ink[1]
        pixels[offset + 2] = ink[2]
        pixels[offset + 3] = Math.round(Math.min(68, density * 82))
      }
      dyeContext.putImageData(image, 0, 0)
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.imageSmoothingEnabled = true
      context.drawImage(dyeCanvas, 0, 0, canvas.width, canvas.height)

      if (maxDye > 0.004) raf = requestAnimationFrame(draw)
      else context.clearRect(0, 0, canvas.width, canvas.height)
    }

    const onVisibilityChange = () => {
      if (!document.hidden) return
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      field.dye.fill(0)
      field.vx.fill(0)
      field.vy.fill(0)
      context.clearRect(0, 0, canvas.width, canvas.height)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', disturb, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', disturb)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (raf) cancelAnimationFrame(raf)
      context.clearRect(0, 0, canvas.width, canvas.height)
      dyeCanvas.width = 0
      dyeCanvas.height = 0
    }
  }, [lowFx, reducedMotion, themeConfig?.enableInkCursor, themeConfig?.inkTrailStrength])

  if (themeConfig?.enableInkCursor === false) return null
  return <canvas ref={canvasRef} className="sumi-pointer-wash" aria-hidden="true" />
}
