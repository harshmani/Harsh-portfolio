'use client'

import { useRef, useState, ReactNode, MouseEvent, ReactElement } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  tilt?: boolean
}

export default function SpotlightCard({
  children,
  className = '',
  tilt = true,
}: SpotlightCardProps): ReactElement {
  const cardRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ x: number; y: number; on: boolean }>({ x: 0, y: 0, on: false })
  const [transform, setTransform] = useState<string>('')

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setPos({ x, y, on: true })

    if (tilt && window.matchMedia('(pointer: fine)').matches) {
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = ((y - centerY) / centerY) * -7
      const rotateY = ((x - centerX) / centerX) * 7
      setTransform(
        `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`,
      )
    }
  }

  const handleMouseLeave = () => {
    setPos((p) => ({ ...p, on: false }))
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)')
  }

  return (
    <div
      ref={cardRef}
      className={`framer-card-3d relative overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transform || undefined,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
        style={{
          opacity: pos.on ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, var(--spot), transparent 60%)`,
        }}
      />
      <div
        className="pointer-events-none absolute -inset-[1px] rounded-[inherit] transition-opacity duration-300 z-0"
        style={{
          opacity: pos.on ? 1 : 0,
          background: `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, var(--line-glow), transparent 70%)`,
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
          padding: '1px',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}
