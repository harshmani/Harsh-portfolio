'use client'

import { ReactElement, useEffect, useRef } from 'react'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

interface WaterSurfaceInteractionProps {
  enabled?: boolean
  strength?: number
}

/** Draws fine cursor ripples and briefly refracts only the content under the pointer. */
export default function WaterSurfaceInteraction({
  enabled = true,
  strength = 18,
}: WaterSurfaceInteractionProps): ReactElement | null {
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const reduceMotion = useSafeReducedMotion()
  const rippleFieldRef = useRef<HTMLDivElement>(null)
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null)
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null)
  const safeStrength = Math.max(0, Math.min(24, strength))
  const baseStrength = safeStrength === 0 ? 0 : Math.min(9, Math.max(4, safeStrength))

  useEffect(() => {
    const rippleField = rippleFieldRef.current
    const displacement = displacementRef.current
    const turbulence = turbulenceRef.current
    if (!enabled || reduceMotion || !rippleField || !displacement) return

    const canDistort = !lowFx && !reduceMotion && baseStrength > 0
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)')
    let frame = 0
    let resetTimer = 0
    let lastX = 0
    let lastY = 0
    let priorX = 0
    let priorY = 0
    let hasPreviousPointer = false
    let previousRippleX = -1000
    let previousRippleY = -1000
    let lastFilterUpdate = 0
    let activeSurface: HTMLElement | null = null
    const rippleTimers = new Set<number>()

    const addRipple = (x: number, y: number, touch = false, splash = false) => {
      const ripple = document.createElement('span')
      ripple.className = [
        'water-ripple',
        touch ? 'water-ripple--touch' : '',
        splash ? 'water-ripple--splash' : '',
      ].filter(Boolean).join(' ')
      ripple.style.left = `${x}px`
      ripple.style.top = `${y}px`
      const surface = document.elementFromPoint(x, y)?.closest<HTMLElement>('.chapter-tone')
      const surfaceStyles = getComputedStyle(surface || document.documentElement)
      ripple.style.setProperty('--ripple-ink', surfaceStyles.getPropertyValue('--manga-ink').trim() || 'var(--secondary)')
      ripple.style.setProperty('--ripple-seal', surfaceStyles.getPropertyValue('--accent').trim() || 'var(--accent)')
      rippleField.appendChild(ripple)
      while (rippleField.childElementCount > 5) rippleField.firstElementChild?.remove()
      const timer = window.setTimeout(() => {
        ripple.remove()
        rippleTimers.delete(timer)
      }, splash ? 1250 : 980)
      rippleTimers.add(timer)
    }

    const resetDistortion = () => {
      activeSurface?.classList.remove('water-distort-active')
      activeSurface = null
      turbulence?.setAttribute('baseFrequency', '0.012 0.018')
      displacement.setAttribute('scale', String(baseStrength))
    }

    const updatePointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      lastX = event.clientX
      lastY = event.clientY
      if (frame) return

      frame = window.requestAnimationFrame(() => {
        frame = 0
        const speed = hasPreviousPointer ? Math.hypot(lastX - priorX, lastY - priorY) : 0
        priorX = lastX
        priorY = lastY
        hasPreviousPointer = true

        if (Math.hypot(lastX - previousRippleX, lastY - previousRippleY) >= 52) {
          addRipple(lastX, lastY, false, speed > 26)
          previousRippleX = lastX
          previousRippleY = lastY
        }

        const hit = document.elementFromPoint(lastX, lastY)
        const target = canDistort
          ? hit?.closest<HTMLElement>('.framer-card-3d, img, h1, h2, h3, p, a, button') || null
          : null
        if (target !== activeSurface) {
          resetDistortion()
          activeSurface = target
          activeSurface?.classList.add('water-distort-active')
        }

        const now = performance.now()
        if (canDistort && activeSurface && now - lastFilterUpdate >= 42) {
          lastFilterUpdate = now
          const variation = Math.min(0.006, speed / 7000)
          turbulence?.setAttribute(
            'baseFrequency',
            `${(0.012 + variation).toFixed(4)} ${(0.018 + variation).toFixed(4)}`,
          )
          displacement.setAttribute('scale', String(Math.min(13, baseStrength + speed * 0.12)))
        }

        window.clearTimeout(resetTimer)
        resetTimer = window.setTimeout(resetDistortion, 520)
      })
    }

    const handleTouch = (event: PointerEvent) => {
      if (event.pointerType === 'touch') addRipple(event.clientX, event.clientY, true)
    }
    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        window.clearTimeout(resetTimer)
        resetDistortion()
      }
    }

    if (finePointer.matches) window.addEventListener('pointermove', updatePointer, { passive: true })
    window.addEventListener('pointerdown', handleTouch, { passive: true })
    window.addEventListener('blur', resetDistortion)
    document.addEventListener('pointerout', handlePointerOut)

    return () => {
      window.removeEventListener('pointermove', updatePointer)
      window.removeEventListener('pointerdown', handleTouch)
      window.removeEventListener('blur', resetDistortion)
      document.removeEventListener('pointerout', handlePointerOut)
      window.clearTimeout(resetTimer)
      if (frame) window.cancelAnimationFrame(frame)
      resetDistortion()
      rippleTimers.forEach((timer) => window.clearTimeout(timer))
      rippleTimers.clear()
      rippleField.replaceChildren()
    }
  }, [enabled, lowFx, reduceMotion, baseStrength])

  if (!enabled || reduceMotion) return null

  return (
    <>
      <svg className="water-filter-defs" aria-hidden="true" focusable="false">
        <filter id="ink-water-refraction" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            ref={turbulenceRef}
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves="1"
            seed="7"
            result="waterNoise"
          />
          <feDisplacementMap
            ref={displacementRef}
            in="SourceGraphic"
            in2="waterNoise"
            scale={baseStrength}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <div ref={rippleFieldRef} className={`water-ripple-field${lowFx || reduceMotion ? ' water-ripple-field--calm' : ''}`} aria-hidden="true" />
    </>
  )
}
