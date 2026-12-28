'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Columns2, X } from 'lucide-react'
import type { ProjectItem } from '@/types/content'

export default function ProjectCompare({ projects }: { projects: ProjectItem[] }) {
  const [open, setOpen] = useState(false)
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])
  if (projects.length < 2) return null
  const selected = [projects.find((p) => p.id === left), projects.find((p) => p.id === right)]
  return (
    <>
      <button type="button" className="framer-btn-secondary mb-4 inline-flex items-center gap-2 text-xs" onClick={() => {
        setLeft(projects[0].id)
        setRight(projects[1].id)
        setOpen(true)
      }}><Columns2 size={15} /> Compare projects</button>
      {open && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/65 p-3" onClick={() => setOpen(false)}>
        <section role="dialog" aria-modal="true" aria-label="Compare projects" onClick={(e) => e.stopPropagation()}
          className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto border border-[var(--line)] bg-[var(--bg-elevated)] p-4 text-[var(--text)] shadow-xl sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold">Compare projects</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close comparison"><X size={20} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {selected.map((project, index) => <div key={index} className="min-w-0 space-y-3 border border-[var(--line)] p-3">
              <label className="block text-xs font-mono text-[var(--text-secondary)]">
                Project {index + 1}
                <select className="mt-1 w-full border border-[var(--line)] bg-[var(--surface)] p-2 text-sm text-[var(--text)]"
                  value={index === 0 ? left : right} onChange={(e) => index === 0 ? setLeft(e.target.value) : setRight(e.target.value)}>
                  {projects.map((p) => <option key={p.id} value={p.id} disabled={p.id === (index === 0 ? right : left)}>{p.title}</option>)}
                </select>
              </label>
              {project && <>
                {project.image && <img src={project.image} alt="" className="aspect-video w-full object-contain bg-[var(--surface)]" loading="lazy" />}
                <h3 className="font-display text-xl font-bold">{project.title}</h3>
                {[
                  ['Contribution', project.role],
                  ['Technology', project.tech.join(' · ')],
                  ['Architecture', project.caseStudy?.architecture?.join(' ')],
                  ['Outcome', project.caseStudy?.outcome],
                ].map(([label, value]) => <div key={label}><p className="font-mono text-[10px] uppercase text-[var(--accent)]">{label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{value || 'Not documented'}</p></div>)}
                <Link href={`/projects/${encodeURIComponent(project.id)}`} className="text-sm font-semibold text-[var(--accent)]">Open case study ↗</Link>
              </>}
            </div>)}
          </div>
        </section>
      </div>}
    </>
  )
}
