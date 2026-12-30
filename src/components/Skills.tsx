'use client'

import { useEffect, useMemo, useState, ReactElement } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Code2, Cpu, Database, Layers, Palette, Server, Wrench } from 'lucide-react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { EngineeringNote, ProjectItem, SectionHeadingConfig, SkillsData } from '@/types/content'

const InkSeal3D = dynamic(() => import('./InkSeal3D'), {
  ssr: false,
  loading: () => <div className="ui-skeleton h-14 w-14 shrink-0 rounded-[var(--ui-radius)]" aria-hidden="true" />,
})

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
  selectedSkill?: string | null
  notes?: EngineeringNote[]
}

export default function Skills({
  skills,
  projects = [],
  heading,
  onSelectTech,
  selectedSkill,
  notes = [],
}: SkillsProps): ReactElement {
  const categories = skills?.categories || []
  const h = { ...DEFAULT_SECTION_HEADINGS.skills, ...(heading || {}) }
  const reduce = useSafeReducedMotion()
  const [hoveredSkill, setHoveredSkill] = useState<{ catId: string; item: string } | null>(null)
  const [mapSkill, setMapSkill] = useState<string | null>(null)
  const [orbitMode, setOrbitMode] = useState(false)
  const [orbitPaused, setOrbitPaused] = useState(false)

  useEffect(() => {
    setMapSkill(selectedSkill || null)
  }, [selectedSkill])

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

  const mapSteps = ['React.js', 'Redux Toolkit', 'REST API Design', 'ASP.NET Core C#', 'SQL Server']
  const orbitTechs = useMemo(() => {
    const all = categories.flatMap((c) => c.items || [])
    const unique = Array.from(new Set(all))
    return (unique.length ? unique : mapSteps).slice(0, 8)
  }, [categories])
  const normalizeTech = (value: string) => value.toLowerCase().replace(/core/g, '').replace(/[^a-z0-9]/g, '')
  const mapProjects = mapSkill
    ? projects.filter((project) => {
      if (project.visible === false) return false
      const tech = normalizeTech(mapSkill)
      const details = normalizeTech([
        project.title,
        project.subtitle,
        project.description,
        ...(project.tech || []),
        ...(project.modules || []).flatMap((module) => [module.name, module.detail]),
        ...(project.caseStudy?.architecture || []),
      ].join(' '))
      const matchingStackEntry = (project.tech || []).some((item) => {
        const stackItem = normalizeTech(item)
        return stackItem.includes(tech) || tech.includes(stackItem)
      })
      return matchingStackEntry || details.includes(tech)
    })
    : []
  const relatedNotes = mapSkill ? notes.filter((note) => {
    const tech = normalizeTech(mapSkill)
    return note.visible !== false && note.category !== 'changelog' && tech.length > 1 &&
      [note.title, ...note.tags].some((value) => normalizeTech(value).includes(tech))
  }) : []

  return (
    <section
      id="skills"
      className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div className="walkthrough-stage w-full">
        <div className="mb-5 sm:mb-6">
          <TitleCard className="mb-0" eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />
          <Link href="/skills-playground" className="mt-3 inline-flex items-center gap-2 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--accent)] hover:border-[var(--accent)] transition-colors">
            <Layers size={15} /> Open interactive skills playground ↗
          </Link>
        </div>

        <div data-scroll-bar className="ui-toolbar mb-5 min-w-0 max-w-full overflow-hidden p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-[var(--accent)]">Interactive skill map</p><h3 className="mt-0.5 font-display text-base sm:text-lg font-semibold text-[var(--text)]">From interface to data layer</h3></div>
            <div className="flex items-center gap-2">
              <p className="hidden sm:block text-[11px] text-[var(--muted)]">Select a node to find shipped projects</p>
              <div className="inline-flex rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setOrbitMode(false)}
                  className={`rounded-[var(--ui-radius-sm)] px-2.5 py-1 transition-colors ${!orbitMode ? 'bg-[var(--accent)] text-[var(--on-accent)] font-semibold' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
                >
                  Pipeline
                </button>
                <button
                  type="button"
                  onClick={() => setOrbitMode(true)}
                  className={`rounded-[var(--ui-radius-sm)] px-2.5 py-1 transition-colors ${orbitMode ? 'bg-[var(--accent)] text-[var(--on-accent)] font-semibold' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
                >
                  Ink Orbit
                </button>
              </div>
            </div>
          </div>
          {orbitMode && <div className="skill-seal-row"><InkSeal3D /><span>Arsenal · technology connections</span></div>}
          {!orbitMode ? (
            <div className="flex snap-x snap-mandatory touch-pan-x gap-2 overflow-x-auto overscroll-x-contain pb-2 md:flex-wrap md:overflow-visible md:pb-0">
              {mapSteps.map((step, index) => (
                <div key={step} className="flex shrink-0 snap-start items-center gap-2">
                  <button type="button" onClick={() => setMapSkill((current) => current === step ? null : step)} className={`cosmic-map-node rounded-[var(--ui-radius)] border px-3 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${mapSkill === step ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] scale-[1.02]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'}`} aria-pressed={mapSkill === step}>{step}</button>
                  {index < mapSteps.length - 1 && <span className="text-[var(--accent)]" aria-hidden="true">→</span>}
                </div>
              ))}
            </div>
          ) : (
            <div
              className="relative mx-auto my-2 flex h-60 sm:h-72 w-full max-w-lg items-center justify-center overflow-hidden rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--bg-elevated)]/75"
              onMouseEnter={() => setOrbitPaused(true)}
              onMouseLeave={() => setOrbitPaused(false)}
            >
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[var(--line)] opacity-60" />
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[var(--line)] opacity-60" />
              <div className="pointer-events-none absolute h-48 w-48 sm:h-56 sm:w-56 rounded-full border border-dashed border-[var(--line-glow)] opacity-65" />
              <div className="pointer-events-none absolute h-32 w-32 sm:h-36 sm:w-36 rounded-full border border-[var(--line)]" />
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {orbitTechs.map((tech, i) => {
                  const angle = (i / orbitTechs.length) * Math.PI * 2
                  return <line key={tech} x1="50" y1="50" x2={50 + Math.cos(angle) * 40} y2={50 + Math.sin(angle) * 38}
                    stroke="var(--accent)" strokeWidth="0.35" strokeDasharray="1 1" opacity="0.5" />
                })}
              </svg>
              <div className="z-10 flex h-14 w-14 items-center justify-center rounded-[var(--ui-radius)] border border-[var(--accent)] bg-[var(--accent-soft)] font-mono text-[10px] font-bold text-[var(--accent)] shadow-sm">
                STACK
              </div>
              <motion.div
                className="absolute inset-0"
                animate={reduce || orbitPaused ? undefined : { rotate: 360 }}
                transition={{ duration: 36, ease: 'linear', repeat: Infinity }}
              >
                <svg className="pointer-events-none absolute inset-0 h-full w-full text-[var(--accent)]" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {orbitTechs.map((tech, i) => {
                    const angle = (i / orbitTechs.length) * Math.PI * 2
                    return <line key={tech} x1="50" y1="50" x2={50 + Math.cos(angle) * 40} y2={50 + Math.sin(angle) * 38}
                      stroke="currentColor" strokeWidth={mapSkill === tech ? '0.8' : '0.35'} opacity={mapSkill === tech ? 0.8 : 0.3} />
                  })}
                </svg>
                {orbitTechs.map((tech, i) => {
                  const angle = (i / orbitTechs.length) * Math.PI * 2
                  const rx = 40
                  const ry = 38
                  const left = `${50 + Math.cos(angle) * rx}%`
                  const top = `${50 + Math.sin(angle) * ry}%`
                  const isSelected = mapSkill === tech
                  return (
                    <motion.button
                      key={tech}
                      type="button"
                      onClick={() => setMapSkill((current) => (current === tech ? null : tech))}
                      animate={reduce || orbitPaused ? undefined : { rotate: -360 }}
                      transition={{ duration: 36, ease: 'linear', repeat: Infinity }}
                      style={{ left, top, transform: 'translate(-50%, -50%)' }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-[var(--ui-radius)] border px-2.5 py-1 text-[10px] font-mono font-semibold whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] shadow-sm'
                          : 'border-[var(--manga-panel-line)] bg-[var(--surface-glass)] text-[var(--text)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {tech}
                    </motion.button>
                  )
                })}
              </motion.div>
            </div>
          )}
        <AnimatePresence>
          {mapSkill && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3" aria-live="polite"><span className="w-full text-xs text-[var(--muted)]">{mapProjects.length ? `Case studies using ${mapSkill}:` : `No matching project detail is tagged for ${mapSkill} yet.`}</span>{mapProjects.map((project) => <div key={project.id} className="flex flex-wrap items-center gap-2 rounded-[var(--ui-radius)] border border-[var(--line-glow)] bg-[var(--surface)] px-3 py-2"><Link href={`/projects/${encodeURIComponent(project.id)}`} className="text-[11px] font-semibold text-[var(--secondary)] hover:text-[var(--accent)]">{project.title} ↗</Link>{onSelectTech && <button type="button" onClick={() => onSelectTech(mapSkill)} className="border-l border-[var(--line)] pl-2 text-[10px] text-[var(--muted)] hover:text-[var(--text)]">Filter projects</button>}</div>)}</div>
              {relatedNotes.length > 0 && <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--line)] pt-3">
                <span className="w-full text-xs text-[var(--muted)]">Related notes</span>
                {relatedNotes.map((note) => <Link key={note.id} href={`/notes/${encodeURIComponent(note.id)}`} className="text-xs font-semibold text-[var(--secondary)] underline">{note.title} ↗</Link>)}
              </div>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        {categories.map((cat, idx) => {
          const Icon = getCategoryIcon(cat.name)
          const activeInCard =
            hoveredSkill && hoveredSkill.catId === (cat.id || String(idx))
              ? findMatchingProjects(hoveredSkill.item)
              : []

          return (
            <Reveal key={cat.id || idx} delay={idx * 0.06}>
              <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-5 md:p-6">
                <div className="flex flex-col h-full min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-4 min-w-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--ui-radius)] bg-[var(--accent-soft)] border border-[var(--line-glow)] text-[var(--accent)]">
                        <Icon size={16} />
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-semibold tracking-normal text-[var(--text)] truncate">
                        {cat.name}
                      </h3>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-[var(--muted)] shrink-0">
                      {cat.items?.length || 0} TECHS
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:gap-2 min-w-0">
                    {cat.items?.map((item, itemIdx) => {
                      const matches = findMatchingProjects(item)
                      const hasProjects = matches.length > 0
                      return (
                        <motion.button
                          key={item}
                          type="button"
                          initial={reduce ? false : { opacity: 0, y: 6 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.28, delay: Math.min(itemIdx * 0.025, 0.24) }}
                          whileHover={reduce ? undefined : { y: -2 }}
                          whileTap={reduce ? undefined : { scale: 0.97 }}
                          onMouseEnter={() =>
                            setHoveredSkill({ catId: cat.id || String(idx), item })
                          }
                          onMouseLeave={() => setHoveredSkill(null)}
                          onFocus={() =>
                            setHoveredSkill({ catId: cat.id || String(idx), item })
                          }
                          onClick={() => {
                            if (hasProjects) {
                              setMapSkill(item)
                              onSelectTech?.(item)
                            }
                          }}
                          title={
                            hasProjects
                              ? `Used in ${matches.length} project(s) — click to filter`
                              : item
                          }
                          className={`inline-flex items-center gap-1.5 rounded-[var(--ui-radius)] border px-2.5 py-1 text-xs font-mono font-medium transition-colors duration-200 ${
                            mapSkill === item
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer'
                              : hasProjects
                                ? 'border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer'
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
                        </motion.button>
                      )
                    })}
                  </div>

                  {/* Interactive Project Cross-Reference Hint */}
                  <div className="mt-auto pt-3 mt-4 border-t border-[var(--line)] min-h-[30px] flex items-center min-w-0 text-[11px] font-mono text-[var(--muted)]">
                    {activeInCard.length > 0 && hoveredSkill ? (
                      <span className="text-[var(--secondary)] truncate">
                        Used in: {activeInCard.join(' · ')}
                      </span>
                    ) : (
                      <span className="leading-snug">Hover or click highlighted tech to inspect shipped builds</span>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          )
        })}
      </div>

      {(skills?.currentlyLearning || []).length > 0 && (
        <Reveal delay={0.12}>
          <div className="ui-panel mt-5 border border-[var(--line-glow)] bg-[var(--surface-glass)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[.16em] text-[var(--accent)]"><BookOpen size={12} /> Currently learning</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">Technologies and topics I’m exploring now.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills?.currentlyLearning?.map((technology) => (
                  <span key={technology} className="ui-badge px-3 py-1.5 text-xs text-[var(--text)]">{technology}</span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      )}
      </div>
    </section>
  )
}
