'use client'

import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { ExternalLink, Music2, X } from 'lucide-react'
import type { MusicConfig } from '@/types/content'

interface PlayerInstance {
  destroy: () => void
  playVideo: () => void
}

interface PlayerStateEvent {
  data: number
}

interface PlayerOptions {
  videoId: string
  width: string
  height: string
  host?: string
  playerVars: Record<string, string | number>
  events: {
    onReady?: () => void
    onStateChange?: (event: PlayerStateEvent) => void
    onError?: () => void
  }
}

interface YoutubeApi {
  Player: new (element: HTMLElement, options: PlayerOptions) => PlayerInstance
  PlayerState: { PLAYING: number }
}

declare global {
  interface Window {
    YT?: YoutubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}

function getYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()
    let id = ''
    if (host === 'youtu.be') id = parsed.pathname.slice(1)
    else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      id = parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || ''
    }
    return /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

export default function SiteMusicPlayer({ config }: { config?: MusicConfig }): ReactElement | null {
  const videoId = useMemo(() => getYouTubeId(config?.youtubeUrl || ''), [config?.youtubeUrl])
  const enabled = config?.enabled === true
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [playerError, setPlayerError] = useState(false)
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled || !open || !videoId || playerError || !mountRef.current) return

    let cancelled = false
    let player: PlayerInstance | null = null
    let readyCallback: (() => void) | null = null
    let previousReadyCallback: (() => void) | undefined
    const createPlayer = () => {
      if (cancelled || !window.YT?.Player || !mountRef.current || player) return
      const width = Math.max(200, Math.min(320, window.innerWidth - 32))
      player = new window.YT.Player(mountRef.current, {
        videoId,
        width: String(width),
        height: '200',
        host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 0, controls: 1, playsinline: 1, rel: 0, origin: window.location.origin },
        events: {
          onStateChange: (event) => setPlaying(event.data === window.YT?.PlayerState.PLAYING),
          onError: () => setPlayerError(true),
        },
      })
    }

    if (window.YT?.Player) {
      createPlayer()
    } else {
      previousReadyCallback = window.onYouTubeIframeAPIReady
      const ready = () => {
        previousReadyCallback?.()
        createPlayer()
      }
      readyCallback = ready
      window.onYouTubeIframeAPIReady = ready
      if (!document.querySelector('script[data-site-youtube-api]')) {
        const script = document.createElement('script')
        script.src = 'https://www.youtube.com/iframe_api'
        script.async = true
        script.dataset.siteYoutubeApi = 'true'
        script.onerror = () => { if (!cancelled) setPlayerError(true) }
        document.head.appendChild(script)
      }
    }

    return () => {
      cancelled = true
      if (readyCallback && window.onYouTubeIframeAPIReady === readyCallback) {
        window.onYouTubeIframeAPIReady = previousReadyCallback
      }
      player?.destroy()
    }
  }, [enabled, open, videoId, playerError])

  if (!enabled || !videoId) return null

  const title = config.title.trim() || 'Featured track'

  return (
    <>
      {open && (
        <section id="site-music-player" className="site-music-panel" aria-label="Portfolio music player">
          <header className="site-music-panel__header">
            <div className="min-w-0">
              <p className="site-music-panel__eyebrow">NOW TUNING</p>
              <h2 className="site-music-panel__title">{title}</h2>
            </div>
            <button type="button" className="site-music-panel__close" onClick={() => { setOpen(false); setPlaying(false) }} aria-label="Close music player">
              <X size={16} />
            </button>
          </header>
          {playerError ? (
            <a className="site-music-panel__fallback" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">
              Player unavailable — open track on YouTube <ExternalLink size={14} />
            </a>
          ) : (
            <>
              <div className="site-music-panel__mount" ref={mountRef} />
              <p className="site-music-panel__hint">Press play in the player to listen.</p>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        className={`site-music-toggle${playing ? ' is-playing' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={`${open ? 'Close' : 'Open'} music player: ${title}${playing ? ', playing' : ''}`}
        aria-expanded={open}
        aria-controls="site-music-player"
        title={`${title}${playing ? ' — playing' : ''}`}
      >
        <span className="site-music-disc" aria-hidden="true">
          <span className="site-music-disc__label"><Music2 size={15} /></span>
          <span className="site-music-disc__hole" />
        </span>
        <span className="site-music-toggle__text"><span>{playing ? 'NOW PLAYING' : 'SITE MUSIC'}</span><b>{title}</b></span>
        <span className={`site-music-bars${playing ? ' is-active' : ''}`} aria-hidden="true"><i /><i /><i /><i /></span>
      </button>
    </>
  )
}
