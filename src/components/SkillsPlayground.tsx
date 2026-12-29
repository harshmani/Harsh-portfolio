'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Matter from 'matter-js'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import type { ProjectItem, SkillsData } from '@/types/content'

type Badge = { name: string; category: string }
type Drag = { index: number; pointer: number; x: number; y: number; lastX: number; lastY: number; moved: boolean }

export default function SkillsPlayground({ skills, projects }: { skills: SkillsData; projects: ProjectItem[] }) {
  const badges = useMemo(() => {
    const seen = new Set<string>()
    return [
      ...skills.categories.flatMap((category) => category.items.map((name) => ({ name, category: category.name }))),
      ...(skills.currentlyLearning || []).map((name) => ({ name, category: 'Currently learning' })),
    ].filter(({ name }) => {
      const key = name.trim().toLowerCase()
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [skills])
  const reduced = useSafeReducedMotion()
  const [motionEnabled, setMotionEnabled] = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [reset, setReset] = useState(0)
  const board = useRef<HTMLDivElement>(null)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const bodies = useRef<Matter.Body[]>([])
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  const physics = motionEnabled && !reduced

  useEffect(() => {
    const host = board.current
    if (!host || !physics || !badges.length) return
    let frame = 0
    let engine: Matter.Engine | null = null
    let lastWidth = 0
    let inView = true
    let lastTime = 0
    let disposed = false
    const place = () => {
      const width = host.clientWidth
      if (!width || width === lastWidth) return
      lastWidth = width
      if (engine) Matter.Engine.clear(engine)
      engine = Matter.Engine.create({ enableSleeping: true, gravity: { x: 0, y: 0.65 } })
      const gap = 10
      let x = gap, y = gap, rowHeight = 0
      const positions = badges.map((_, i) => {
        const el = buttons.current[i]
        const w = Math.min(width - gap * 2, el?.offsetWidth || 90)
        const h = el?.offsetHeight || 40
        if (x + w > width - gap && x > gap) { x = gap; y += rowHeight + gap; rowHeight = 0 }
        const position = { x: x + w / 2, y: y + h / 2, w, h }
        x += w + gap
        rowHeight = Math.max(rowHeight, h)
        return position
      })
      const height = Math.max(380, y + rowHeight + 55)
      host.style.height = `${height}px`
      const wall = 80
      const walls = [
        Matter.Bodies.rectangle(width / 2, height + wall / 2, width + wall * 2, wall, { isStatic: true }),
        Matter.Bodies.rectangle(-wall / 2, height / 2, wall, height * 3, { isStatic: true }),
        Matter.Bodies.rectangle(width + wall / 2, height / 2, wall, height * 3, { isStatic: true }),
        Matter.Bodies.rectangle(width / 2, -wall / 2, width + wall * 2, wall, { isStatic: true }),
      ]
      bodies.current = positions.map(({ x, y, w, h }) => Matter.Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: 5 }, restitution: 0.45, friction: 0.12, frictionAir: 0.025,
      }))
      Matter.Composite.add(engine.world, [...walls, ...bodies.current])
      drag.current = null
    }
    const tick = (time: number) => {
      if (disposed) return
      if (inView && !document.hidden && engine) {
        const delta = lastTime ? Math.min(32, time - lastTime) : 16.7
        Matter.Engine.update(engine, delta)
        bodies.current.forEach((body, i) => {
          const el = buttons.current[i]
          if (!el) return
          const w = el.offsetWidth, h = el.offsetHeight
          el.style.transform = `translate3d(${body.position.x - w / 2}px, ${body.position.y - h / 2}px, 0) rotate(${body.angle}rad)`
        })
        lastTime = time
      } else lastTime = 0
      frame = requestAnimationFrame(tick)
    }
    place()
    const resize = new ResizeObserver(place)
    resize.observe(host)
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting })
    visibility.observe(host)
    frame = requestAnimationFrame(tick)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      if (engine) Matter.Engine.clear(engine)
      bodies.current = []
      drag.current = null
      host.style.height = ''
      buttons.current.forEach((el) => { if (el) el.style.transform = '' })
    }
  }, [badges, physics, reset])

  const related = (badge: Badge) => {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
    const key = norm(badge.name)
    return projects.filter((p) => key && p.tech.some((t) => norm(t) === key))
  }
  const current = badges.find((b) => b.name === selected)

  return <section className="mt-6">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">{badges.length} skill badges</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="skills-play-control" aria-pressed={physics} disabled={reduced} onClick={() => setMotionEnabled((v) => !v)}>{reduced ? 'Reduced motion' : physics ? 'Pause physics' : 'Enable physics'}</button>
        <button type="button" className="skills-play-control" onClick={() => setReset((v) => v + 1)} disabled={!physics}>Reset</button>
      </div>
    </div>
    <div ref={board} className={`skills-physics-board ${physics ? 'skills-physics-board--active' : ''}`}>
      {badges.map((badge, i) => <button key={badge.name} ref={(el) => { buttons.current[i] = el }} type="button"
        className="skills-physics-badge" aria-pressed={selected === badge.name} title={badge.category}
        onPointerDown={(e) => {
          const body = bodies.current[i], rect = board.current?.getBoundingClientRect()
          suppressClick.current = false
          if (!physics || !body || !rect) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { index: i, pointer: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false }
          Matter.Body.setVelocity(body, { x: 0, y: 0 })
        }}
        onPointerMove={(e) => {
          const d = drag.current, body = bodies.current[i], rect = board.current?.getBoundingClientRect()
          if (!d || d.index !== i || d.pointer !== e.pointerId || !body || !rect) return
          if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) d.moved = true
          if (d.moved) {
            Matter.Sleeping.set(body, false)
            Matter.Body.setPosition(body, { x: Math.max(body.bounds.max.x - body.position.x, Math.min(rect.width - (body.bounds.max.x - body.position.x), e.clientX - rect.left)), y: Math.max(20, Math.min(rect.height - 20, e.clientY - rect.top)) })
            Matter.Body.setVelocity(body, { x: Math.max(-12, Math.min(12, e.clientX - d.lastX)), y: Math.max(-12, Math.min(12, e.clientY - d.lastY)) })
          }
          d.lastX = e.clientX; d.lastY = e.clientY
        }}
        onLostPointerCapture={() => { if (drag.current?.index === i) { suppressClick.current = drag.current.moved; drag.current = null } }}
        onKeyDown={(e) => {
          const directions: Record<string, [number, number]> = { ArrowLeft: [-5, -2], ArrowRight: [5, -2], ArrowUp: [0, -8], ArrowDown: [0, 5] }
          const direction = directions[e.key], body = bodies.current[i]
          if (!physics || !direction || !body) return
          e.preventDefault()
          Matter.Sleeping.set(body, false)
          Matter.Body.setVelocity(body, { x: direction[0], y: direction[1] })
        }}
        onClick={() => { if (suppressClick.current) { suppressClick.current = false; return } setSelected(badge.name) }}>
        {badge.name}
      </button>)}
    </div>
    {!badges.length && <p className="text-sm text-[var(--text-secondary)]">No skills have been published yet.</p>}
    {current && <div className="mt-4 border border-[var(--line)] bg-[var(--surface)] p-4" aria-live="polite">
      <p className="font-mono text-xs uppercase text-[var(--accent)]">{current.category}</p>
      <h2 className="mt-1 font-display text-xl font-bold text-[var(--text)]">{current.name}</h2>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">Related projects</p>
      {related(current).length ? <ul className="mt-2 space-y-1">{related(current).map((p) => <li key={p.id}><Link className="text-sm font-semibold text-[var(--accent)] underline" href={`/projects/${encodeURIComponent(p.id)}`}>{p.title} ↗</Link></li>)}</ul>
        : <p className="mt-1 text-sm text-[var(--text-secondary)]">No published projects tagged with this skill.</p>}
    </div>}
  </section>
}
