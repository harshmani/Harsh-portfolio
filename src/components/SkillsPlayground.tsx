'use client'

import { CSSProperties, PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Matter from 'matter-js'
import { ArrowDownToLine, Grid2X2, Hand, Magnet, Shuffle, Sparkles } from 'lucide-react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import type { ProjectItem, SkillLogoConfig, SkillsData } from '@/types/content'
import SkillLogo from '@/components/SkillLogo'

type Badge = {
  name: string
  category: string
  color: string
  logo?: SkillLogoConfig
}

const CATEGORY_SWATCHES = [
  'var(--accent)',
  'var(--gold)',
  'var(--secondary)',
  '#2E7D6B',
  '#6E56CF',
  '#B45309',
]

export default function SkillsPlayground({
  skills,
  projects,
}: {
  skills: SkillsData
  projects: ProjectItem[]
}) {
  const { badges, categories } = useMemo(() => {
    const seen = new Set<string>()
    const rawCats = skills.categories.map((cat, idx) => ({
      name: cat.name,
      color: CATEGORY_SWATCHES[idx % CATEGORY_SWATCHES.length],
      items: cat.items || [],
    }))
    if (skills.currentlyLearning?.length) {
      rawCats.push({
        name: 'Currently learning',
        color: CATEGORY_SWATCHES[rawCats.length % CATEGORY_SWATCHES.length],
        items: skills.currentlyLearning,
      })
    }

    const list: Badge[] = []
    for (const cat of rawCats) {
      for (const rawName of cat.items) {
        const clean = rawName.trim()
        const key = clean.toLowerCase()
        if (!clean || seen.has(key)) continue
        seen.add(key)
        list.push({ name: clean, category: cat.name, color: cat.color, logo: skills.logos?.[clean] })
      }
    }

    const categoryMeta = rawCats
      .map((cat) => ({
        name: cat.name,
        color: cat.color,
        count: list.filter((b) => b.category === cat.name).length,
      }))
      .filter((c) => c.count > 0)

    return { badges: list, categories: categoryMeta }
  }, [skills])

  const reduced = useSafeReducedMotion()
  // Follow the system preference until a visitor explicitly chooses a mode.
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null)
  const [gravityEnabled, setGravityEnabled] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>('ALL')
  const [selected, setSelected] = useState<string | null>(null)
  const [resetTick, setResetTick] = useState(0)
  const [staticOrder, setStaticOrder] = useState<string[]>([])
  const [controlStatus, setControlStatus] = useState('')

  const boardRef = useRef<HTMLDivElement>(null)
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([])
  const bodiesRef = useRef<Matter.Body[]>([])
  const engineRef = useRef<Matter.Engine | null>(null)
  const syncTransformsRef = useRef<() => void>(() => {})
  const gravityEnabledRef = useRef(gravityEnabled)
  gravityEnabledRef.current = gravityEnabled
  const dragCleanupRef = useRef<() => void>(() => {})
  const suppressClickRef = useRef(false)
  const physics = motionOverride ?? !reduced

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.gravity.y = gravityEnabled ? 0.78 : 0
    bodiesRef.current.forEach((body) => {
      Matter.Sleeping.set(body, false)
      body.frictionAir = gravityEnabled ? 0.022 : 0.1
    })
  }, [gravityEnabled])

  useEffect(() => {
    const host = boardRef.current
    if (!host || !physics || !badges.length) return

    let frame = 0
    let engine: Matter.Engine | null = null
    let lastWidth = 0
    let inView = true
    let lastTime = 0
    let disposed = false
    let sizes: Array<{ w: number; h: number }> = []

    const setupWorld = (force = false) => {
      const width = host.clientWidth
      if (!width || (!force && Math.abs(width - lastWidth) < 2)) return
      lastWidth = width

      if (engine) Matter.Engine.clear(engine)

      const isGravity = gravityEnabledRef.current
      engine = Matter.Engine.create({
        enableSleeping: false,
        gravity: { x: 0, y: isGravity ? 0.78 : 0 },
      })
      engineRef.current = engine

      const pad = 16
      const gap = 12
      let x = pad
      let y = pad
      let rowHeight = 0

      sizes = []
      const positions = badges.map((_, i) => {
        const el = buttonsRef.current[i]
        const w = Math.min(width - pad * 2, el?.offsetWidth || 104)
        const h = el?.offsetHeight || 38
        sizes.push({ w, h })
        if (x + w > width - pad && x > pad) {
          x = pad
          y += rowHeight + gap
          rowHeight = 0
        }
        const position = { x: x + w / 2, y: y + h / 2, w, h }
        x += w + gap
        rowHeight = Math.max(rowHeight, h)
        return position
      })

      const arenaHeight = Math.max(430, y + rowHeight + 88)
      host.style.height = `${arenaHeight}px`

      const wall = 90
      const walls = [
        Matter.Bodies.rectangle(width / 2, arenaHeight + wall / 2, width + wall * 2, wall, { isStatic: true, friction: 0.4 }),
        Matter.Bodies.rectangle(-wall / 2, arenaHeight / 2, wall, arenaHeight * 3, { isStatic: true }),
        Matter.Bodies.rectangle(width + wall / 2, arenaHeight / 2, wall, arenaHeight * 3, { isStatic: true }),
        Matter.Bodies.rectangle(width / 2, -wall / 2, width + wall * 2, wall, { isStatic: true }),
      ]

      bodiesRef.current = positions.map(({ x: bx, y: by, w, h }) =>
        Matter.Bodies.circle(bx, by, Math.min(w, h) / 2, {
          restitution: 0.52,
          friction: 0.14,
          frictionStatic: 0.35,
          frictionAir: isGravity ? 0.022 : 0.1,
        }, 24),
      )

      Matter.Composite.add(engine.world, [...walls, ...bodiesRef.current])
      syncTransforms()
    }

    const syncTransforms = () => {
      bodiesRef.current.forEach((body, i) => {
        const el = buttonsRef.current[i]
        if (!el) return
        const { w, h } = sizes[i] || { w: 104, h: 38 }
        el.style.transform = `translate3d(${(body.position.x - w / 2).toFixed(1)}px, ${(body.position.y - h / 2).toFixed(1)}px, 0) rotate(${body.angle.toFixed(4)}rad)`
      })
    }
    syncTransformsRef.current = syncTransforms

    const tick = (time: number) => {
      if (disposed) return
      if (inView && !document.hidden && engine) {
        const delta = lastTime ? Math.min(32, time - lastTime) : 16.7
        if (!gravityEnabledRef.current) {
          // Gentle upright rotational spring keeps arranged badges legible while still flexing on collision.
          for (const body of bodiesRef.current) {
            if (Math.abs(body.angle) > 0.002 || Math.abs(body.angularVelocity) > 0.002) {
              Matter.Body.setAngularVelocity(body, body.angularVelocity * 0.84 - body.angle * 0.04)
            }
          }
        }
        Matter.Engine.update(engine, delta)
        syncTransforms()
        lastTime = time
      } else {
        lastTime = 0
      }
      frame = requestAnimationFrame(tick)
    }

    setupWorld(true)
    const resize = new ResizeObserver(() => setupWorld(false))
    resize.observe(host)
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
    })
    visibility.observe(host)
    frame = requestAnimationFrame(tick)

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      if (engine) Matter.Engine.clear(engine)
      engineRef.current = null
      syncTransformsRef.current = () => {}
      bodiesRef.current = []
      dragCleanupRef.current()
      host.style.height = ''
      buttonsRef.current.forEach((el) => {
        if (el) el.style.transform = ''
      })
    }
  }, [badges, physics, resetTick])

  const onBoardPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current
    const host = boardRef.current
    if (!physics || !host || !engine || e.button !== 0) return
    const targetBadge = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.skills-physics-badge')
    if (!targetBadge) return

    const badgeIdx = buttonsRef.current.indexOf(targetBadge)
    const body = bodiesRef.current[badgeIdx]
    if (!body) return
    dragCleanupRef.current()
    const rect = host.getBoundingClientRect()
    const offsetX = e.clientX - rect.left - body.position.x
    const offsetY = e.clientY - rect.top - body.position.y
    const pointerId = e.pointerId
    const startX = e.clientX
    const startY = e.clientY
    let lastX = startX
    let lastY = startY
    let lastTime = performance.now()
    let velocity = { x: 0, y: 0 }
    let moved = false
    suppressClickRef.current = false
    Matter.Body.setStatic(body, true)

    const handleMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 5) moved = true
      if (!moved) return
      const now = performance.now()
      const dt = Math.max(8, now - lastTime)
      velocity = { x: Math.max(-12, Math.min(12, (ev.clientX - lastX) * 16 / dt)), y: Math.max(-12, Math.min(12, (ev.clientY - lastY) * 16 / dt)) }
      lastX = ev.clientX
      lastY = ev.clientY
      lastTime = now
      const bounds = host.getBoundingClientRect()
      const halfW = targetBadge.offsetWidth / 2
      const halfH = targetBadge.offsetHeight / 2
      Matter.Body.setPosition(body, {
        x: Math.max(halfW, Math.min(bounds.width - halfW, ev.clientX - bounds.left - offsetX)),
        y: Math.max(halfH, Math.min(bounds.height - halfH, ev.clientY - bounds.top - offsetY)),
      })
      syncTransformsRef.current()
    }

    const cleanup = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleEnd)
      window.removeEventListener('pointercancel', handleEnd)
      Matter.Body.setStatic(body, false)
      dragCleanupRef.current = () => {}
    }
    const handleEnd = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      cleanup()
      if (moved) {
        Matter.Body.setVelocity(body, performance.now() - lastTime < 80 ? velocity : { x: 0, y: 0 })
        suppressClickRef.current = true
        window.setTimeout(() => { suppressClickRef.current = false }, 100)
      }
    }

    dragCleanupRef.current = cleanup
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerup', handleEnd, { passive: true })
    window.addEventListener('pointercancel', handleEnd, { passive: true })
  }

  const tossBadges = () => {
    if (!physics) {
      const names = badges.map((badge) => badge.name)
      for (let i = names.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[names[i], names[j]] = [names[j], names[i]]
      }
      setStaticOrder(names)
      setControlStatus('Badges rearranged instantly.')
      return
    }
    bodiesRef.current.forEach((body) => {
      Matter.Sleeping.set(body, false)
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 14,
        y: (Math.random() - 0.5) * 12 - (gravityEnabled ? 6 : 0),
      })
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14)
    })
    setControlStatus('Badges scattered.')
  }

  const resetBadges = () => {
    setStaticOrder([])
    setGravityEnabled(false)
    setResetTick((v) => v + 1)
    setControlStatus('Badges reset to their original order.')
  }

  const related = (badge: Badge) => {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
    const key = norm(badge.name)
    return projects.filter((p) => key && p.tech.some((t) => norm(t).includes(key) || key.includes(norm(t))))
  }

  const current = badges.find((b) => b.name === selected)

  return (
    <section className="skills-playground-layout mt-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 text-[var(--accent)] font-bold">
            <Hand size={13} aria-hidden="true" />
            <span>{badges.length} interactive skill badges</span>
          </span>
          <span className="hidden sm:inline text-[var(--muted)]">
            · Drag with mouse or touch to realign via Matter.js
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="skills-play-control"
            aria-pressed={gravityEnabled}
            disabled={!badges.length}
            onClick={() => {
              setGravityEnabled((v) => !v)
              setControlStatus(gravityEnabled ? 'Free alignment enabled.' : physics ? 'Gravity enabled.' : 'Badges aligned to the bottom.')
            }}
          >
            {gravityEnabled ? <ArrowDownToLine size={13} /> : <Magnet size={13} />}
            <span>{gravityEnabled ? 'Gravity drop' : 'Free align'}</span>
          </button>

          <button
            type="button"
            className="skills-play-control"
            onClick={tossBadges}
            disabled={!badges.length}
          >
            <Shuffle size={13} />
            <span>Scatter</span>
          </button>

          <button
            type="button"
            className="skills-play-control"
            onClick={resetBadges}
            disabled={!badges.length}
          >
            <Grid2X2 size={13} />
            <span>Reset</span>
          </button>

          <button
            type="button"
            className="skills-play-control"
            aria-pressed={physics}
            onClick={() => {
              setMotionOverride(!physics)
              setControlStatus(physics ? 'Instant layout mode enabled.' : 'Animated physics enabled.')
            }}
          >
            <Sparkles size={13} />
            <span>{physics ? 'Pause physics' : 'Enable physics'}</span>
          </button>
        </div>
      </div>
      {reduced && !physics && (
        <p className="mb-3 text-sm text-[var(--text-secondary)]">
          Reduced motion is active. Align, Scatter and Reset update instantly. Enable physics to opt into animation.
        </p>
      )}
      <p className="sr-only" role="status">{controlStatus}</p>

      {/* Category Filter / Color Legend (compact single scroll row on mobile) */}
      {categories.length > 0 && (
        <div
          className="mb-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Skill category highlights"
        >
          <button
            type="button"
            onClick={() => setActiveCategory('ALL')}
            className={`anime-filter-chip shrink-0 text-[11px] ${activeCategory === 'ALL' ? 'anime-filter-chip--active' : ''}`}
          >
            All ({badges.length})
          </button>
          {categories.map((cat) => {
            const active = activeCategory === cat.name
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setActiveCategory((cur) => (cur === cat.name ? 'ALL' : cat.name))}
                className={`anime-filter-chip shrink-0 text-[11px] inline-flex items-center gap-1.5 ${
                  active ? 'anime-filter-chip--active' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ background: active ? 'currentColor' : cat.color }}
                />
                <span>{cat.name}</span>
                <span className="opacity-70">({cat.count})</span>
              </button>
            )
          })}
        </div>
      )}

      <div
        ref={boardRef}
        onPointerDown={onBoardPointerDown}
        className={`skills-physics-board ${physics ? 'skills-physics-board--active' : ''} ${!physics && gravityEnabled ? 'skills-physics-board--bottom' : ''}`}
      >
        {badges.map((badge, i) => {
          const dimmed = activeCategory !== 'ALL' && badge.category !== activeCategory
          return (
            <button
              key={badge.name}
              ref={(el) => {
                buttonsRef.current[i] = el
              }}
              type="button"
              style={{
                '--badge-ink': badge.logo?.color || 'var(--accent)',
                ...(!physics && staticOrder.length ? { order: staticOrder.indexOf(badge.name) } : {}),
              } as CSSProperties}
              className={`skills-physics-badge ${dimmed ? 'skills-physics-badge--dimmed' : ''}`}
              aria-pressed={selected === badge.name}
              aria-label={badge.name}
              title={`${badge.name} · ${badge.category}`}
              onKeyDown={(e) => {
                const directions: Record<string, [number, number]> = {
                  ArrowLeft: [-6, -1],
                  ArrowRight: [6, -1],
                  ArrowUp: [0, -7],
                  ArrowDown: [0, 6],
                }
                const direction = directions[e.key]
                const body = bodiesRef.current[i]
                if (!physics || !direction || !body) return
                e.preventDefault()
                Matter.Sleeping.set(body, false)
                Matter.Body.setVelocity(body, { x: direction[0], y: direction[1] })
              }}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false
                  return
                }
                setSelected((cur) => (cur === badge.name ? null : badge.name))
              }}
            >
              <SkillLogo logo={badge.logo} />
              <span className="skills-physics-badge__label">{badge.name}</span>
            </button>
          )
        })}
      </div>

      {!badges.length && (
        <p className="mt-3 text-sm text-[var(--text-secondary)]">No skills have been published yet.</p>
      )}

      {current && (
        <div
          className="skills-selection mt-4 rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--surface-glass)] p-4 sm:p-5 shadow-sm"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                {current.category}
              </p>
              <h2 className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold text-[var(--text)]"><SkillLogo logo={current.logo} />{current.name}</h2>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="skills-play-control text-xs"
            >
              Clear selection
            </button>
          </div>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
            Related shipped projects
          </p>
          {related(current).length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {related(current).map((p) => (
                <li key={p.id}>
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
                    href={`/projects/${encodeURIComponent(p.id)}`}
                  >
                    {p.title} ↗
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              No published case studies explicitly tagged with {current.name} yet.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
