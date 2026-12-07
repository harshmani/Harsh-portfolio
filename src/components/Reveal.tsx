'use client'

import { ReactNode, CSSProperties, ReactElement } from 'react'
import { motion } from 'framer-motion'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  style?: CSSProperties
  layout?: boolean
}

export default function Reveal({
  children,
  className = '',
  delay = 0,
  style,
  layout = false,
}: RevealProps): ReactElement {
  const reduce = useSafeReducedMotion()

  return (
    <motion.div
      data-gsap-content
      data-project-flip
      className={className}
      style={style}
      layout={layout && !reduce ? 'position' : false}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1], layout: { duration: 0.24, ease: [0.2, 0.8, 0.2, 1] } }}
    >
      {children}
    </motion.div>
  )
}
