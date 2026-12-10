'use client'

import { ReactElement, useEffect, useRef, useState } from 'react'

export default function CosmicCompanion(): ReactElement {
  const [greeting, setGreeting] = useState('Tap to say hello')
  const [excited, setExcited] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current)
  }, [])

  const greet = () => {
    if (resetTimer.current) clearTimeout(resetTimer.current)
    setGreeting((current) => current === 'Tap to say hello' || current === 'Welcome aboard!'
      ? 'Hey there, explorer!'
      : 'Welcome aboard!')
    setExcited(true)
    resetTimer.current = setTimeout(() => {
      setGreeting('Tap to say hello')
      setExcited(false)
      resetTimer.current = null
    }, 2600)
  }

  return (
    <button
      type="button"
      className={`cosmic-companion${excited ? ' is-excited' : ''}`}
      onClick={greet}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setExcited(true) }}
      onPointerLeave={() => setExcited(false)}
      aria-label="Cosmic companion. Click or tap to say hello."
    >
      <span className="cosmic-companion__orb" aria-hidden="true">
        <span className="cosmic-companion__shine" />
        <span className="cosmic-companion__eyes"><i /><i /></span>
        <span className="cosmic-companion__smile" />
        <span className="cosmic-companion__spark cosmic-companion__spark--one">✦</span>
        <span className="cosmic-companion__spark cosmic-companion__spark--two">✧</span>
      </span>
      <span className="cosmic-companion__copy">
        <span className="cosmic-companion__name">Nova <span aria-hidden="true">✦</span></span>
        <span className="cosmic-companion__greeting" aria-live="polite">{greeting}</span>
      </span>
    </button>
  )
}
