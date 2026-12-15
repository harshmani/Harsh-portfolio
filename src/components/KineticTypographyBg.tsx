'use client'

import { useEffect, useRef, useState, ReactElement } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'
import { Profile } from '@/types/content'

interface KineticTypographyBgProps {
  profile?: Profile | null
}

export default function KineticTypographyBg({
  profile,
}: KineticTypographyBgProps): ReactElement {
  const reduce = useSafeReducedMotion()
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const [compactMotion, setCompactMotion] = useState(false)
  const calm = reduce || lowFx || compactMotion
  const { scrollY } = useScroll()
  const parallaxLayerRef = useRef<HTMLDivElement>(null)
  const kinetic = profile?.kineticTypography

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px), (pointer: coarse)')
    const update = () => setCompactMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const watermarks: string[] = kinetic?.watermarks || ['ARCHITECT', 'SYSTEMS', 'FULLSTACK']
  const track1: string[] = kinetic?.marqueeTrack1 || [
    '// HARSH MANI SINGH',
    'FULL-STACK SOFTWARE ENGINEER',
    '// ERP & HRMS SYSTEMS',
    'PRODUCTION-GRADE ARCHITECTURE',
  ]
  const track2: string[] = kinetic?.marqueeTrack2 || [
    '// REAL-TIME STREAMING',
    'FFMPEG RTSP PIPELINES',
    'REACT.JS · REDUX · ASP.NET CORE · NODE.JS',
    'SQL SERVER · CROSS-PLATFORM SYNC',
  ]
  const track3: string[] = kinetic?.marqueeTrack3 || [
    '新世紀・開発 // ANIME CANON',
    'MODULAR DISTRIBUTED DESIGN',
    'SUB-SECOND LATENCY',
    'AUTOMATED PAYROLL & ESS',
  ]
  const ribbonLeft: string[] = kinetic?.ribbonLeft || [
    '// リアルタイム配信',
    'RTSP & FFMPEG',
    '// データベース同期',
    'DELHI · INDIA',
  ]
  const ribbonRight: string[] = kinetic?.ribbonRight || [
    '// フルスタック開発',
    'DISTRIBUTED SYSTEMS',
    '// 高性能エンジニアリング',
    'EST. 2024',
  ]

  useEffect(() => {
    if (calm || !window.matchMedia('(pointer: fine)').matches) return
    let rafId = 0
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    const tick = () => {
      currentX += (targetX - currentX) * 0.08
      currentY += (targetY - currentY) * 0.08
      if (parallaxLayerRef.current) {
        parallaxLayerRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`
      }
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = 0
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window
      targetX = (e.clientX / Math.max(1, innerWidth) - 0.5) * 24
      targetY = (e.clientY / Math.max(1, innerHeight) - 0.5) * 24
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [calm])

  const y1 = useTransform(scrollY, [0, 3000], [0, -260])
  const y2 = useTransform(scrollY, [0, 3000], [0, 260])
  const y3 = useTransform(scrollY, [0, 3000], [0, -180])
  const drift = reduce || compactMotion
    ? undefined
    : {
        x: lowFx ? [0, 14, -8, 7, 0] : [0, 28, -18, 14, 0],
        y: lowFx ? [0, -20, -4, 15, 0] : [0, -42, -8, 30, 0],
        rotate: lowFx ? [-0.25, 0.3, 0.1, -0.2, -0.25] : [-0.7, 0.8, 0.2, -0.6, -0.7],
        scale: lowFx ? [1, 1.01, 1.015, 1.005, 1] : [1, 1.025, 1.035, 1.015, 1],
      }

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none${calm ? ' kinetic-bg--calm' : ''}`}
      style={{
        maskImage:
          'radial-gradient(ellipse 92% 88% at 50% 50%, rgba(0,0,0,0.45) 35%, rgba(0,0,0,1) 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 92% 88% at 50% 50%, rgba(0,0,0,0.45) 35%, rgba(0,0,0,1) 100%)',
      }}
    >
      <div
        className="absolute -top-40 -left-40 h-[420px] w-[420px] sm:h-[620px] sm:w-[620px] rounded-full opacity-25"
        style={{ background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 68%)' }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[460px] w-[460px] sm:h-[720px] sm:w-[720px] rounded-full opacity-22"
        style={{ background: 'radial-gradient(circle, var(--secondary-soft) 0%, transparent 68%)' }}
      />
      <div
        className="absolute bottom-10 left-1/4 h-[420px] w-[420px] sm:h-[640px] sm:w-[640px] rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, var(--tertiary-soft) 0%, transparent 68%)' }}
      />

      <div ref={parallaxLayerRef} className="relative h-full w-full">
        {watermarks[0] && (
          <motion.div
            style={{ y: calm ? 0 : y1 }}
            className="absolute top-16 -left-12 font-display text-[14vw] font-bold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.08]"
          >
            <motion.span
              className="kinetic-watermark-float"
              animate={drift}
              transition={{ duration: lowFx ? 28 : 16, ease: 'easeInOut', repeat: Infinity, delay: -3 }}
            >
              {watermarks[0]}
            </motion.span>
          </motion.div>
        )}

        {watermarks[1] && (
          <motion.div
            style={{ y: calm ? 0 : y2 }}
            className="absolute top-[42%] -right-16 font-display text-[15vw] font-bold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.07]"
          >
            <motion.span
              className="kinetic-watermark-float"
              animate={drift && { ...drift, x: lowFx ? [0, -12, 8, -6, 0] : [0, -30, 16, -12, 0], y: lowFx ? [0, 18, -10, -22, 0] : [0, 32, -20, -38, 0] }}
              transition={{ duration: lowFx ? 32 : 19, ease: 'easeInOut', repeat: Infinity, delay: -8 }}
            >
              {watermarks[1]}
            </motion.span>
          </motion.div>
        )}

        {watermarks[2] && (
          <motion.div
            style={{ y: calm ? 0 : y3 }}
            className="absolute top-[75%] -left-8 font-display text-[13vw] font-bold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.07]"
          >
            <motion.span
              className="kinetic-watermark-float"
              animate={drift && { ...drift, x: lowFx ? [0, 8, -14, 4, 0] : [0, 18, -28, 8, 0], y: lowFx ? [0, -14, 20, 7, 0] : [0, -25, 34, 12, 0] }}
              transition={{ duration: lowFx ? 36 : 22, ease: 'easeInOut', repeat: Infinity, delay: -12 }}
            >
              {watermarks[2]}
            </motion.span>
          </motion.div>
        )}

        <div className="absolute top-28 -left-[20%] w-[140%] -rotate-2 overflow-hidden opacity-[0.08] kinetic-track">
          <div className="flex w-max animate-marquee whitespace-nowrap py-2 font-display text-2xl sm:text-4xl font-bold uppercase tracking-widest">
            {track1.concat(track1).map((phrase, i) => (
              <span
                key={i}
                className={`mr-8 ${i % 2 === 0 ? 'text-[var(--accent)] font-semibold' : 'text-stroke-primary'}`}
              >
                {phrase}
              </span>
            ))}
          </div>
        </div>

        <div className="absolute top-[52%] -left-[20%] w-[140%] rotate-1 overflow-hidden opacity-[0.07] kinetic-track">
          <div className="flex w-max animate-marquee-reverse whitespace-nowrap py-2 font-mono text-lg sm:text-3xl font-semibold uppercase tracking-widest">
            {track2.concat(track2).map((phrase, i) => (
              <span
                key={i}
                className={`mr-8 ${i % 2 === 0 ? 'text-[var(--secondary)]' : 'text-stroke-primary'}`}
              >
                {phrase}
              </span>
            ))}
          </div>
        </div>

        <div className="absolute top-[82%] -left-[20%] w-[140%] -rotate-1 overflow-hidden opacity-[0.06] kinetic-track">
          <div className="flex w-max animate-marquee whitespace-nowrap py-2 font-display text-xl sm:text-4xl font-bold uppercase tracking-wider">
            {track3.concat(track3).map((phrase, i) => (
              <span
                key={i}
                className={`mr-8 ${i % 2 === 0 ? 'text-[var(--accent)]' : 'text-stroke-primary'}`}
              >
                {phrase}
              </span>
            ))}
          </div>
        </div>

        {ribbonRight.length > 0 && (
          <div className="hidden xl:flex fixed right-6 top-1/4 flex-col items-center gap-6 font-mono text-[11px] font-bold tracking-[0.3em] text-[var(--muted)] opacity-40 select-none [writing-mode:vertical-rl]">
            {ribbonRight.map((r, i) => (
              <span key={i} className={`kinetic-ribbon-float ${i % 2 === 0 ? 'text-[var(--accent)]' : ''}`} style={{ animationDelay: `${i * -0.7}s` }}>
                {r}
              </span>
            ))}
          </div>
        )}

        {ribbonLeft.length > 0 && (
          <div className="hidden xl:flex fixed left-6 top-1/3 flex-col items-center gap-6 font-mono text-[11px] font-bold tracking-[0.3em] text-[var(--muted)] opacity-40 select-none [writing-mode:vertical-rl]">
            {ribbonLeft.map((r, i) => (
              <span key={i} className={`kinetic-ribbon-float ${i % 2 === 0 ? 'text-[var(--secondary)]' : ''}`} style={{ animationDelay: `${i * -0.7}s` }}>
                {r}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
