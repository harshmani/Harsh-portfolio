'use client'

import { ReactElement } from 'react'
import { Cpu, GitCommit, Layers } from 'lucide-react'
import { ProjectItem } from '@/types/content'

export default function ProjectBlueprintVisual({
  project,
  compact = false,
}: {
  project: ProjectItem
  compact?: boolean
}): ReactElement {
  const mods = (project.modules || []).slice(0, 3)
  const techs = (project.tech || []).slice(0, 4)

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg-elevated)] ${
        compact ? 'p-3' : 'p-5'
      } flex flex-col justify-between h-full ${compact ? 'min-h-0' : 'min-h-[170px]'}`}
    >
      {/* Subtle Blueprint Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <div
        className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full blur-2xl opacity-25"
        style={{ background: 'var(--secondary)' }}
      />

      {/* Top Window Chrome */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500/80" />
          <span className="h-2 w-2 rounded-full bg-amber-500/80" />
          <span className="h-2 w-2 rounded-full bg-emerald-500/80" />
          <span className="ml-2 font-mono text-[10px] font-bold text-[var(--muted)] truncate">
            arch://{project.id}
          </span>
        </div>
        <Cpu size={13} className="text-[var(--secondary)] shrink-0" />
      </div>

      {/* Pipeline Nodes */}
      <div className="relative z-10 my-3 flex flex-col gap-2">
        {mods.length > 0 ? (
          mods.map((m, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)]/90 px-2.5 py-1.5 font-mono text-[11px]"
            >
              <span className="flex items-center gap-1.5 font-bold text-[var(--text)] truncate">
                <GitCommit size={12} className="text-[var(--accent)] shrink-0" />
                <span className="truncate">{m.name}</span>
              </span>
              <span className="text-[10px] text-[var(--secondary)] shrink-0">
                NODE_0{i + 1}
              </span>
            </div>
          ))
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)]/90 px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)]">
            <Layers size={13} className="text-[var(--accent)] shrink-0" />
            <span className="truncate">{project.subtitle || project.title}</span>
          </div>
        )}
      </div>

      {/* Bottom Stack Flow */}
      <div className="relative z-10 flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--line)] font-mono text-[10px] text-[var(--muted)]">
        {techs.map((t, idx) => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <span className="text-[var(--text)] font-semibold">{t}</span>
            {idx < techs.length - 1 && <span className="text-[var(--accent)]">→</span>}
          </span>
        ))}
      </div>
    </div>
  )
}
