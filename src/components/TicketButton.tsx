'use client'

import { ReactElement } from 'react'
import { Download, Sparkles } from 'lucide-react'

interface TicketButtonProps {
  href?: string
  label?: string
  className?: string
}

export default function TicketButton({
  href = '/api/resume',
  label = 'Download CV',
  className = '',
}: TicketButtonProps): ReactElement {
  return (
    <a href={href} className={`framer-btn-primary group ${className}`}>
      <Download size={16} className="transition-transform group-hover:-translate-y-0.5" />
      <span>{label}</span>
      <Sparkles
        size={14}
        className="opacity-70 group-hover:opacity-100 group-hover:rotate-12 transition-all"
      />
    </a>
  )
}
