'use client'

import { ReactNode, CSSProperties, ReactElement } from 'react'
import { motion } from 'framer-motion'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  style?: CSSProperties
}

export default function Reveal({
  children,
  delay = 0,
  className = '',
  style,
}: RevealProps): ReactElement {
  const reduce = useSafeReducedMotion()

  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
