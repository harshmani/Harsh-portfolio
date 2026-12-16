'use client'

import { ReactElement } from 'react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'
import { canRunPortfolioMotion } from '@/lib/motionPreference'
import { gsap, registerGsapMotion, ScrollTrigger, useGSAP } from '@/lib/gsapMotion'

function createProceduralStrokes(): string[] {
  let seed = 2749
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  const strokes: string[] = []
  for (let line = 0; line < 8; line += 1) {
    let x = 60 + (line / 7) * 880
    let y = -40
    let path = `M ${x.toFixed(1)} ${y}`
    for (let segment = 0; segment < 9; segment += 1) {
      const nextY = y + 155 + random() * 26
      const nextX = Math.max(22, Math.min(978, x + (random() - 0.5) * 105))
      const control1X = x + (random() - 0.5) * 72
      const control2X = nextX + (random() - 0.5) * 72
      path += ` C ${control1X.toFixed(1)} ${(y + 48).toFixed(1)}, ${control2X.toFixed(1)} ${(nextY - 48).toFixed(1)}, ${nextX.toFixed(1)} ${nextY.toFixed(1)}`
      x = nextX
      y = nextY
    }
    strokes.push(path)
  }
  return strokes
}

const PROCEDURAL_STROKES = createProceduralStrokes()

/** A generated line engraving with a static accessibility fallback and scroll-drawn ink. */
export default function ScrollInkDrawing(): ReactElement {
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const ambientMotion = useAppSelector((state) => state.content.profile?.themeConfig?.enableAmbientMotion !== false)
  const reduceMotion = useSafeReducedMotion()

  useGSAP(() => {
    if (!ambientMotion || !canRunPortfolioMotion(lowFx) || reduceMotion) return
    registerGsapMotion()

    const paths = gsap.utils.toArray<SVGGeometryElement>('.scroll-ink-drawing [data-scroll-ink-path]')
    const lengths: number[] = []
    paths.forEach((path) => {
      const length = path.getTotalLength()
      lengths.push(length)
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    })
    gsap.to(paths, {
      strokeDashoffset: 0,
      stagger: 0.055,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: () => Math.max(1, ScrollTrigger.maxScroll(window)),
        scrub: 0.65,
        invalidateOnRefresh: true,
      },
    })
  }, { dependencies: [lowFx, reduceMotion, ambientMotion], revertOnUpdate: true })

  const staticMode = lowFx || reduceMotion || !ambientMotion

  return (
    <svg className={`scroll-ink-drawing${staticMode ? ' scroll-ink-drawing--static' : ''}`} viewBox="0 0 1000 1200" preserveAspectRatio="none" aria-hidden="true">
      <g className={staticMode ? 'scroll-ink-drawing__base' : 'scroll-ink-drawing__animated'}>
        {PROCEDURAL_STROKES.map((path, index) => (
          <path
            key={index}
            {...(!staticMode ? { 'data-scroll-ink-path': '' } : {})}
            d={path}
            style={{ opacity: index % 2 === 0 ? 0.95 : 0.68 }}
          />
        ))}
      </g>
    </svg>
  )
}
