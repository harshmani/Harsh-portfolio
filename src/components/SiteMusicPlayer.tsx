'use client'

import { useEffect, useRef, useState, type ReactElement } from 'react'
import { Play, Square } from 'lucide-react'
import type { MusicConfig } from '@/types/content'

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

export default function SiteMusicPlayer({ config }: { config?: MusicConfig }): ReactElement | null {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const source = getAudioSource(config?.audioUrl || '')
  const enabled = config?.enabled === true
  const configuredVolume = typeof config?.volume === 'number' && Number.isFinite(config.volume)
    ? config.volume
    : 45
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
      audio.currentTime = 0
      setPlaying(false)
      return
    }

    setError(false)
    try {
      await audio.play()
    } catch {
      setPlaying(false)
      setError(true)
    }
  }

  return (
    <>
      {source && (
        <audio
          ref={audioRef}
          src={source}
          preload="none"
          onPlay={() => { setPlaying(true); setError(false) }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => { setPlaying(false); setError(true) }}
        />
      )}
      <button
        type="button"
        className={`site-music-disc-button${playing ? ' is-playing' : ''}${error ? ' has-error' : ''}`}
        onClick={togglePlayback}
        aria-label={source ? `${playing ? 'Stop' : 'Play'} music: ${title}` : 'Music disk. Upload an audio file in Admin to enable playback.'}
        aria-pressed={playing}
        title={!source ? 'Upload an audio file in Admin to enable playback' : error ? 'Audio could not be played' : `${playing ? 'Stop' : 'Play'} ${title}`}
      >
        <span className="site-music-disc" aria-hidden="true">
          <span className="site-music-disc__label">
            {playing ? <Square size={13} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
          </span>
          <span className="site-music-disc__hole" />
        </span>
        <span className="sr-only" aria-live="polite">
          {!source ? 'Upload an audio file in the admin music settings to enable playback.' : error ? 'Music could not be played. Check the audio file in the admin music settings.' : playing ? 'Music is playing.' : 'Music is stopped.'}
        </span>
      </button>
    </>
  )
}
