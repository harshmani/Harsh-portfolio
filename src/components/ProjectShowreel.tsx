'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Observer } from 'gsap/Observer'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { ProjectItem } from '@/types/content'

gsap.registerPlugin(ScrollTrigger, Observer)

interface ProjectShowreelProps {
  projects: ProjectItem[]
  onOpen: (project: ProjectItem) => void
}

export default function ProjectShowreel({ projects, onOpen }: ProjectShowreelProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const tweenRef = useRef<gsap.core.Tween | null>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const bendToRef = useRef<gsap.QuickToFunc | null>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const reduceMotion = useSafeReducedMotion()
  const shouldAnimate = projects.length > 1 && !lowFx && !reduceMotion

  useEffect(() => {
    const track = trackRef.current
    const root = rootRef.current
    let savedLowFx = false
    try {
      savedLowFx = localStorage.getItem('anime-portfolio-low-fx') === 'true'
    } catch {
      // Continue to respect the OS motion preference if storage is blocked.
    }
    if (
      !shouldAnimate ||
      savedLowFx ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !track ||
      !root
    ) return

    const tween = gsap.to(track, {
      xPercent: -50,
      duration: 42,
      ease: 'none',
      repeat: -1,
      paused: true,
    })
    const scrollDrift = gsap.fromTo(track, { x: -36 }, {
      x: 36,
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    })
    const trigger = ScrollTrigger.create({
      trigger: root,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => tween.play(),
      onEnterBack: () => tween.play(),
      onLeave: () => tween.pause(),
      onLeaveBack: () => tween.pause(),
    })
    const bendTo = gsap.quickTo(root, 'rotateY', { duration: 0.34, ease: 'power2.out' })
    const gestureObserver = Observer.create({
      target: root,
      type: 'pointer,touch',
      preventDefault: false,
      onMove: (self) => {
        if (self.event.type.startsWith('touch') || self.x === undefined) return
        const bounds = root.getBoundingClientRect()
        const progress = (self.x - bounds.left) / bounds.width
        bendTo((progress - 0.5) * -2.8)
      },
      onHover: () => tween.pause(),
      onHoverEnd: () => {
        bendTo(0)
        if (!document.hidden && trigger.isActive) tween.play()
      },
      onPress: () => tween.pause(),
      onRelease: () => {
        if (!document.hidden && trigger.isActive) tween.play()
      },
    })

    tweenRef.current = tween
    triggerRef.current = trigger
    bendToRef.current = bendTo
    const onVisibilityChange = () => {
      if (document.hidden || !trigger.isActive) tween.pause()
      else tween.play()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      trigger.kill()
      gestureObserver.kill()
      tween.kill()
      scrollDrift.kill()
      bendTo.tween.kill()
      gsap.set(track, { clearProps: 'transform' })
      gsap.set(root, { clearProps: 'transform' })
      tweenRef.current = null
      triggerRef.current = null
      bendToRef.current = null
    }
  }, [shouldAnimate])

  if (!projects.length) return null

  const copies = shouldAnimate ? [0, 1] : [0]

  return (
    <div
      ref={rootRef}
      className={`project-marquee ${shouldAnimate ? 'project-marquee--animated' : ''}`}
      role="region"
      aria-label="Project image reel. Select a preview to open its details."
      onFocus={() => tweenRef.current?.pause()}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null) && triggerRef.current?.isActive) {
          tweenRef.current?.play()
        }
      }}
    >
      <div ref={trackRef} className="project-marquee__track">
        {copies.map((copy) => (
          <div className="project-marquee__set" key={copy} aria-hidden={copy === 1}>
            {projects.map((project) => (
              <button
                key={`${copy}-${project.id}`}
                type="button"
                className="project-marquee__item"
                onClick={() => onOpen(project)}
                tabIndex={copy === 1 ? -1 : undefined}
                aria-label={`View ${project.title}`}
              >
                <span className="project-marquee__image">
                  {project.image ? (
                    <img src={project.image} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <span className="project-marquee__placeholder" aria-hidden="true">◈</span>
                  )}
                </span>
                <span className="project-marquee__caption">{project.title}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
