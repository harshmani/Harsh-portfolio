'use client'

import { useMemo, useState, ReactElement } from 'react'
import { Code2, Cpu, Database, Layers, Palette, Server, Wrench } from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { ProjectItem, SectionHeadingConfig, SkillsData } from '@/types/content'

function getCategoryIcon(name: string) {
  const n = name.toLowerCase()
  if (n.includes('front') || n.includes('ui') && !n.includes('test')) return Code2
  if (n.includes('back') || n.includes('cloud') || n.includes('api')) return Server
  if (n.includes('data') || n.includes('sql') || n.includes('sync')) return Database
  if (n.includes('test') || n.includes('design') || n.includes('ui')) return Palette
  if (n.includes('tool') || n.includes('devops')) return Wrench
  if (n.includes('system') || n.includes('ai')) return Cpu
  return Layers
}

interface SkillsProps {
  skills?: SkillsData | null
  projects?: ProjectItem[]
  heading?: SectionHeadingConfig
  onSelectTech?: (tech: string) => void
}

export default function Skills({
  skills,
  projects = [],
  heading,
  onSelectTech,
}: SkillsProps): ReactElement {
  const categories = skills?.categories || []
  const h = { ...DEFAULT_SECTION_HEADINGS.skills, ...(heading || {}) }
  const [hoveredSkill, setHoveredSkill] = useState<{ catId: string; item: string } | null>(null)

  const techToProjects = useMemo(() => {
    const map = new Map<string, string[]>()
    projects
      .filter((p) => p.visible !== false)
      .forEach((p) => {
        ;(p.tech || []).forEach((t) => {
          const key = t.trim().toLowerCase()
          const existing = map.get(key) || []
          existing.push(p.title)
          map.set(key, existing)
        })
      })
    return map
  }, [projects])

  const findMatchingProjects = (skillName: string): string[] => {
    const norm = skillName.trim().toLowerCase()
    const direct = techToProjects.get(norm)
    if (direct?.length) return direct
    for (const [k, titles] of techToProjects.entries()) {
      if (norm.includes(k) || k.includes(norm)) return titles
    }
    return []
  }

  return (
    <section
      id="skills"
      className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 min-h-[90svh] flex flex-col justify-center"
    >
      <div className="mb-8">
        <TitleCard className="mb-0" eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />
      </div>

      <div className="grid gap-5 sm:gap-6 md:grid-cols-2">
        {categories.map((cat, idx) => {
          const Icon = getCategoryIcon(cat.name)
          const activeInCard =
            hoveredSkill && hoveredSkill.catId === (cat.id || String(idx))
              ? findMatchingProjects(hoveredSkill.item)
              : []

          return (
            <Reveal key={cat.id || idx} delay={idx * 0.06}>
              <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)] p-5 sm:p-6 md:p-7">
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] border border-[var(--line-glow)] text-[var(--accent)]">
                        <Icon size={16} />
                      </div>
                      <h3 className="font-display text-sm sm:text-lg font-bold tracking-wide text-[var(--text)] uppercase truncate">
                        {cat.name}
                      </h3>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-[var(--muted)] shrink-0">
                      {cat.items?.length || 0} TECHS
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {cat.items?.map((item) => {
                      const matches = findMatchingProjects(item)
                      const hasProjects = matches.length > 0
                      return (
                        <button
                          key={item}
                          type="button"
                          onMouseEnter={() =>
                            setHoveredSkill({ catId: cat.id || String(idx), item })
                          }
                          onMouseLeave={() => setHoveredSkill(null)}
                          onFocus={() =>
                            setHoveredSkill({ catId: cat.id || String(idx), item })
                          }
                          onClick={() => {
                            if (hasProjects && onSelectTech) onSelectTech(item)
                          }}
                          title={
                            hasProjects
                              ? `Used in ${matches.length} project(s) — click to filter`
                              : item
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-mono font-medium transition-all ${
                            hasProjects
                              ? 'border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--secondary)] hover:text-[var(--secondary)] cursor-pointer'
                              : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                              hasProjects ? 'bg-[var(--secondary)]' : 'bg-[var(--accent)]'
                            }`}
                          />
                          <span>{item}</span>
                          {hasProjects && (
                            <span className="ml-0.5 text-[9px] text-[var(--muted)]">
                              {matches.length}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {/* Interactive Project Cross-Reference Hint */}
                  <div className="mt-auto pt-3 mt-4 border-t border-[var(--line)] min-h-[30px] flex items-center text-[11px] font-mono text-[var(--muted)]">
                    {activeInCard.length > 0 && hoveredSkill ? (
                      <span className="text-[var(--secondary)] truncate">
                        Used in: {activeInCard.join(' · ')}
                      </span>
                    ) : (
                      <span>Hover or click highlighted tech to inspect shipped builds</span>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          )
        })}
      </div>

    </section>
  )
}
