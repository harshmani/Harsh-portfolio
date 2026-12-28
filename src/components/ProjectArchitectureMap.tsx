'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowDown, ArrowRight, Boxes, Cpu, Gauge, Layers3 } from 'lucide-react'
import { ReactElement, ReactNode } from 'react'
import { ProjectItem } from '@/types/content'

function FlowArrow(): ReactElement {
  return <div className="flex items-center justify-center text-[var(--secondary)]" aria-hidden="true"><ArrowRight size={16} className="hidden md:block"/><ArrowDown size={16} className="md:hidden"/></div>
}

function FlowPanel({ title, icon, children }: { title: string; icon: ReactElement; children: ReactNode }): ReactElement {
  return <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)]/80 p-3.5"><div className="mb-2 flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--muted)]">{icon}<span>{title}</span></div>{children}</div>
}

export default function ProjectArchitectureMap({ project }: { project: ProjectItem }): ReactElement {
  const benchmarks = project.caseStudy?.benchmarks || []
  const [activeModule, setActiveModule] = useState(0)
  const modules = project.modules || []
  return (
    <section id="project-architecture-map" data-panel-title="System map" aria-labelledby="project-architecture-title" className="manga-story-panel rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-6">
      <div className="mb-4"><p className="font-mono text-[10px] uppercase tracking-[.2em] text-[var(--accent)]">System map</p><h2 id="project-architecture-title" className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--text)]">How this project fits together</h2></div>
      <div className="grid gap-2 md:grid-cols-[1fr_auto_1.35fr_auto_1.1fr_auto_1.1fr] md:items-stretch">
        <FlowPanel title="Project" icon={<Cpu size={13}/> }>
          <Link href="#project-overview" className="manga-ink-link text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)]">{project.title}</Link>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">{project.subtitle}</p>
        </FlowPanel>
        <FlowArrow />
        <FlowPanel title="Core modules" icon={<Layers3 size={13}/> }>
          <div className="flex flex-wrap gap-1.5">{(project.modules || []).map((module, index) => <Link key={module.name} href={`#project-module-${index}`} className="manga-ink-link rounded-md border border-[var(--line)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]">{module.name}</Link>)}</div>
        </FlowPanel>
        <FlowArrow />
        <FlowPanel title="Technology" icon={<Boxes size={13}/> }>
          <div className="flex flex-wrap gap-1.5">{project.tech.map((technology) => <Link key={technology} href={`/?skill=${encodeURIComponent(technology)}#skills`} className="manga-ink-link rounded-md border border-[var(--line)] px-2 py-1 text-[11px] text-[var(--secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]">{technology}</Link>)}</div>
        </FlowPanel>
        <FlowArrow />
        <FlowPanel title="Measured impact" icon={<Gauge size={13}/> }>
          {benchmarks.length ? <Link href="#project-results" className="block space-y-1.5 hover:text-[var(--accent)]">{benchmarks.slice(0, 2).map((benchmark) => <span key={benchmark.metric} className="flex flex-wrap items-baseline gap-x-1.5 text-[11px]"><strong className="text-[var(--accent)]">{benchmark.value}</strong><span className="text-[var(--text-secondary)]">{benchmark.metric}</span></span>)}</Link> : <p className="text-[11px] text-[var(--muted)]">Project outcomes</p>}
        </FlowPanel>
      </div>
      {modules.length > 0 && (
        <div className="mt-5 border-t border-[var(--line)] pt-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">Guided system walkthrough</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {modules.map((module, index) => <button key={index} type="button" aria-pressed={activeModule === index}
              onClick={() => setActiveModule(index)}
              className={`border px-3 py-2 text-xs ${activeModule === index ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]' : 'border-[var(--line)] text-[var(--text-secondary)]'}`}>
              {index + 1}. {module.name}
            </button>)}
          </div>
          <div className="mt-3 border-l-2 border-[var(--accent)] pl-3" aria-live="polite">
            <h3 className="font-semibold">{modules[activeModule]?.name}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{modules[activeModule]?.detail}</p>
            <div className="mt-2 flex gap-3 text-xs">
              <button disabled={activeModule === 0} onClick={() => setActiveModule((n) => n - 1)} className="disabled:opacity-40">Previous</button>
              <button disabled={activeModule >= modules.length - 1} onClick={() => setActiveModule((n) => n + 1)} className="disabled:opacity-40">Next</button>
            </div>
          </div>
        </div>
      )}
      {!!project.caseStudy?.architecture?.length && (
        <div className="manga-map-annotations" aria-label="Architecture design annotations">
          {project.caseStudy.architecture.slice(0, 2).map((decision, index) => (
            <Link
              key={`${index}-${decision}`}
              href="#project-architecture-decisions"
              className="manga-ink-link manga-map-annotation"
            >
              <span>Decision 0{index + 1}</span>
              <span>{decision}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
