'use client'

import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Matter from 'matter-js'
import { ArrowDownToLine, Grid2X2, Hand, Magnet, Shuffle, Sparkles } from 'lucide-react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import type { ProjectItem, SkillsData } from '@/types/content'

type Badge = {
  name: string
  category: string
  color: string
}

type DragMeta = {
  pointerId: number
  startX: number
  startY: number
  moved: boolean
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
        list.push({ name: clean, category: cat.name, color: cat.color })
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
  const [motionEnabled, setMotionEnabled] = useState(true)
  const [gravityEnabled, setGravityEnabled] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>('ALL')
  const [selected, setSelected] = useState<string | null>(null)
  const [resetTick, setResetTick] = useState(0)

  const boardRef = useRef<HTMLDivElement>(null)
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([])
  const bodiesRef = useRef<Matter.Body[]>([])
  const engineRef = useRef<Matter.Engine | null>(null)
  const mouseRef = useRef<Matter.Mouse | null>(null)
  const syncTransformsRef = useRef<() => void>(() => {})
  const lastStepTimeRef = useRef(0)
  const gravityEnabledRef = useRef(gravityEnabled)
  gravityEnabledRef.current = gravityEnabled
  const dragMetaRef = useRef<DragMeta | null>(null)
  const suppressClickRef = useRef(false)
  const physics = motionEnabled && !reduced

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
      const gap = 10
      let x = pad
      let y = pad
      let rowHeight = 0

      const positions = badges.map((_, i) => {
        const el = buttonsRef.current[i]
        const w = Math.min(width - pad * 2, el?.offsetWidth || 104)
        const h = el?.offsetHeight || 38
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
        Matter.Bodies.rectangle(bx, by, w, h, {
          chamfer: { radius: 6 },
          restitution: 0.52,
          friction: 0.14,
          frictionStatic: 0.35,
          frictionAir: isGravity ? 0.022 : 0.1,
        }),
      )

      // Bind Matter.Mouse to a detached element so it never attaches blocking wheel or
      // touchstart listeners to the DOM arena; Pointer Events drive mouse.position/button directly.
      const mouse = Matter.Mouse.create(document.createElement('div'))
      mouseRef.current = mouse

      const mouseConstraint = Matter.MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.38,
          damping: 0.12,
          render: { visible: false },
        },
      })

      Matter.Composite.add(engine.world, [...walls, ...bodiesRef.current, mouseConstraint])
      syncTransforms()
    }

    const syncTransforms = () => {
      bodiesRef.current.forEach((body, i) => {
        const el = buttonsRef.current[i]
        if (!el) return
        const w = el.offsetWidth
        const h = el.offsetHeight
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
      mouseRef.current = null
      syncTransformsRef.current = () => {}
      bodiesRef.current = []
      dragMetaRef.current = null
      host.style.height = ''
      buttonsRef.current.forEach((el) => {
        if (el) el.style.transform = ''
      })
    }
  }, [badges, physics, resetTick])

  const syncMousePosition = useCallback((clientX: number, clientY: number) => {
    const host = boardRef.current
    const mouse = mouseRef.current
    if (!host || !mouse) return
    const rect = host.getBoundingClientRect()
    const x = Math.max(4, Math.min(rect.width - 4, clientX - rect.left))
    const y = Math.max(4, Math.min(rect.height - 4, clientY - rect.top))
    mouse.absolute.x = x
    mouse.absolute.y = y
    mouse.position.x = x
    mouse.position.y = y
  }, [])

  const onBoardPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current
    const mouse = mouseRef.current
    if (!physics || !boardRef.current || !engine || !mouse) return
    const targetBadge = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.skills-physics-badge')
    if (!targetBadge) return

    const badgeIdx = buttonsRef.current.indexOf(targetBadge)
    const grabbedBody = badgeIdx >= 0 ? bodiesRef.current[badgeIdx] : undefined

    suppressClickRef.current = false
    syncMousePosition(e.clientX, e.clientY)
    mouse.mousedownPosition.x = mouse.position.x
    mouse.mousedownPosition.y = mouse.position.y
    mouse.button = 0

    if (grabbedBody) {
      Matter.Sleeping.set(grabbedBody, false)
    }
    // Step once immediately so Matter.MouseConstraint latches on fast pointer flicks
    Matter.Engine.update(engine, 16)

    const meta: DragMeta = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    }
    dragMetaRef.current = meta

    const handleMove = (ev: PointerEvent) => {
      if (ev.pointerId !== meta.pointerId || !mouseRef.current || !engineRef.current) return
      if (Math.hypot(ev.clientX - meta.startX, ev.clientY - meta.startY) > 5) {
        meta.moved = true
      }
      syncMousePosition(ev.clientX, ev.clientY)
      const now = performance.now()
      if (meta.moved && now - lastStepTimeRef.current >= 8) {
        Matter.Engine.update(engineRef.current, 16)
        syncTransformsRef.current()
        lastStepTimeRef.current = now
      }
    }

    const handleEnd = (ev: PointerEvent) => {
      if (ev.pointerId !== meta.pointerId) return
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleEnd)
      window.removeEventListener('pointercancel', handleEnd)
      if (mouseRef.current) {
        syncMousePosition(ev.clientX, ev.clientY)
        mouseRef.current.mouseupPosition.x = mouseRef.current.position.x
        mouseRef.current.mouseupPosition.y = mouseRef.current.position.y
        if (meta.moved && engineRef.current) {
          Matter.Engine.update(engineRef.current, 16)
          Matter.Engine.update(engineRef.current, 16)
          Matter.Engine.update(engineRef.current, 16)
          syncTransformsRef.current()
        }
        mouseRef.current.button = -1
        if (engineRef.current) {
          Matter.Engine.update(engineRef.current, 1)
        }
      }
      suppressClickRef.current = meta.moved
      if (meta.moved) {
        window.setTimeout(() => {
          suppressClickRef.current = false
        }, 60)
      }
      dragMetaRef.current = null
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerup', handleEnd, { passive: true })
    window.addEventListener('pointercancel', handleEnd, { passive: true })
  }

  const tossBadges = () => {
    if (!physics) return
    bodiesRef.current.forEach((body) => {
      Matter.Sleeping.set(body, false)
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 14,
        y: (Math.random() - 0.5) * 12 - (gravityEnabled ? 6 : 0),
      })
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14)
    })
  }

  const related = (badge: Badge) => {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
    const key = norm(badge.name)
    return projects.filter((p) => key && p.tech.some((t) => norm(t).includes(key) || key.includes(norm(t))))
  }

  const current = badges.find((b) => b.name === selected)

  return (
    <section className="mt-6">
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
            disabled={!physics}
            onClick={() => setGravityEnabled((v) => !v)}
          >
            {gravityEnabled ? <ArrowDownToLine size={13} /> : <Magnet size={13} />}
            <span>{gravityEnabled ? 'Gravity drop' : 'Free align'}</span>
          </button>

          <button
            type="button"
            className="skills-play-control"
            onClick={tossBadges}
            disabled={!physics}
          >
            <Shuffle size={13} />
            <span>Scatter</span>
          </button>

          <button
            type="button"
            className="skills-play-control"
            onClick={() => setResetTick((v) => v + 1)}
            disabled={!physics}
          >
            <Grid2X2 size={13} />
            <span>Reset</span>
          </button>

          <button
            type="button"
            className="skills-play-control"
            aria-pressed={physics}
            disabled={reduced}
            onClick={() => setMotionEnabled((v) => !v)}
          >
            <Sparkles size={13} />
            <span>{reduced ? 'Reduced motion' : physics ? 'Pause physics' : 'Enable physics'}</span>
          </button>
        </div>
      </div>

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
        className={`skills-physics-board ${physics ? 'skills-physics-board--active' : ''}`}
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
              className={`skills-physics-badge ${dimmed ? 'skills-physics-badge--dimmed' : ''}`}
              aria-pressed={selected === badge.name}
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
              <span
                aria-hidden="true"
                className="skills-physics-badge__dot"
                style={{ background: badge.color }}
              />
              <span>{badge.name}</span>
            </button>
          )
        })}
      </div>

      {!badges.length && (
        <p className="mt-3 text-sm text-[var(--text-secondary)]">No skills have been published yet.</p>
      )}

      {current && (
        <div
          className="mt-4 rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--surface-glass)] p-4 sm:p-5 shadow-sm"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                {current.category}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--text)]">{current.name}</h2>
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
