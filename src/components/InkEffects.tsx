'use client'

import { ReactNode, ReactElement, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'

type InkParticle = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  radius: number
  color: string
}

type WaterImpact = {
  x: number
  y: number
  age: number
  life: number
  color: string
  seed: number
  shockwave?: boolean
}

export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname()
  const reduceMotion = useSafeReducedMotion()
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [showIntroLoader, setShowIntroLoader] = useState(false)
  const isAdmin = pathname.startsWith('/admin')

  useEffect(() => {
    if (isAdmin || reduceMotion || lowFx) return
    setShowIntroLoader(true)
    const timer = window.setTimeout(() => setShowIntroLoader(false), 900)
    return () => window.clearTimeout(timer)
  }, [isAdmin, pathname, reduceMotion, lowFx])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !context || isAdmin || reduceMotion) return

    const particles: InkParticle[] = []
    const impacts: WaterImpact[] = []
    let frame = 0
    let lastPointerAt = 0
    let width = 0
    let height = 0
    let pixelRatio = 1
    let lastFrameAt = 0
    let paused = document.hidden
    const distortionTimers = new Map<HTMLElement, number>()
    const previousFilters = new Map<HTMLElement, string>()
    const lastPulseAt = new WeakMap<HTMLElement, number>()
    const contactTimers = new Map<HTMLElement, number>()
    let lastContactAt = 0
    const distortionTarget = 'main section, main h1, main h2, main h3, main p, main img, main video, main article, main blockquote, main a, main [role="button"], main [class*="card"], main button, main input, main textarea, main select, header a, header button, footer a, footer button'
    const clearDistortion = (element: HTMLElement) => {
      const timer = distortionTimers.get(element)
      if (timer !== undefined) window.clearTimeout(timer)
      distortionTimers.delete(element)
      element.style.filter = previousFilters.get(element) || ''
      previousFilters.delete(element)
    }
    const disturb = (target: EventTarget | null) => {
      const element = target instanceof Element ? target.closest<HTMLElement>(distortionTarget) : null
      if (!element) return
      if (!previousFilters.has(element)) previousFilters.set(element, element.style.filter)
      element.style.filter = 'url(#ink-water-distortion)'
      const now = performance.now()
      if (now - (lastPulseAt.get(element) || 0) > 150) {
        const pulse = document.getElementById('ink-water-pulse') as SVGAnimateElement | null
        try { pulse?.beginElement() } catch { /* Keep the static filter fallback. */ }
        lastPulseAt.set(element, now)
      }
      const existingTimer = distortionTimers.get(element)
      if (existingTimer !== undefined) window.clearTimeout(existingTimer)
      const timer = window.setTimeout(() => clearDistortion(element), 720)
      distortionTimers.delete(element)
      distortionTimers.set(element, timer)
      while (distortionTimers.size > 10) {
        const oldest = distortionTimers.keys().next().value as HTMLElement | undefined
        if (!oldest) break
        clearDistortion(oldest)
      }
    }
    const getColors = () => {
      const styles = getComputedStyle(document.documentElement)
      return [styles.getPropertyValue('--accent').trim(), styles.getPropertyValue('--secondary').trim()]
        .filter(Boolean)
    }

    const showContactRipple = (x: number, y: number, touch: boolean, intro = false) => {
      const now = performance.now()
      if (!intro && now - lastContactAt < (touch ? 150 : 90)) return
      lastContactAt = now
      const ripple = document.createElement('span')
      ripple.className = `ink-water-contact${intro ? ' ink-water-contact--intro' : ''}${lowFx ? ' ink-water-contact--calm' : ''}`
      ripple.style.left = `${x}px`
      ripple.style.top = `${y}px`
      ripple.style.setProperty('--ink-contact-color', getColors()[0] || '#e11d48')
      document.body.appendChild(ripple)
      const timer = window.setTimeout(() => {
        ripple.remove()
        contactTimers.delete(ripple)
      }, intro ? 1800 : 1200)
      contactTimers.set(ripple, timer)
      while (contactTimers.size > 14) {
        const oldest = contactTimers.keys().next().value as HTMLElement | undefined
        if (!oldest) break
        window.clearTimeout(contactTimers.get(oldest))
        oldest.remove()
        contactTimers.delete(oldest)
      }
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    }

    const spawn = (x: number, y: number, touch: boolean, intro = false, shockwave = false) => {
      const colors = getColors()
      if (!colors.length) return
      impacts.push({ x, y, age: 0, life: intro ? 1650 : shockwave ? 1420 : touch ? 850 : 1050, color: colors[Math.floor(Math.random() * colors.length)], seed: Math.random() * Math.PI * 2, shockwave })
      const count = intro ? (lowFx ? 18 : 34) : shockwave ? (lowFx ? 20 : 58) : touch ? (lowFx ? 8 : 15) : (lowFx ? 6 : 10)
      for (let index = 0; index < count && particles.length < 320; index += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = 0.12 + Math.random() * (touch ? 0.62 : 0.48)
        particles.push({
          x: x + Math.cos(angle) * (2 + Math.random() * 7),
          y: y + Math.sin(angle) * (2 + Math.random() * 7),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 850 + Math.random() * 850,
          radius: intro ? 8 + Math.random() * (lowFx ? 12 : 18) : 5 + Math.random() * (lowFx ? 8 : 12),
          color: colors[Math.floor(Math.random() * colors.length)],
        })
      }
      if (!paused && !frame) frame = requestAnimationFrame(draw)
    }

    const draw = (time: number) => {
      frame = 0
      if (paused) return
      const delta = Math.min(34, lastFrameAt ? time - lastFrameAt : 16)
      lastFrameAt = time
      context.clearRect(0, 0, width, height)
      context.save()
      context.globalCompositeOperation = 'screen'

      for (let index = impacts.length - 1; index >= 0; index -= 1) {
        const impact = impacts[index]
        impact.age += delta
        const progress = Math.min(impact.age / impact.life, 1)
        const envelope = Math.sin(Math.PI * progress) ** 0.8
        if (progress >= 1) {
          impacts.splice(index, 1)
          continue
        }
        for (let ring = 0; ring < 3; ring += 1) {
          const phase = (progress + ring * 0.13) % 1
          const radius = 9 + phase * (impact.shockwave ? Math.max(width, height) * 0.88 : touchRadius(impact.life))
          context.beginPath()
          for (let point = 0; point <= 40; point += 1) {
            const angle = (point / 40) * Math.PI * 2
            const irregularity = 1 + 0.055 * Math.sin(angle * 5 + impact.seed + progress * 2.4) + 0.025 * Math.sin(angle * 9 - impact.seed)
            const px = impact.x + Math.cos(angle) * radius * irregularity
            const py = impact.y + Math.sin(angle) * radius * irregularity * 0.82
            if (point === 0) context.moveTo(px, py)
            else context.lineTo(px, py)
          }
          context.closePath()
          context.strokeStyle = impact.color
          context.globalAlpha = envelope * (1 - ring * 0.25) * (lowFx ? 0.23 : 0.36)
          context.lineWidth = ring === 0 ? 1.15 : 0.8
          context.shadowColor = impact.color
          context.shadowBlur = 9
          context.stroke()
        }
      }

      context.shadowBlur = 13
      particles.forEach((particle) => {
        particle.age += delta
        const fade = Math.max(0, 1 - particle.age / particle.life)
        particle.vx += Math.sin(time * 0.0012 + particle.y * 0.014) * 0.006
        particle.vy += Math.cos(time * 0.001 + particle.x * 0.013) * 0.006
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        particle.vx *= 0.992
        particle.vy *= 0.992
        const radius = particle.radius * (0.75 + (1 - fade) * 1.45)
        const angleOffset = time * 0.00035 + particle.x * 0.008
        context.save()
        context.translate(particle.x, particle.y)
        context.rotate(angleOffset)
        context.beginPath()
        for (let point = 0; point <= 28; point += 1) {
          const angle = (point / 28) * Math.PI * 2
          const edge = 1 + 0.17 * Math.sin(angle * 3 + particle.age * 0.002 + particle.y) +
            0.08 * Math.sin(angle * 5 - particle.age * 0.0015 + particle.x)
          const px = Math.cos(angle) * radius * edge
          const py = Math.sin(angle) * radius * edge * 0.78
          if (point === 0) context.moveTo(px, py)
          else context.lineTo(px, py)
        }
        context.closePath()
        const gradient = context.createRadialGradient(-radius * 0.18, -radius * 0.18, 0, 0, 0, radius * 1.25)
        gradient.addColorStop(0, particle.color)
        gradient.addColorStop(0.38, particle.color)
        gradient.addColorStop(1, 'transparent')
        context.fillStyle = gradient
        context.globalAlpha = fade * (lowFx ? 0.29 : 0.44)
        context.shadowColor = particle.color
        context.shadowBlur = radius * 0.6
        context.fill()
        context.restore()
      })
      context.restore()

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        if (particles[index].age >= particles[index].life) particles.splice(index, 1)
      }
      if (particles.length || impacts.length) frame = requestAnimationFrame(draw)
      else lastFrameAt = 0
    }

    const onPointer = (event: PointerEvent) => {
      const now = performance.now()
      const isTouch = event.pointerType === 'touch'
      if (event.pointerType !== 'mouse' && !isTouch) return
      if (isTouch && event.type === 'pointermove' && event.buttons === 0) return
      const isClick = event.type === 'pointerdown'
      if (!isClick && now - lastPointerAt < (isTouch ? 85 : 38)) return
      lastPointerAt = now
      disturb(event.target)
      showContactRipple(event.clientX, event.clientY, isTouch)
      spawn(event.clientX, event.clientY, isTouch, false, isClick)
    }
    const onVisibilityChange = () => {
      paused = document.hidden
      if (paused && frame) {
        cancelAnimationFrame(frame)
        frame = 0
        lastFrameAt = 0
      } else if (!paused && (particles.length || impacts.length) && !frame) {
        frame = requestAnimationFrame(draw)
      }
    }

    resize()
    const introTimer = window.setTimeout(() => {
      if (!paused) {
        showContactRipple(width * 0.5, height * 0.44, false, true)
        spawn(width * 0.5, height * 0.44, false, true)
      }
    }, 1120)
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearTimeout(introTimer)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      distortionTimers.forEach((timer, element) => {
        window.clearTimeout(timer)
        element.style.filter = previousFilters.get(element) || ''
      })
      distortionTimers.clear()
      previousFilters.clear()
      contactTimers.forEach((timer, ripple) => {
        window.clearTimeout(timer)
        ripple.remove()
      })
      contactTimers.clear()
      if (frame) cancelAnimationFrame(frame)
      particles.length = 0
      impacts.length = 0
    }
  }, [isAdmin, lowFx, reduceMotion, pathname])

  return (
    <>
      {children}
      {!isAdmin && !reduceMotion && showIntroLoader && (
        <div className="cosmic-page-loader" role="status" aria-label="Loading portfolio">
          <span className="cosmic-page-loader__orbit" aria-hidden="true">
            <span className="cosmic-page-loader__core" />
          </span>
        </div>
      )}
      <svg className="ink-filter-definitions" aria-hidden="true" focusable="false">
        <defs>
          <filter id="ink-water-distortion" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.026" numOctaves="1" seed="8" result="waterNoise" />
            <feDisplacementMap in="SourceGraphic" in2="waterNoise" scale="8" xChannelSelector="R" yChannelSelector="G">
              <animate id="ink-water-pulse" attributeName="scale" values="8;18;7;0" keyTimes="0;0.24;0.64;1" dur="720ms" begin="indefinite" fill="freeze" />
            </feDisplacementMap>
          </filter>
        </defs>
      </svg>
      {!isAdmin && !reduceMotion && !lowFx && (
        <canvas ref={canvasRef} className="ink-interaction-canvas" aria-hidden="true" />
      )}
    </>
  )
}

function touchRadius(life: number): number {
  if (life > 1400) return 220
  return life > 900 ? 104 : 78
}
