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
import { useEffect, useMemo, useRef, useState, ReactElement, PointerEvent as ReactPointerEvent } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import axios from 'axios'
import SpotlightCard from './SpotlightCard'
import TitleCard from './TitleCard'
import Reveal from './Reveal'
import ProjectBlueprintVisual from './ProjectBlueprintVisual'
import ProjectCoverArt from './ProjectCoverArt'
import ProjectCompare from './ProjectCompare'
import { useSiteToast } from './SiteToast'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { ProjectItem, SectionHeadingConfig } from '@/types/content'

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
  onOpen: (p: ProjectItem) => void
}

function ProjectCard({ project, onOpen }: ProjectCardProps): ReactElement {
  const [tip, setTip] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => setImageFailed(false), [project.image])

  const moveProjectImage = (event: ReactPointerEvent<HTMLDivElement>) => {
    const frame = event.currentTarget
    if (
      event.pointerType === 'touch' ||
      !window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return
    const bounds = frame.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    frame.style.setProperty('--image-shift-x', `${(x * 8).toFixed(2)}px`)
    frame.style.setProperty('--image-shift-y', `${(y * 8).toFixed(2)}px`)
  }

  const resetProjectImage = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--image-shift-x', '0px')
    event.currentTarget.style.setProperty('--image-shift-y', '0px')
  }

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
      className="cursor-pointer w-full min-w-0"
    >
      {project.image && !imageFailed ? (
        <div
          onPointerMove={moveProjectImage}
          onPointerLeave={resetProjectImage}
          className="manga-project-cover relative w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] aspect-[16/9] shadow-sm [--image-shift-x:0px] [--image-shift-y:0px]"
        >
          <img
            src={project.image}
            alt={project.title}
            onError={() => setImageFailed(true)}
            data-manga-art="true"
            data-theme-art={/\.svg(?:[?#]|$)/i.test(project.image) ? 'vector' : undefined}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:hover:scale-[1.025]"
            style={{ transform: 'translate3d(var(--image-shift-x), var(--image-shift-y), 0) scale(1.015)' }}
            loading="lazy"
            decoding="async"
          />
          <span className="project-cover-caption" aria-hidden="true">THE CRAFT / {project.title}</span>
        </div>
      ) : (
        <div className="manga-project-cover relative w-full overflow-hidden aspect-[16/9]">
          <ProjectCoverArt project={project} />
        </div>
      )}
    </div>
  )

  return (
    <SpotlightCard tilt={false} className="group h-full rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] shadow-md transition-[border-color,box-shadow] duration-300 hover:border-[var(--secondary)] hover:shadow-xl">
      <div
        className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-[var(--secondary)] to-transparent transition-transform duration-500 group-hover:scale-x-100"
        aria-hidden="true"
      />
      <div
        className="flex h-full flex-col p-4 sm:p-5"
      >
        <div className="mb-4 min-w-0">
          {visualSlot}
        </div>

          <details className="project-quick-preview mb-3 border-y border-[var(--line)] py-2">
            <summary className="cursor-pointer font-mono text-xs font-semibold text-[var(--accent)]">Preview system architecture</summary>
            <div className="mt-2 space-y-2 text-sm text-[var(--text-secondary)]">
              {(project.caseStudy?.architecture || []).slice(0, 3).map((line, index) => <p key={index}><span className="mr-2 font-mono text-xs text-[var(--accent)]">0{index + 1}</span>{line}</p>)}
              {!project.caseStudy?.architecture?.length && <p>{(project.modules || []).map((module) => module.name).join(' → ') || 'Architecture details are available in the case study.'}</p>}
              <Link href={`/projects/${encodeURIComponent(project.id)}`} className="inline-block font-semibold text-[var(--accent)] underline">Read case study ↗</Link>
            </div>
          </details>

        <div className="flex flex-col h-full min-w-0">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                {isCompany && (
                  <span className="anime-badge anime-badge--cyan text-[9px] sm:text-[10px] py-0.5 px-2">
                    <Building2 size={10} />
                    <span>COMPANY BUILD</span>
                  </span>
                )}
                {isIndividual && (
                  <span className="anime-badge anime-badge--purple text-[9px] sm:text-[10px] py-0.5 px-2">
                    <User size={10} />
                    <span>INDEPENDENT BUILD</span>
                  </span>
                )}
                {isOpenSource && (
                  <span className="anime-badge text-[9px] sm:text-[10px] py-0.5 px-2">
                    <Globe size={10} />
                    <span>OPEN SOURCE</span>
                  </span>
                )}
                {!isCompany && !isIndividual && !isOpenSource && (
                  <span className="anime-badge text-[9px] sm:text-[10px] py-0.5 px-2">
                    SHIPPED BUILD
                  </span>
                )}

                {project.featured && (
                  <span className="anime-badge anime-badge--purple text-[9px] sm:text-[10px] py-0.5 px-2">
                    FEATURED
                  </span>
                )}
              </div>

              <h3 className="project-card-title font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--text)]">
                {project.title}
              </h3>
              {project.subtitle ? (
                <p className="project-card-subtitle font-mono text-xs text-[var(--secondary)] mt-0.5 font-medium">
                  {project.subtitle}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {project.showCommentary && project.commentary ? (
                <button
                  type="button"
                  className="rounded-xl p-2 bg-[var(--accent-soft)] border border-[var(--line-glow)] text-[var(--accent)] transition-all hover:scale-105"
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
                className="rounded-xl p-2 border border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--secondary)] hover:text-[var(--secondary)] transition-all"
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-glow)] bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-mono font-bold text-[var(--accent)]"><span className="opacity-70">ROLE</span>{projectRole}</span>
            {primaryImpact && <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-mono font-semibold text-[var(--secondary)]"><span className="text-[8px] uppercase tracking-wider text-[var(--muted)]">Impact</span><span className="font-display text-sm font-bold">{primaryImpact.value}</span><span>{primaryImpact.metric}</span></span>}
            {!primaryImpact && project.caseStudy?.outcome && <span className="project-card-impact inline-flex min-w-0 items-start gap-1.5 border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] leading-snug text-[var(--text-secondary)]"><span className="shrink-0 font-mono text-[8px] font-bold uppercase tracking-wider text-[var(--accent)]">Impact</span><span className="line-clamp-2">{project.caseStudy.outcome}</span></span>}
          </div>
          {(project.tech || []).length > 0 && (
            <div className="project-card-tech mb-4 flex flex-wrap content-start gap-1.5">
              {project.tech.map((technology) => <span key={technology} className="rounded-full border border-[var(--line)] bg-[var(--surface)]/60 px-2.5 py-1 text-[10px] font-mono text-[var(--text-secondary)] transition-colors hover:border-[var(--secondary)] hover:text-[var(--text)]">{technology}</span>)}
            </div>
          )}

          {tip && project.commentary ? (
            <div className="mb-4 rounded-xl border border-[var(--line-glow)] bg-[var(--surface)] p-3 text-xs italic text-[var(--text)] shadow-md">
              <span className="font-bold text-[var(--accent)] not-italic">
                Architect&apos;s Note:{' '}
              </span>
              {project.commentary}
            </div>
          ) : null}

          <p className="line-clamp-3 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] mb-4">
            {project.description}
          </p>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--line)] pt-3">
            {isCompany ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-[var(--muted)]">
                <Building2 size={12} className="text-[var(--secondary)] shrink-0" />
                <span>Internal enterprise system</span>
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                {project.links?.live ? (
                  <a
                    href={project.links.live}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackProjectClick(project.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--line-glow)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] hover:scale-105 transition-transform"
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--secondary)] transition-colors"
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
              className="manga-ink-link inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-mono font-bold text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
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
  presentation?: { initialVisibleCount?: number; showMoreButton?: boolean }
}

export default function Projects({
  items = [],
  heading,
  externalFilter,
  onClearExternalFilter,
  presentation,
}: ProjectsProps): ReactElement {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [stampedFilter, setStampedFilter] = useState<string | null>(null)
  const [selected, setSelected] = useState<ProjectItem | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const [showAll, setShowAll] = useState(false)
  const initialVisibleCount = Math.max(1, presentation?.initialVisibleCount || 6)
  const { showToast } = useSiteToast()

  useEffect(() => {
    if (externalFilter) {
      setFilter(externalFilter)
      setStampedFilter(externalFilter)
    }
  }, [externalFilter])

  const selectProjectFilter = (nextFilter: string) => {
    setFilter(nextFilter)
    setStampedFilter(nextFilter)
  }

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

  const h = { ...DEFAULT_SECTION_HEADINGS.projects, ...(heading || {}) }
  const displayed = presentation?.showMoreButton !== false && !showAll
    ? filtered.slice(0, initialVisibleCount)
    : filtered

  useEffect(() => setShowAll(false), [search, filter])

  const shareProject = (p: ProjectItem) => {
    const url = `${window.location.origin}/projects/${encodeURIComponent(p.id)}`
    navigator.clipboard.writeText(`${p.title} — ${url}`)
    showToast(`Copied link for "${p.title}"`)
  }


  return (
    <section
      id="projects"
      className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div className="walkthrough-stage w-full">
        <TitleCard eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />
        <ProjectCompare projects={visibleProjects} />

        {visibleProjects.length > 2 && (
          <div data-scroll-bar className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-3 sm:p-3.5 shadow-xl">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search systems or tech stack..."
                className="anime-search-input text-base sm:text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[var(--muted)] hover:text-[var(--text)]"
                >
                  CLEAR
                </button>
              )}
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
                    selectProjectFilter(chip.id)
                    onClearExternalFilter?.()
                  }}
                  onAnimationEnd={() => { if (stampedFilter === chip.id) setStampedFilter(null) }}
                  className={`anime-filter-chip text-[11px] sm:text-xs ${stampedFilter === chip.id ? 'manga-stamp-pop' : ''} ${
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
                    selectProjectFilter(t)
                    onClearExternalFilter?.()
                  }}
                  onAnimationEnd={() => { if (stampedFilter === t) setStampedFilter(null) }}
                  className={`anime-filter-chip text-[11px] sm:text-xs ${stampedFilter === t ? 'manga-stamp-pop' : ''} ${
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
                      selectProjectFilter('all')
                      onClearExternalFilter?.()
                    }}
                    className={`anime-filter-chip anime-filter-chip--active text-[11px] sm:text-xs ${stampedFilter === 'all' ? 'manga-stamp-pop' : ''}`}
                    onAnimationEnd={() => { if (stampedFilter === 'all') setStampedFilter(null) }}
                  >
                    {filter} ×
                  </button>
                )}
            </div>
          </div>
        )}

        <div className="grid items-stretch gap-4 sm:gap-5 lg:grid-cols-2">
          {displayed.map((p, idx) => {
            return (
              <Reveal
                key={p.id || idx}
                delay={(idx % 4) * 0.04}
                className="h-full min-w-0"
              >
                <ProjectCard project={p} onOpen={setSelected} />
              </Reveal>
            )
          })}
        </div>

        {presentation?.showMoreButton !== false && filtered.length > initialVisibleCount && (
          <div className="mt-6 flex justify-center">
            <button type="button" className="framer-btn-secondary text-xs" onClick={() => setShowAll((value) => !value)}>
              {showAll ? 'Show fewer projects' : `Show all projects (${filtered.length})`}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] p-5 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="manga-open-stamp" aria-live="polite">Project file opened</div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="anime-badge text-[10px] py-0.5 px-2.5 mb-2">
                    <Sparkles size={10} />
                    <span>{String(selected.projectType || 'shipped').toUpperCase()}</span>
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)]">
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
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    <Share2 size={16} />
                  </button>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close modal"
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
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
                    data-manga-art="true"
                    data-theme-art={/\.svg(?:[?#]|$)/i.test(selected.image) ? 'vector' : undefined}
                    className="manga-project-detail-image"
                    decoding="async"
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
