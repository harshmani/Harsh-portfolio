'use client'

import { useEffect, useRef, useState, type ReactElement } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import { Pause, Play } from 'lucide-react'
import type { MusicConfig } from '@/types/content'

const SESSION_PAUSE_KEY = 'site-music-paused'

function getAudioSource(value: string): string | null {
  const source = value.trim()
  if (source.startsWith('/') && !source.startsWith('//')) return source
  try {
    const url = new URL(source)
    const hostname = url.hostname.replace(/^www\./, '').toLowerCase()
    const isYouTubeVideo = hostname === 'youtube.com' || hostname === 'youtu.be' || hostname === 'youtube-nocookie.com' || hostname.endsWith('.youtube.com')
    return !isYouTubeVideo && (url.protocol === 'https:' || url.protocol === 'http:') ? source : null
  } catch {
    return null
  }
}

export default function SiteMusicPlayer({ config, defaultAutoplay = false }: { config?: MusicConfig; defaultAutoplay?: boolean }): ReactElement | null {
  const pathname = usePathname()
  const [mobileControlTarget, setMobileControlTarget] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 639px)')
    const updateTarget = () => setMobileControlTarget(mobile.matches ? document.getElementById('mobile-music-control') : null)
    updateTarget()
    mobile.addEventListener('change', updateTarget)
    return () => mobile.removeEventListener('change', updateTarget)
  }, [pathname])
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)
  const [sessionPaused, setSessionPaused] = useState(false)

  useEffect(() => {
    try {
      setSessionPaused(window.sessionStorage.getItem(SESSION_PAUSE_KEY) === 'true')
    } catch {
      setSessionPaused(false)
    }
  }, [])
  const source = getAudioSource(config?.audioUrl || '')
  const enabled = config?.enabled === true
  const configuredVolume = typeof config?.volume === 'number' && Number.isFinite(config.volume)
    ? config.volume
    : 20
  const volume = Math.max(0, Math.min(100, configuredVolume)) / 100

  useEffect(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setPlaying(false)
    setError(false)
  }, [source])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [source, volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !enabled || !source || !audio.paused || !defaultAutoplay) return

    try {
      if (window.sessionStorage.getItem(SESSION_PAUSE_KEY) === 'true') {
        setSessionPaused(true)
        return
      }
    } catch {
      // Try autoplay even when session storage is unavailable.
    }

    let cancelled = false
    audio.play().then(() => {
      if (cancelled) return
      setAutoplayBlocked(false)
      setError(false)
      setSessionPaused(false)
      try {
        window.sessionStorage.removeItem(SESSION_PAUSE_KEY)
      } catch {
        // Playback can continue without session storage.
      }
    }).catch((playError: unknown) => {
      if (cancelled) return
      if (playError instanceof DOMException && playError.name === 'NotAllowedError') {
        setAutoplayBlocked(true)
      } else {
        setError(true)
      }
    })

    return () => { cancelled = true }
  }, [enabled, source, sessionPaused, defaultAutoplay])

  useEffect(() => {
    if (!autoplayBlocked || !enabled || !source || sessionPaused) return

    const resumeFromGesture = () => {
      const audio = audioRef.current
      if (!audio || !audio.paused) return
      audio.play().then(() => {
        setAutoplayBlocked(false)
        setError(false)
      }).catch(() => {
        // Some browsers continue to require the explicit player button.
      })
    }

    window.addEventListener('pointerdown', resumeFromGesture, { once: true, capture: true })
    window.addEventListener('keydown', resumeFromGesture, { once: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', resumeFromGesture, true)
      window.removeEventListener('keydown', resumeFromGesture, true)
    }
  }, [autoplayBlocked, enabled, source, sessionPaused])

  if (!enabled) return null

  const title = config?.title?.trim() || 'Featured track'

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio || !source) {
      setError(true)
      return
    }

    if (!audio.paused) {
      audio.pause()
      try {
        window.sessionStorage.setItem(SESSION_PAUSE_KEY, 'true')
      } catch {
        // Playback remains paused for the lifetime of the shared player.
      }
      setSessionPaused(true)
      setPlaying(false)
      return
    }

    setAutoplayBlocked(false)
    setError(false)
    try {
      await audio.play()
      try {
        window.sessionStorage.removeItem(SESSION_PAUSE_KEY)
      } catch {
        // The current page can still play without session storage.
      }
      setSessionPaused(false)
    } catch {
      setPlaying(false)
      setError(true)
    }
  }

  const control = (
      <button
        type="button"
        className={`site-music-disc-button${playing ? ' is-playing' : ''}${error ? ' has-error' : ''}`}
        onClick={togglePlayback}
        aria-label={source ? `${playing ? 'Pause' : 'Play'} music: ${title}` : 'Music disk. Upload an audio file in Admin to enable playback.'}
        aria-pressed={playing}
        title={!source ? 'Upload an audio file in Admin to enable playback' : error ? 'Audio could not be played' : autoplayBlocked ? 'Tap to start music (your browser blocked autoplay)' : `${playing ? 'Pause' : 'Play'} ${title}`}
      >
        <span className="site-music-disc" aria-hidden="true">
          <span className="site-music-disc__label">
            {playing ? <Pause size={14} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
          </span>
          <span className="site-music-disc__hole" />
        </span>
        <span className="sr-only" aria-live="polite">
          {!source ? 'Upload an audio file in the admin music settings to enable playback.' : error ? 'Music could not be played. Check the audio file in the admin music settings.' : playing ? 'Music is playing and will repeat.' : sessionPaused ? 'Music is paused for this browsing session.' : autoplayBlocked ? 'Your browser blocked automatic music. Press Play to start.' : 'Music is ready to play.'}
        </span>
      </button>
  )

  return (
    <>
      {source && (
        <audio
          ref={audioRef}
          src={source}
          preload="auto"
          loop
          onPlay={() => { setPlaying(true); setError(false) }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => { setPlaying(false); setError(true) }}
        />
      )}
      {mobileControlTarget ? createPortal(control, mobileControlTarget) : control}
    </>
  )
}
