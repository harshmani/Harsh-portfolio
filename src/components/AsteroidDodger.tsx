'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactElement } from 'react'
import { Gamepad2, RotateCcw, Rocket } from 'lucide-react'
import TitleCard from '@/components/TitleCard'
import { useAppSelector } from '@/store/hooks'

type Phase = 'ready' | 'playing' | 'crashed' | 'cleared'

const GAME_WIDTH = 800
const GAME_HEIGHT = 360
const RUN_SECONDS = 30

export default function AsteroidDodger(): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controlsRef = useRef({ left: false, right: false })
  const mode = useAppSelector((s) => s.theme.mode)
  const isNight = mode === 'night'
  const [phase, setPhase] = useState<Phase>('ready')
  const [score, setScore] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(RUN_SECONDS)
  const [runId, setRunId] = useState(0)

  useEffect(() => {
    if (phase !== 'playing') return
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = GAME_WIDTH * dpr
    canvas.height = GAME_HEIGHT * dpr
    context.setTransform(dpr, 0, 0, dpr, 0, 0)

    const ship = { x: GAME_WIDTH / 2, y: GAME_HEIGHT - 44, radius: 13, speed: 340 }
    const asteroids: Array<{ x: number; y: number; radius: number; speed: number; spin: number; angle: number }> = []
    const stars = Array.from({ length: 54 }, (_, i) => ({
      x: (i * 197 + 31) % GAME_WIDTH,
      y: (i * 113 + 47) % GAME_HEIGHT,
      radius: (i % 3) * 0.35 + 0.55,
      alpha: 0.28 + ((i * 17) % 55) / 100,
    }))
    let leftHeld = false
    let rightHeld = false
    let lastTime = 0
    let elapsed = 0
    let spawnTimer = 0
    let passed = 0
    let displayedSeconds = RUN_SECONDS
    let frame = 0
    let ended = false

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        leftHeld = true
        if (event.key.startsWith('Arrow')) event.preventDefault()
      }
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        rightHeld = true
        if (event.key.startsWith('Arrow')) event.preventDefault()
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') leftHeld = false
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') rightHeld = false
    }
    const onBlur = () => { leftHeld = false; rightHeld = false }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)

    const draw = (time: number) => {
      context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
      const paperTop = isNight ? '#090D16' : '#F9F1E6'
      const paperBottom = isNight ? '#111828' : '#EFE5D6'
      const inkStroke = isNight ? '#F7F6F1' : '#234B90'
      const inkWash = isNight ? 'rgba(247, 246, 241, 0.14)' : 'rgba(35, 75, 144, 0.15)'
      const inkSoft = isNight ? 'rgba(189, 211, 255, 0.65)' : 'rgba(56, 95, 170, 0.58)'

      const background = context.createLinearGradient(0, 0, 0, GAME_HEIGHT)
      background.addColorStop(0, paperTop)
      background.addColorStop(1, paperBottom)
      context.fillStyle = background
      context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      // Faint ink drafting lines
      context.strokeStyle = isNight ? 'rgba(247, 246, 241, 0.05)' : 'rgba(18, 67, 196, 0.06)'
      context.lineWidth = 1
      for (let gx = 40; gx < GAME_WIDTH; gx += 40) {
        context.beginPath()
        context.moveTo(gx, 0)
        context.lineTo(gx, GAME_HEIGHT)
        context.stroke()
      }

      for (const star of stars) {
        context.globalAlpha = star.alpha * (0.8 + Math.sin(time * 0.0015 + star.x) * 0.2)
        context.fillStyle = inkStroke
        context.beginPath()
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1

      for (const rock of asteroids) {
        context.save()
        context.translate(rock.x, rock.y)
        context.rotate(rock.angle)
        context.strokeStyle = inkStroke
        context.fillStyle = inkWash
        context.lineWidth = 1.7
        context.beginPath()
        for (let point = 0; point < 9; point += 1) {
          const angle = (point / 9) * Math.PI * 2
          const bump = point % 2 ? 0.82 : 1
          const px = Math.cos(angle) * rock.radius * bump
          const py = Math.sin(angle) * rock.radius * bump
          if (point === 0) context.moveTo(px, py)
          else context.lineTo(px, py)
        }
        context.closePath()
        context.fill()
        context.stroke()
        // Pen cross-hatch stroke across asteroid face
        context.beginPath()
        context.moveTo(-rock.radius * 0.45, -rock.radius * 0.2)
        context.lineTo(rock.radius * 0.45, rock.radius * 0.25)
        context.stroke()
        context.restore()
      }

      // Pen-and-Ink nib spacecraft
      context.save()
      context.translate(ship.x, ship.y)
      context.fillStyle = inkStroke
      context.beginPath()
      context.moveTo(0, -19)
      context.lineTo(14, 15)
      context.lineTo(0, 9)
      context.lineTo(-14, 15)
      context.closePath()
      context.fill()
      context.fillStyle = paperTop
      context.beginPath()
      context.moveTo(0, -10)
      context.lineTo(4, 4)
      context.lineTo(-4, 4)
      context.closePath()
      context.fill()
      context.fillStyle = inkSoft
      context.beginPath()
      context.moveTo(-5, 13)
      context.lineTo(0, 27 + Math.sin(time * 0.03) * 3)
      context.lineTo(5, 13)
      context.closePath()
      context.fill()
      context.restore()
    }

    const tick = (time: number) => {
      if (ended) return
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0
      lastTime = time
      elapsed += dt
      spawnTimer += dt
      frame += dt

      if (leftHeld || controlsRef.current.left) ship.x -= ship.speed * dt
      if (rightHeld || controlsRef.current.right) ship.x += ship.speed * dt
      ship.x = Math.max(ship.radius + 8, Math.min(GAME_WIDTH - ship.radius - 8, ship.x))

      const spawnEvery = Math.max(0.34, 0.85 - elapsed * 0.012)
      if (spawnTimer >= spawnEvery) {
        spawnTimer = 0
        const radius = 12 + Math.random() * 15
        asteroids.push({
          x: radius + Math.random() * (GAME_WIDTH - radius * 2),
          y: -radius,
          radius,
          speed: 125 + Math.random() * 95 + elapsed * 2,
          spin: (Math.random() - 0.5) * 2.2,
          angle: Math.random() * Math.PI,
        })
      }

      for (let i = asteroids.length - 1; i >= 0; i -= 1) {
        const rock = asteroids[i]
        rock.y += rock.speed * dt
        rock.angle += rock.spin * dt
        const dx = rock.x - ship.x
        const dy = rock.y - ship.y
        if (dx * dx + dy * dy < (rock.radius + ship.radius - 2) ** 2) {
          ended = true
          controlsRef.current = { left: false, right: false }
          setPhase('crashed')
          return
        }
        if (rock.y - rock.radius > GAME_HEIGHT) {
          asteroids.splice(i, 1)
          passed += 1
          setScore(passed * 10)
        }
      }

      const nextSecondsLeft = Math.max(0, Math.ceil(RUN_SECONDS - elapsed))
      if (nextSecondsLeft !== displayedSeconds) {
        displayedSeconds = nextSecondsLeft
        setSecondsLeft(nextSecondsLeft)
      }
      draw(time)

      if (elapsed >= RUN_SECONDS) {
        ended = true
        controlsRef.current = { left: false, right: false }
        setPhase('cleared')
        return
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => {
      ended = true
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      controlsRef.current = { left: false, right: false }
    }
  }, [phase, runId, isNight])

  const setTouchDirection = (direction: 'left' | 'right', active: boolean) => (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    controlsRef.current[direction] = active
  }

  const launch = () => {
    setScore(0)
    setSecondsLeft(RUN_SECONDS)
    setPhase('playing')
    setRunId((id) => id + 1)
  }

  const endMessage = phase === 'crashed'
    ? 'Ship lost in the debris field. Give it another run.'
    : phase === 'cleared'
      ? 'You cleared the sector. Nice flying.'
      : 'Steer through a 30-second debris field. Survive to clear the sector.'

  return (
    <section id="arcade" className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6">
      <div className="walkthrough-stage w-full">
        <TitleCard
          eyebrow="Ink Sketch Arcade // Bonus Plate"
          title="Asteroid Dodger"
          kicker="A quick flight through the sketched debris field. Use ← / → or A / D, and touch the controls on mobile."
        />

        <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--muted)]">
              <Gamepad2 size={15} className="text-[var(--accent)]" aria-hidden="true" />
              <span>SECTOR 07 // NAV TRAINING</span>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs">
              <span className="text-[var(--muted)]">TIME <b className="text-[var(--text)]">{secondsLeft}s</b></span>
              <span className="text-[var(--muted)]">SCORE <b className="text-[var(--secondary)]">{score}</b></span>
            </div>
          </div>

          <div className="relative bg-[var(--surface)]">
            <canvas ref={canvasRef} width={GAME_WIDTH} height={GAME_HEIGHT} className="block h-auto max-h-[min(52vw,360px)] w-full object-contain" aria-label="Asteroid Dodger game field" />
            {phase !== 'playing' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--bg)]/80 px-5 text-center backdrop-blur-[2px]">
                <p className="max-w-lg text-sm text-[var(--text-secondary)]">{endMessage}</p>
                <button type="button" onClick={launch} className="framer-btn-primary inline-flex items-center gap-2 text-sm">
                  {phase === 'ready' ? <Rocket size={15} aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}
                  <span>{phase === 'ready' ? 'Launch mission' : 'Fly again'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--line)] px-4 py-3 sm:px-5">
            <p className="text-xs text-[var(--muted)]">Dodge the inked asteroids. Each one you pass adds 10 points.</p>
            <div className="flex shrink-0 gap-2 md:hidden" aria-label="Touch flight controls">
              <button
                type="button"
                aria-label="Steer left"
                onPointerDown={setTouchDirection('left', true)}
                onPointerUp={setTouchDirection('left', false)}
                onPointerCancel={setTouchDirection('left', false)}
                onPointerLeave={setTouchDirection('left', false)}
                className="grid h-11 w-14 touch-none place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-lg text-[var(--text)] active:border-[var(--accent)]"
              >←</button>
              <button
                type="button"
                aria-label="Steer right"
                onPointerDown={setTouchDirection('right', true)}
                onPointerUp={setTouchDirection('right', false)}
                onPointerCancel={setTouchDirection('right', false)}
                onPointerLeave={setTouchDirection('right', false)}
                className="grid h-11 w-14 touch-none place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-lg text-[var(--text)] active:border-[var(--accent)]"
              >→</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
