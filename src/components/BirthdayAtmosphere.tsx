'use client'

import { ReactElement } from 'react'

const petals = Array.from({ length: 14 }, (_, index) => index)

/** Low-key washi petals and a vermilion seal visible throughout the birthday visit. */
export default function BirthdayAtmosphere({ active }: { active: boolean }): ReactElement | null {
  if (!active) return null

  return (
    <div className="birthday-atmosphere" aria-label="Birthday celebration">
      <div className="birthday-petals" aria-hidden="true">
        {petals.map((petal) => (
          <span
            key={petal}
            className={`birthday-petal birthday-petal--${petal % 3}`}
            style={{
              left: `${(petal * 37 + 9) % 100}%`,
              animationDelay: `${(petal % 7) * -1.7}s`,
              animationDuration: `${13 + (petal % 5) * 2}s`,
              scale: `${0.72 + (petal % 4) * 0.12}`,
            }}
          />
        ))}
      </div>
      <div className="birthday-stamp" role="status">
        <span className="birthday-stamp__seal" lang="ja" aria-hidden="true">祝</span>
        <span className="birthday-stamp__copy">
          <strong>Happy birthday, Harsh</strong>
          <small>Another chapter begins</small>
        </span>
      </div>
    </div>
  )
}
