'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Moon, Sun, Clock } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleTheme, syncAutoTheme, clearOverride } from '@/store/features/themeSlice'

export default function ThemeToggle(): ReactElement {
  const mode = useAppSelector((s) => s.theme.mode)
  const isManualOverride = useAppSelector((s) => s.theme.isManualOverride)
  const dispatch = useAppDispatch()
  const [mounted, setMounted] = useState(false)
  const isNight = mode === 'night'

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      dispatch(syncAutoTheme())
    }, 60_000)
    return () => clearInterval(id)
  }, [dispatch])

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => dispatch(toggleTheme())}
        aria-label={isNight ? 'Switch to White Paper & Black Ink mode' : 'Switch to Black Paper & White Ink mode'}
        title={isNight ? 'Paper Mode (Light)' : 'Ink Mode (Dark)'}
        className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--ui-radius)] border transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
        style={{ borderColor: 'var(--line)', background: 'var(--surface)', color: 'var(--text)' }}
      >
        {mounted ? (isNight ? <Sun size={15} /> : <Moon size={15} />) : <Sun size={15} className="opacity-0" />}
      </button>

      {mounted && isManualOverride && (
        <button
          type="button"
          onClick={() => dispatch(clearOverride())}
          title="You've overridden auto theme. Click to restore auto (time-based) mode"
          aria-label="Restore automatic time-based theme"
          className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--ui-radius)] border transition-all hover:scale-105 opacity-75 hover:opacity-100"
          style={{
            borderColor: 'var(--line)',
            background: 'var(--surface)',
            color: 'var(--accent)',
          }}
        >
          <Clock size={11} />
        </button>
      )}
    </div>
  )
}
