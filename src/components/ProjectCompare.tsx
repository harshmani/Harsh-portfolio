'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Columns2, X } from 'lucide-react'
import type { ProjectItem } from '@/types/content'
import { useOverlayScrollLock } from '@/hooks/useOverlayScrollLock'

export default function ProjectCompare({ projects }: { projects: ProjectItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  useOverlayScrollLock(open)
  const [ids, setIds] = useState(['', ''])
  const [tab, setTab] = useState(0)
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])
  if (projects.length < 2) return null
  const selected = ids.map((id) => projects.find((p) => p.id === id))
  const fields = [
    ['Contribution', (p: ProjectItem) => p.role],
    ['Technology', (p: ProjectItem) => p.tech?.join(' · ')],
    ['Architecture', (p: ProjectItem) => p.caseStudy?.architecture?.join(' ')],
    ['Outcome', (p: ProjectItem) => p.caseStudy?.outcome],
  ] as const
  return <>
    <button type="button" className="framer-btn-secondary mb-4 inline-flex items-center gap-2 text-xs" onClick={() => {
      setIds([projects[0].id, projects[1].id])
      setTab(0)
      setOpen(true)
    }}><Columns2 size={15} /> Compare projects</button>
    <dialog ref={dialog} className="project-compare ui-dialog" aria-labelledby="compare-title" onClose={() => setOpen(false)}
      onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
      <div className="compare-shell">
        <header className="compare-header">
          <div><p className="compare-kicker">Project workspace</p><h2 id="compare-title">Compare projects</h2></div>
          <button type="button" className="compare-close" onClick={() => setOpen(false)} aria-label="Close comparison"><X size={20} /></button>
        </header>
        <p className="compare-description">Explore contributions, architecture and outcomes side by side.</p>
        <div className="compare-tabs" aria-label="Choose project to view">
          {[0, 1].map((i) => <button key={i} type="button" aria-pressed={tab === i} onClick={() => setTab(i)}>Project {i + 1}</button>)}
        </div>
        <div className="compare-grid">
          {selected.map((project, i) => <article key={i} className="compare-card" data-active={tab === i}>
            <label className="compare-label">Project 0{i + 1}
              <select value={ids[i]} onChange={(e) => {
                const value = e.target.value
                setIds((old) => old.map((id, index) => index === i ? value : id))
              }}>
                {projects.map((p) => <option key={p.id} value={p.id} disabled={p.id === ids[1 - i]}>{p.title}</option>)}
              </select>
            </label>
            {project && <>
              <div className="compare-title-block">
                <span className="compare-index" aria-hidden="true">0{i + 1}</span>
                <h3>{project.title}</h3>
              </div>
              <div className="compare-fields">
                {fields.map(([label, read]) => <div key={label}><p className="compare-kicker">{label}</p>
                  <p>{read(project) || 'Not documented'}</p></div>)}
              </div>
              <Link className="compare-link" href={`/projects/${encodeURIComponent(project.id)}`} onClick={() => setOpen(false)}>Open case study ↗</Link>
            </>}
          </article>)}
        </div>
      </div>
    </dialog>
  </>
}
