'use client'

import {
  Building2,
  ExternalLink,
  GitBranch,
  Globe,
  Maximize2,
  MessageSquare,
  Search,
  Share2,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, ReactElement } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import axios from 'axios'
import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import SpotlightCard from './SpotlightCard'
import TitleCard from './TitleCard'
import Reveal from './Reveal'
import ProjectBlueprintVisual from './ProjectBlueprintVisual'
import ProjectShowreel from './ProjectShowreel'
import { useSiteToast } from './SiteToast'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { ProjectItem, SectionHeadingConfig } from '@/types/content'

gsap.registerPlugin(Flip)

function trackProjectClick(id: string) {
  axios.post('/api/analytics', { type: 'project', id }).catch(() => {})
}

function getProjectRole(project: ProjectItem): string {
  if (project.role) return project.role
  const stack = (project.tech || []).join(' ').toLowerCase()
  const hasFrontend = stack.includes('react')
  const hasBackend = stack.includes('asp.net') || stack.includes('node')
  if (hasFrontend && hasBackend) return 'Full-stack engineer'
  if (hasBackend) return 'Backend engineer'
  return project.projectType === 'individual' ? 'Independent engineer' : 'Software engineer'
}

interface ProjectCardProps {
  project: ProjectItem
  isBentoWide?: boolean
  onOpen: (p: ProjectItem) => void
}

function ProjectCard({ project, isBentoWide = false, onOpen }: ProjectCardProps): ReactElement {
  const [tip, setTip] = useState(false)

  const isCompany = project.projectType === 'company'
  const isIndividual = project.projectType === 'individual'
  const isOpenSource = project.projectType === 'open-source'
  const primaryImpact = project.caseStudy?.benchmarks?.[0]
  const projectRole = getProjectRole(project)

  const visualSlot = (
    <div
      onClick={() => {
        trackProjectClick(project.id)
        onOpen(project)
      }}
      className="group w-full min-w-0 cursor-pointer"
    >
      {project.image ? (
        <div data-gsap-image className="project-screenshot w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg-elevated)] aspect-[16/9] shadow-md">
          <img
            src={project.image}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : (
        <div data-gsap-image className="project-screenshot w-full aspect-[16/9] overflow-hidden">
          <ProjectBlueprintVisual project={project} compact={!isBentoWide} />
        </div>
      )}
    </div>
  )

  return (
    <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)]">
      <div
        className={`flex h-full flex-col p-4 sm:p-6 md:p-7 ${
          isBentoWide ? 'lg:grid lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:items-center' : ''
        }`}
      >
        <div className={isBentoWide ? 'mb-4 lg:mb-0 min-w-0 flex items-center' : 'mb-4 min-w-0'}>
          {visualSlot}
        </div>

        <div className="flex flex-col h-full min-w-0">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                {isCompany && (
                  <span className="anime-badge anime-badge--cyan text-[10px] py-1 px-2">
                    <Building2 size={10} />
                    <span>COMPANY BUILD</span>
                  </span>
                )}
                {isIndividual && (
                  <span className="anime-badge anime-badge--purple text-[10px] py-1 px-2">
                    <User size={10} />
                    <span>INDEPENDENT BUILD</span>
                  </span>
                )}
                {isOpenSource && (
                  <span className="anime-badge text-[10px] py-1 px-2">
                    <Globe size={10} />
                    <span>OPEN SOURCE</span>
                  </span>
                )}
                {!isCompany && !isIndividual && !isOpenSource && (
                  <span className="anime-badge text-[10px] py-1 px-2">
                    SHIPPED BUILD
                  </span>
                )}

                {project.featured && (
                  <span className="anime-badge anime-badge--purple text-[10px] py-1 px-2">
                    FEATURED
                  </span>
                )}
              </div>

              <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text)]">
                {project.title}
              </h3>
              {project.subtitle ? (
                <p className="font-mono text-xs text-[var(--secondary)] mt-0.5 font-semibold">
                  {project.subtitle}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {project.showCommentary && project.commentary ? (
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] border border-[var(--line-glow)] text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                  aria-label="Creator notes"
                  onClick={() => setTip(!tip)}
                  onMouseEnter={() => setTip(true)}
                  onMouseLeave={() => setTip(false)}
                >
                  <MessageSquare size={14} />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  trackProjectClick(project.id)
                  onOpen(project)
                }}
                aria-label={`Inspect ${project.title}`}
                title="Inspect details"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--secondary)] hover:text-[var(--secondary)] transition-all"
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)]/70 p-2.5">
            <span className="mr-1 inline-flex min-h-8 items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[11px] font-mono font-bold text-[var(--accent)]"><span className="opacity-80">ROLE</span>{projectRole}</span>
            {primaryImpact && <span className="inline-flex min-h-8 items-center gap-1 rounded-md bg-[var(--secondary-soft)] px-2 py-1 text-[11px] font-mono font-bold text-[var(--secondary)]"><span className="text-sm">{primaryImpact.value}</span><span>{primaryImpact.metric}</span></span>}
            {(project.tech || []).map((technology) => <span key={technology} className="rounded-md border border-[var(--line)] px-2 py-1 text-[11px] font-mono text-[var(--text-secondary)]">{technology}</span>)}
          </div>

          {tip && project.commentary ? (
            <div className="mb-4 rounded-xl border border-[var(--line-glow)] bg-[var(--surface)] p-3 text-xs italic text-[var(--text)] shadow-md">
              <span className="font-bold text-[var(--accent)] not-italic">
                Architect&apos;s Note:{' '}
              </span>
              {project.commentary}
            </div>
          ) : null}

          <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] mb-4">
            {project.description}
          </p>

          {project.modules?.length ? (
            <div className="space-y-2 mb-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs font-mono">
              {project.modules.map((m, mIdx) => (
                <div key={mIdx} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-1.5">
                  <span className="font-bold text-[var(--accent)] shrink-0">[{m.name}]</span>
                  <span className="text-[var(--text-secondary)] break-words">{m.detail}</span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 pt-4">
            {isCompany ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted)]">
                <Building2 size={12} className="text-[var(--secondary)] shrink-0" />
                <span>Enterprise Internal System // Confidential IP</span>
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                {project.links?.live ? (
                  <a
                    href={project.links.live}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackProjectClick(project.id)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--line-glow)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                  >
                    <ExternalLink size={12} />
                    <span>Live System</span>
                  </a>
                ) : null}
                {project.links?.github ? (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackProjectClick(project.id)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--secondary)] transition-colors"
                  >
                    <GitBranch size={12} />
                    <span>Repository</span>
                  </a>
                ) : null}
              </div>
            )}

            <Link
              href={`/projects/${encodeURIComponent(project.id)}`}
              onClick={() => trackProjectClick(project.id)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-mono font-bold text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              <span>Case Study</span>
              <ExternalLink size={11} />
            </Link>
          </div>
        </div>
      </div>
    </SpotlightCard>
  )
}

interface ProjectsProps {
  items?: ProjectItem[]
  heading?: SectionHeadingConfig
  externalFilter?: string | null
  onClearExternalFilter?: () => void
}

export default function Projects({
  items = [],
  heading,
  externalFilter,
  onClearExternalFilter,
}: ProjectsProps): ReactElement {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState<ProjectItem | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const projectViewportRef = useRef<HTMLDivElement>(null)
  const projectGridRef = useRef<HTMLDivElement>(null)
  const pendingFlip = useRef<Flip.FlipState | null>(null)
  const { showToast } = useSiteToast()
  const reduceMotion = useSafeReducedMotion()
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  const captureProjectLayout = () => {
    const cards = projectGridRef.current?.querySelectorAll('[data-project-flip]')
    if (!reduceMotion && cards?.length) pendingFlip.current = Flip.getState(cards)
  }

  const updateFilter = (nextFilter: string) => {
    captureProjectLayout()
    setFilter(nextFilter)
  }

  useEffect(() => {
    if (externalFilter && externalFilter !== filter) {
      captureProjectLayout()
      setFilter(externalFilter)
    }
  }, [externalFilter, filter])

  useEffect(() => {
    if (!selected) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [selected])

  const visibleProjects = useMemo(() => items.filter((p) => p.visible !== false), [items])

  const topTech = useMemo(() => {
    const counts = new Map<string, number>()
    visibleProjects.forEach((p) => {
      ;(p.tech || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1))
    })
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([t]) => t)
  }, [visibleProjects])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return visibleProjects.filter((p) => {
      const hay = [p.title, p.subtitle, p.description, ...(p.tech || [])].join(' ').toLowerCase()
      if (q && !hay.includes(q)) return false
      if (filter === 'all') return true
      if (filter === 'featured') return Boolean(p.featured)
      if (filter === 'company' || filter === 'individual' || filter === 'open-source') {
        return p.projectType === filter
      }
      const f = filter.toLowerCase()
      const taggedMatch = (p.tech || []).some((t) => {
        const tl = t.toLowerCase()
        return tl === f || tl.includes(f) || f.includes(tl)
      })
      if (taggedMatch) return true
      const projectDetails = [
        p.title,
        p.subtitle,
        p.description,
        ...(p.modules || []).flatMap((module) => [module.name, module.detail]),
        ...(p.caseStudy?.architecture || []),
      ].join(' ').toLowerCase()
      return projectDetails.includes(f)
    })
  }, [visibleProjects, search, filter])

  useLayoutEffect(() => {
    const state = pendingFlip.current
    pendingFlip.current = null
    if (!state || reduceMotion) return

    const transition = Flip.from(state, {
      duration: 0.48,
      ease: 'power2.inOut',
      stagger: 0.035,
      prune: true,
      onEnter: (elements) => gsap.fromTo(
        elements,
        { autoAlpha: 0, scale: 0.98 },
        { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.03, ease: 'power2.out' },
      ),
    })
    return () => {
      transition.kill()
    }
  }, [filtered, reduceMotion])

  useLayoutEffect(() => {
    const viewport = projectViewportRef.current
    const track = projectGridRef.current
    if (!viewport || !track || filtered.length < 2 || reduceMotion || lowFx) return

    const media = gsap.matchMedia()
    media.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const slides = Array.from(track.children)
      if (slides.length < 2) return

      viewport.classList.add('projects-horizontal-viewport--pinned')
      track.classList.add('projects-horizontal-track--pinned')

      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)
      if (!getDistance()) {
        viewport.classList.remove('projects-horizontal-viewport--pinned')
        track.classList.remove('projects-horizontal-track--pinned')
        return
      }

      const horizontalTravel = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: viewport,
          start: 'top top+=88',
          end: () => `+=${getDistance()}`,
          pin: viewport,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      return () => {
        horizontalTravel.scrollTrigger?.kill()
        horizontalTravel.kill()
        viewport.classList.remove('projects-horizontal-viewport--pinned')
        track.classList.remove('projects-horizontal-track--pinned')
      }
    })

    return () => media.revert()
  }, [filtered, lowFx, reduceMotion])

  const h = { ...DEFAULT_SECTION_HEADINGS.projects, ...(heading || {}) }
  const hasHorizontalGallery = filtered.length > 1

  const shareProject = (p: ProjectItem) => {
    const url = `${window.location.origin}/projects/${encodeURIComponent(p.id)}`
    navigator.clipboard.writeText(`${p.title} — ${url}`)
    showToast(`Copied link for "${p.title}"`)
  }


  return (
    <section
      id="projects"
      className="portfolio-section relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 flex flex-col justify-center"
    >
      <TitleCard eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />

      {visibleProjects.length > 2 && (
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl p-3 sm:p-4 shadow-xl">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                captureProjectLayout()
                setSearch(e.target.value)
              }}
              placeholder="Search systems or tech stack..."
              className="anime-search-input text-xs sm:text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {[
              { id: 'all', label: `All (${visibleProjects.length})` },
              { id: 'featured', label: 'Featured' },
              { id: 'company', label: 'Company' },
              { id: 'individual', label: 'Individual' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  updateFilter(chip.id)
                  onClearExternalFilter?.()
                }}
                className={`anime-filter-chip text-[11px] sm:text-xs ${
                  filter === chip.id ? 'anime-filter-chip--active' : ''
                }`}
              >
                {chip.label}
              </button>
            ))}
            {topTech.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  updateFilter(t)
                  onClearExternalFilter?.()
                }}
                className={`anime-filter-chip text-[11px] sm:text-xs ${
                  filter.toLowerCase() === t.toLowerCase() ? 'anime-filter-chip--active' : ''
                }`}
              >
                {t}
              </button>
            ))}
            {externalFilter &&
              !['all', 'featured', 'company', 'individual', ...topTech].some(
                (k) => k.toLowerCase() === filter.toLowerCase(),
              ) && (
                <button
                  type="button"
                  onClick={() => {
                    updateFilter('all')
                    onClearExternalFilter?.()
                  }}
                  className="anime-filter-chip anime-filter-chip--active text-[11px] sm:text-xs"
                >
                  {filter} ×
                </button>
              )}
          </div>
        </div>
      )}

      <ProjectShowreel
        projects={filtered}
        onOpen={(project) => {
          trackProjectClick(project.id)
          setSelected(project)
        }}
      />

      <div
        ref={projectViewportRef}
        className={hasHorizontalGallery ? 'projects-horizontal-viewport' : undefined}
        role={hasHorizontalGallery ? 'region' : undefined}
        aria-label={hasHorizontalGallery ? 'Project gallery. Scroll vertically on desktop or swipe horizontally to explore projects.' : undefined}
        tabIndex={hasHorizontalGallery ? 0 : undefined}
      >
        <div
          ref={projectGridRef}
          className={hasHorizontalGallery ? 'projects-horizontal-track items-stretch' : 'grid items-stretch gap-6 md:grid-cols-2'}
        >
          {filtered.map((p, idx) => {
            const isBentoWide = idx === 0 && Boolean(p.featured) && filtered.length > 1
            return (
              <Reveal
                key={p.id || idx}
                delay={idx * 0.05}
                className="project-horizontal-slide h-full"
              >
                <ProjectCard project={p} isBentoWide={isBentoWide} onOpen={setSelected} />
              </Reveal>
            )
          })}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98, y: 8 }}
              className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] p-5 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="anime-badge text-[10px] py-0.5 px-2.5 mb-2">
                    <Sparkles size={10} />
                    <span>{String(selected.projectType || 'shipped').toUpperCase()}</span>
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-black text-[var(--text)]">
                    {selected.title}
                  </h3>
                  {selected.subtitle && (
                    <p className="font-mono text-xs sm:text-sm text-[var(--secondary)] mt-1">
                      {selected.subtitle}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => shareProject(selected)}
                    aria-label="Copy project link"
                    title="Share link"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    <Share2 size={16} />
                  </button>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close modal"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:text-[var(--text)]"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {selected.image ? (
                <div className="mb-5 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                  <img
                    src={selected.image}
                    alt={selected.title}
                    className="w-full max-h-72 object-cover"
                  />
                </div>
              ) : (
                <div className="mb-5">
                  <ProjectBlueprintVisual project={selected} />
                </div>
              )}

              <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] mb-5">
                {selected.description}
              </p>

              {selected.commentary && (
                <div className="mb-5 rounded-xl border border-[var(--line-glow)] bg-[var(--accent-soft)] p-3.5 text-xs sm:text-sm text-[var(--text)]">
                  <strong className="text-[var(--accent)]">Architect&apos;s Note: </strong>
                  {selected.commentary}
                </div>
              )}

              {selected.modules?.length > 0 && (
                <div className="mb-5 space-y-2.5">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Architecture Sub-Modules
                  </h4>
                  <div className="space-y-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 font-mono text-xs">
                    {selected.modules.map((m, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                        <span className="font-bold text-[var(--accent)] shrink-0">[{m.name}]</span>
                        <span className="text-[var(--text-secondary)]">{m.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 mb-5">
                {selected.tech?.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs font-mono text-[var(--text)]"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[var(--line)]">
                <Link
                  href={`/projects/${encodeURIComponent(selected.id)}`}
                  className="framer-btn-primary text-xs"
                >
                  <ExternalLink size={13} />
                  <span>Read Full Case Study</span>
                </Link>
                {selected.projectType !== 'company' && selected.links?.live && (
                  <a
                    href={selected.links.live}
                    target="_blank"
                    rel="noreferrer"
                    className="framer-btn-secondary text-xs"
                  >
                    <ExternalLink size={13} />
                    <span>Open Live System</span>
                  </a>
                )}
                {selected.projectType !== 'company' && selected.links?.github && (
                  <a
                    href={selected.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="framer-btn-secondary text-xs"
                  >
                    <GitBranch size={13} />
                    <span>View GitHub Repo</span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
