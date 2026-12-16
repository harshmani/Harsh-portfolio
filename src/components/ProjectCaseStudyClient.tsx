'use client'

import { ReactElement, useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Building2,
  Cpu,
  ExternalLink,
  GitBranch,
  Layers,
  Share2,
  X,
} from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'
import ProjectBlueprintVisual from '@/components/ProjectBlueprintVisual'
import ProjectArchitectureMap from '@/components/ProjectArchitectureMap'
import { useSiteToast } from '@/components/SiteToast'
import { ProjectItem } from '@/types/content'

interface ProjectCaseStudyClientProps {
  project: ProjectItem | null
}

export default function ProjectCaseStudyClient({
  project,
}: ProjectCaseStudyClientProps): ReactElement {
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null)
  const { showToast } = useSiteToast()

  useEffect(() => {
    if (!project?.id) return
    axios.post('/api/analytics', { type: 'project', id: project.id }).catch(() => {})
  }, [project?.id])

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--text)] px-4 text-center">
        <h1 className="font-display text-2xl sm:text-3xl font-black mb-2">
          Case Study Not Found
        </h1>
        <p className="text-sm text-[var(--muted)] mb-6">
          This engineering case study does not exist or has been hidden.
        </p>
        <Link href="/#projects" className="framer-btn-primary text-xs">
          <ArrowLeft size={14} />
          <span>Back to Projects</span>
        </Link>
      </div>
    )
  }

  const cs = project.caseStudy || {}
  const gallery =
    cs.gallery && cs.gallery.length > 0
      ? cs.gallery
      : project.image
        ? [{ url: project.image, caption: `${project.title} — Architecture Preview` }]
        : []

  const shareCaseStudy = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    showToast(`Copied case study link for "${project.title}"`)
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Top Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/#projects"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] sm:px-3 sm:text-xs"
          >
            <ArrowLeft size={14} />
            <span>Back to Projects</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={shareCaseStudy}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text)] transition-colors hover:border-[var(--secondary)] sm:px-3 sm:text-xs"
            >
              <Share2 size={13} className="text-[var(--secondary)]" />
              <span className="hidden sm:inline">Share Case Study</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
        {/* Hero Card */}
        <section id="project-overview" className="scroll-mt-24 min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-8 shadow-xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="anime-badge anime-badge--cyan text-[10px] py-0.5 px-2.5">
              <Building2 size={11} />
              <span>{String(project.projectType || 'company').toUpperCase()} CASE STUDY</span>
            </span>
            {project.featured && (
              <span className="anime-badge anime-badge--purple text-[10px] py-0.5 px-2.5">
                FEATURED ARCHITECTURE
              </span>
            )}
          </div>

          <h1 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--text)]">
            {project.title}
          </h1>
          {project.subtitle && (
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold text-[var(--secondary)]">
              {project.subtitle}
            </p>
          )}
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            {project.description}
          </p>

          {project.commentary && (
            <div className="mt-5 rounded-xl border border-[var(--line-glow)] bg-[var(--accent-soft)] p-4 text-xs sm:text-sm text-[var(--text)]">
              <strong className="text-[var(--accent)]">Architect&apos;s Note: </strong>
              {project.commentary}
            </div>
          )}

          {/* Hero Preview Visual */}
          <div className="mt-6">
            {project.image ? (
              <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                <img
                  src={project.image}
                  alt={project.title}
                  data-manga-art="true"
                  data-theme-art={/\.svg(?:[?#]|$)/i.test(project.image) ? 'vector' : undefined}
                  className="w-full max-h-[420px] object-cover"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            ) : (
              <ProjectBlueprintVisual project={project} />
            )}
          </div>

          {/* Tech Stack + Links */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-5">
            <div className="flex flex-wrap gap-1.5">
              {project.tech?.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs font-mono text-[var(--text)]"
                >
                  {t}
                </span>
              ))}
            </div>

            {project.projectType !== 'company' && (
              <div className="flex flex-wrap gap-2.5">
                {project.links?.live && (
                  <a
                    href={project.links.live}
                    target="_blank"
                    rel="noreferrer"
                    className="framer-btn-primary text-xs"
                  >
                    <ExternalLink size={13} />
                    <span>Live System</span>
                  </a>
                )}
                {project.links?.github && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="framer-btn-secondary text-xs"
                  >
                    <GitBranch size={13} />
                    <span>Repository</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        <ProjectArchitectureMap project={project} />

        {project.role && (
          <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-6">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--secondary)]">My Role</p>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">{project.role}</p>
          </section>
        )}

        {/* Problem Statement */}
        {cs.problem && (
          <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-7">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={16} className="text-[var(--accent)]" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text)]">
                Engineering Problem
              </h2>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
              {cs.problem}
            </p>
          </section>
        )}

        {cs.outcome && (
          <section id="project-outcome" className="rounded-2xl border border-[var(--line-glow)] bg-[var(--accent-soft)] p-4 sm:p-6">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text)]">Outcome</h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">{cs.outcome}</p>
          </section>
        )}

        {/* Benchmarks Telemetry */}
        {cs.benchmarks && cs.benchmarks.length > 0 && (
          <section id="project-results" className="scroll-mt-24">
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-[var(--secondary)]" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text)]">
                Measured Benchmarks
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {cs.benchmarks.map((b, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-5"
                >
                  <p className="font-display text-2xl sm:text-3xl font-black text-[var(--accent)]">
                    {b.value}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-bold text-[var(--text)]">{b.metric}</p>
                  {b.note && (
                    <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">{b.note}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Architecture Decisions & Sub-Modules */}
        <div className="grid gap-6 lg:grid-cols-2">
          {cs.architecture && cs.architecture.length > 0 && (
            <section id="project-architecture-decisions" className="scroll-mt-24 min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Cpu size={16} className="text-[var(--accent)]" />
                <h2 className="font-display text-lg font-bold text-[var(--text)]">
                  Architecture Decisions
                </h2>
              </div>
              <ol className="space-y-3">
                {cs.architecture.map((step, i) => (
                  <li key={i} className="flex gap-3 text-xs sm:text-sm leading-relaxed">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent)]">
                      0{i + 1}
                    </span>
                    <span className="text-[var(--text-secondary)]">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {cs.tradeoffs && cs.tradeoffs.length > 0 && (
            <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Cpu size={16} className="text-[var(--secondary)]" />
                <h2 className="font-display text-lg font-bold text-[var(--text)]">Trade-offs &amp; Constraints</h2>
              </div>
              <ul className="space-y-3">
                {cs.tradeoffs.map((choice, index) => (
                  <li key={index} className="flex gap-3 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                    <span className="text-[var(--secondary)]" aria-hidden="true">↳</span>{choice}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.modules && project.modules.length > 0 && (
            <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Layers size={16} className="text-[var(--secondary)]" />
                <h2 className="font-display text-lg font-bold text-[var(--text)]">
                  Core Sub-Modules
                </h2>
              </div>
              <div className="space-y-3">
                {project.modules.map((m, i) => (
                  <div
                    key={i}
                    id={`project-module-${i}`}
                    className="scroll-mt-24 min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 text-xs sm:text-sm"
                  >
                    <p className="font-mono font-bold text-[var(--secondary)]">[{m.name}]</p>
                    <p className="mt-1 break-words text-[var(--text-secondary)]">{m.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Screenshot / Architecture Gallery */}
        {gallery.length > 0 && (
          <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-6">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text)] mb-4">
              Screenshot &amp; Architecture Gallery
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {gallery.map((g, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightbox(g)}
                  className="group text-left overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                >
                  <div className="aspect-[16/9] overflow-hidden">
                    <img
                      src={g.url}
                      alt={g.caption || project.title}
                      data-manga-art="true"
                      data-theme-art={/\.svg(?:[?#]|$)/i.test(g.url) ? 'vector' : undefined}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  {g.caption && (
                    <p className="px-3.5 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      {g.caption}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Gallery Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.caption || 'Gallery preview'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 rounded-lg bg-black/60 p-2 text-white hover:bg-black"
            >
              <X size={16} />
            </button>
            <img
              src={lightbox.url}
              alt={lightbox.caption || project.title}
              data-manga-art="true"
              data-theme-art={/\.svg(?:[?#]|$)/i.test(lightbox.url) ? 'vector' : undefined}
              className="w-full max-h-[78vh] object-contain rounded-xl"
              decoding="async"
            />
            {lightbox.caption && (
              <p className="mt-2 px-2 pb-1 font-mono text-xs text-[var(--text-secondary)] text-center">
                {lightbox.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
