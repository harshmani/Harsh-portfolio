'use client'

import { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

interface TitleCardProps {
  eyebrow?: string
  title: string
  kicker?: string
  className?: string
}

export default function TitleCard({
  eyebrow,
  title,
  kicker,
  className = 'mb-10 sm:mb-12',
}: TitleCardProps): ReactElement {
  const reduce = useSafeReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      {eyebrow ? (
        <div className="mb-3 flex items-center gap-2">
          <div className="anime-badge max-w-full">
            <Sparkles size={11} className="text-[var(--accent)] shrink-0" />
            <span className="truncate">{eyebrow}</span>
          </div>
        </div>
      ) : null}
      <h2 data-gsap-heading className="max-w-4xl text-balance font-display text-3xl leading-[1.08] font-black tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {kicker ? (
        <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base lg:text-lg">
          {kicker}
        </p>
      ) : null}
      <div data-gsap-rule className="mt-4 h-[2px] w-14 bg-gradient-to-r from-[var(--accent)] via-[var(--secondary)] to-transparent rounded-full" />
    </motion.div>
  )
}
