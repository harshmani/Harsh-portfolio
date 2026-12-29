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
      targetX = (e.clientX / Math.max(1, innerWidth) - 0.5) * 20
      targetY = (e.clientY / Math.max(1, innerHeight) - 0.5) * 20
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [calm])

  const y1 = useTransform(scrollY, [0, 3000], [0, -240])
  const y2 = useTransform(scrollY, [0, 3000], [0, 240])
  const y3 = useTransform(scrollY, [0, 3000], [0, -160])
  const drift = reduce || compactMotion
    ? undefined
    : {
        x: lowFx ? [0, 10, -6, 5, 0] : [0, 22, -14, 10, 0],
        y: lowFx ? [0, -16, -4, 12, 0] : [0, -34, -8, 24, 0],
        rotate: lowFx ? [-0.2, 0.25, 0.1, -0.15, -0.2] : [-0.55, 0.65, 0.15, -0.45, -0.55],
        scale: lowFx ? [1, 1.008, 1.012, 1.004, 1] : [1, 1.02, 1.028, 1.012, 1],
      }

  return (
    <div
      aria-hidden="true"
      data-marquee-paused={reduce || lowFx}
      className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none${calm ? ' kinetic-bg--calm' : ''}`}
      style={{
        maskImage:
          'radial-gradient(ellipse 92% 88% at 50% 50%, rgba(0,0,0,0.45) 35%, rgba(0,0,0,1) 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 92% 88% at 50% 50%, rgba(0,0,0,0.45) 35%, rgba(0,0,0,1) 100%)',
      }}
    >
      {/* Soft Ink Wash Pools */}
      <div
        className="absolute -top-40 -left-40 h-[420px] w-[420px] sm:h-[620px] sm:w-[620px] rounded-full opacity-55"
        style={{ background: 'radial-gradient(circle, var(--wash-a) 0%, transparent 68%)' }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[460px] w-[460px] sm:h-[720px] sm:w-[720px] rounded-full opacity-50"
        style={{ background: 'radial-gradient(circle, var(--wash-b) 0%, transparent 68%)' }}
      />
      <div
        className="absolute bottom-10 left-1/4 h-[420px] w-[420px] sm:h-[640px] sm:w-[640px] rounded-full opacity-45"
        style={{ background: 'radial-gradient(circle, var(--wash-c) 0%, transparent 68%)' }}
      />

      <div ref={parallaxLayerRef} className="relative h-full w-full">
        {watermarks[0] && (
          <motion.div
            style={{ y: calm ? 0 : y1 }}
            className="absolute top-16 -left-12 font-display text-[13vw] font-semibold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.42]"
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
            className="absolute top-[42%] -right-16 font-display text-[14vw] font-semibold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.38]"
          >
            <motion.span
              className="kinetic-watermark-float"
              animate={drift && { ...drift, x: lowFx ? [0, -10, 6, -4, 0] : [0, -24, 14, -10, 0], y: lowFx ? [0, 14, -8, -18, 0] : [0, 28, -16, -32, 0] }}
              transition={{ duration: lowFx ? 32 : 19, ease: 'easeInOut', repeat: Infinity, delay: -8 }}
            >
              {watermarks[1]}
            </motion.span>
          </motion.div>
        )}

        {watermarks[2] && (
          <motion.div
            style={{ y: calm ? 0 : y3 }}
            className="absolute top-[75%] -left-8 font-display text-[12vw] font-semibold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.35]"
          >
            <motion.span
              className="kinetic-watermark-float"
              animate={drift && { ...drift, x: lowFx ? [0, 6, -12, 4, 0] : [0, 16, -24, 6, 0], y: lowFx ? [0, -12, 16, 6, 0] : [0, -22, 30, 10, 0] }}
              transition={{ duration: lowFx ? 36 : 22, ease: 'easeInOut', repeat: Infinity, delay: -12 }}
            >
              {watermarks[2]}
            </motion.span>
          </motion.div>
        )}

        <div className="absolute top-28 -left-[20%] w-[140%] -rotate-2 overflow-hidden opacity-[0.13] kinetic-track">
          <div className="flex w-max animate-marquee whitespace-nowrap py-2 font-display italic text-2xl sm:text-4xl font-semibold uppercase tracking-widest">
            {track1.concat(track1).map((phrase, i) => (
              <span
                key={i}
                className={`mr-8 ${i % 2 === 0 ? 'text-[var(--accent)]' : 'text-stroke-primary'}`}
              >
                {phrase}
              </span>
            ))}
          </div>
        </div>

        <div className="absolute top-[52%] -left-[20%] w-[140%] rotate-1 overflow-hidden opacity-[0.12] kinetic-track">
          <div className="flex w-max animate-marquee-reverse whitespace-nowrap py-2 font-mono text-lg sm:text-3xl font-medium uppercase tracking-widest">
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

        <div className="absolute top-[82%] -left-[20%] w-[140%] -rotate-1 overflow-hidden opacity-[0.11] kinetic-track">
          <div className="flex w-max animate-marquee whitespace-nowrap py-2 font-display italic text-xl sm:text-4xl font-semibold uppercase tracking-wider">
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
          <div className="hidden xl:flex absolute right-6 top-1/4 flex-col items-center gap-6 font-mono text-[10px] font-semibold tracking-[0.28em] text-[var(--muted)] opacity-35 select-none [writing-mode:vertical-rl]">
            {ribbonRight.map((r, i) => (
              <span key={i} className={`kinetic-ribbon-float ${i % 2 === 0 ? 'text-[var(--accent)]' : ''}`} style={{ animationDelay: `${i * -0.7}s` }}>
                {r}
              </span>
            ))}
          </div>
        )}

        {ribbonLeft.length > 0 && (
          <div className="hidden xl:flex absolute left-6 top-1/3 flex-col items-center gap-6 font-mono text-[10px] font-semibold tracking-[0.28em] text-[var(--muted)] opacity-35 select-none [writing-mode:vertical-rl]">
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
