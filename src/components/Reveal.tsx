'use client'

import { ReactNode, CSSProperties, ReactElement } from 'react'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  style?: CSSProperties
}

export default function Reveal({
  children,
  className = '',
  delay = 0,
  style,
}: RevealProps): ReactElement {
  return (
    <div
      data-gsap-content
      data-project-flip
      className={className}
      style={style}
      data-gsap-delay={delay || undefined}
    >
      {children}
    </div>
  )
}
