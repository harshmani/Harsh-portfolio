'use client'

import { useEffect, useState, ReactElement } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { Profile } from '@/types/content'

interface KineticTypographyBgProps {
  profile?: Profile | null
}

export default function KineticTypographyBg({
  profile,
}: KineticTypographyBgProps): ReactElement {
  const reduce = useSafeReducedMotion()
  const { scrollY } = useScroll()
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const kinetic = profile?.kineticTypography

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
    if (reduce) return
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window
      const x = (e.clientX / innerWidth - 0.5) * 30
      const y = (e.clientY / innerHeight - 0.5) * 30
      setMousePos({ x, y })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [reduce])

  const y1 = useTransform(scrollY, [0, 3000], [0, -260])
  const y2 = useTransform(scrollY, [0, 3000], [0, 260])
  const y3 = useTransform(scrollY, [0, 3000], [0, -180])

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        maskImage:
          'radial-gradient(ellipse 92% 88% at 50% 50%, rgba(0,0,0,0.45) 35%, rgba(0,0,0,1) 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 92% 88% at 50% 50%, rgba(0,0,0,0.45) 35%, rgba(0,0,0,1) 100%)',
      }}
    >
      <div
        className="absolute -top-40 -left-40 h-[400px] w-[400px] sm:h-[600px] sm:w-[600px] rounded-full blur-[180px] opacity-15 transition-all duration-700"
        style={{ background: 'var(--accent)' }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[450px] w-[450px] sm:h-[700px] sm:w-[700px] rounded-full blur-[200px] opacity-12 transition-all duration-700"
        style={{ background: 'var(--secondary)' }}
      />
      <div
        className="absolute bottom-10 left-1/4 h-[400px] w-[400px] sm:h-[650px] sm:w-[650px] rounded-full blur-[190px] opacity-10 transition-all duration-700"
        style={{ background: 'var(--tertiary)' }}
      />

      <motion.div
        className="relative h-full w-full"
        animate={reduce ? {} : { x: mousePos.x, y: mousePos.y }}
        transition={{ type: 'spring', damping: 40, stiffness: 60 }}
      >
        {watermarks[0] && (
          <motion.div
            style={{ y: y1 }}
            className="absolute top-16 -left-12 font-display text-[18vw] font-black uppercase tracking-tighter leading-none kinetic-watermark-outline opacity-[0.06]"
          >
            {watermarks[0]}
          </motion.div>
        )}

        {watermarks[1] && (
          <motion.div
            style={{ y: y2 }}
            className="absolute top-[42%] -right-16 font-display text-[20vw] font-black uppercase tracking-tighter leading-none kinetic-watermark-outline opacity-[0.05]"
          >
            {watermarks[1]}
          </motion.div>
        )}

        {watermarks[2] && (
          <motion.div
            style={{ y: y3 }}
            className="absolute top-[75%] -left-8 font-display text-[17vw] font-black uppercase tracking-tighter leading-none kinetic-watermark-outline opacity-[0.06]"
          >
            {watermarks[2]}
          </motion.div>
        )}

        <div className="absolute top-28 -left-[20%] w-[140%] -rotate-2 overflow-hidden opacity-[0.14] kinetic-track">
          <div className="flex w-max animate-marquee whitespace-nowrap py-2 font-display text-3xl sm:text-6xl font-black uppercase tracking-widest">
            {track1.concat(track1).map((phrase, i) => (
              <span
                key={i}
                className={`mr-8 ${i % 2 === 0 ? 'text-[var(--accent)] font-bold' : 'text-stroke-primary'}`}
              >
                {phrase}
              </span>
            ))}
          </div>
        </div>

        <div className="absolute top-[52%] -left-[20%] w-[140%] rotate-1 overflow-hidden opacity-[0.12] kinetic-track">
          <div className="flex w-max animate-marquee-reverse whitespace-nowrap py-2 font-mono text-xl sm:text-4xl font-bold uppercase tracking-widest">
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

        <div className="absolute top-[82%] -left-[20%] w-[140%] -rotate-1 overflow-hidden opacity-[0.1] kinetic-track">
          <div className="flex w-max animate-marquee whitespace-nowrap py-2 font-display text-2xl sm:text-5xl font-black uppercase tracking-wider">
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
              <span key={i} className={i % 2 === 0 ? 'text-[var(--accent)]' : ''}>
                {r}
              </span>
            ))}
          </div>
        )}

        {ribbonLeft.length > 0 && (
          <div className="hidden xl:flex fixed left-6 top-1/3 flex-col items-center gap-6 font-mono text-[11px] font-bold tracking-[0.3em] text-[var(--muted)] opacity-40 select-none [writing-mode:vertical-rl]">
            {ribbonLeft.map((r, i) => (
              <span key={i} className={i % 2 === 0 ? 'text-[var(--secondary)]' : ''}>
                {r}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
