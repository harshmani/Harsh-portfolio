'use client'

import { FormEvent, ReactElement, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { PublicContent } from '@/types/content'
import { getProfileEmails, getProfilePhoneNumbers } from '@/lib/profileContacts'
import { useOverlayScrollLock } from '@/hooks/useOverlayScrollLock'

interface DeveloperTerminalProps { open: boolean; onClose: () => void; content: PublicContent }
type Line = { kind: 'command' | 'output'; text: string; href?: string }

export default function DeveloperTerminal({ open, onClose, content }: DeveloperTerminalProps): ReactElement | null {
  useOverlayScrollLock(open)
  const [value, setValue] = useState('')
  const [lines, setLines] = useState<Line[]>([{ kind: 'output', text: 'Portfolio shell ready. Type help to see available commands.' }])
  const inputRef = useRef<HTMLInputElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const profile = content.profile

  useEffect(() => { if (open) inputRef.current?.focus() }, [open])
  useEffect(() => { outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight }) }, [lines])
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const runCommand = (event: FormEvent) => {
    event.preventDefault()
    const input = value.trim()
    const [command, ...args] = input.toLowerCase().split(/\s+/)
    if (!command) return
    const skills = content.skills.categories.flatMap((category) => category.items)
    const projects = content.projects.filter((project) => project.visible !== false)
    const output: Record<string, string> = {
      help: 'Available: help, about, skills, stack, architecture, projects, open <project>, experience, contact, clear',
      about: `${profile?.name || 'Portfolio'} — ${profile?.title || 'Software Engineer'}\n${profile?.tagline || ''}`,
      skills: skills.join(' · ') || 'No skills are listed yet.',
      stack: content.skills.categories.map((category) => `${category.name}: ${category.items.join(' · ')}`).join('\n') || 'No stack entries are listed yet.',
      architecture: projects.map((project) => {
        const modules = (project.modules || []).map((module) => typeof module === 'string' ? module : module.name)
        return `• ${project.title}\n  ${modules.length ? modules.join(' → ') : 'Project modules not listed'}\n  STACK: ${(project.tech || []).join(' · ') || 'not listed'}`
      }).join('\n') || 'No project architecture is listed yet.',
      projects: projects.map((project) => `• ${project.title} — ${project.subtitle}`).join('\n') || 'No projects are listed yet.',
      experience: content.experience.map((item) => `• ${item.role} · ${item.company} (${item.start} — ${item.end})\n  ${item.bullets[0] || ''}`).join('\n') || 'No experience entries are listed yet.',
      contact: `${[...getProfileEmails(profile), ...getProfilePhoneNumbers(profile), profile?.location || ''].filter(Boolean).join(' · ')}`,
    }
    if (command === 'clear') setLines([])
    else if (command === 'open') {
      const query = args.join(' ')
      const match = query
        ? projects.find((project) => project.title.toLowerCase().includes(query) || project.id.toLowerCase().includes(query))
        : undefined
      const openResult = match
        ? { kind: 'output' as const, text: `Open case study: ${match.title}`, href: `/projects/${encodeURIComponent(match.id)}` }
        : { kind: 'output' as const, text: query ? `No project matched "${query}". Type projects to see available names.` : 'Usage: open <project name>' }
      setLines((current) => [...current, { kind: 'command', text: input }, openResult])
    } else {
      setLines((current) => [...current, { kind: 'command', text: input }, { kind: 'output', text: output[command] || `Command not found: ${command}. Type help to see commands.` }])
    }
    setValue('')
  }

  return (
    <div className="cosmic-terminal-backdrop fixed inset-0 z-[90] grid place-items-center p-3 sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="terminal-title" className="cosmic-modal max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-hidden font-mono text-sm text-[var(--text)]">
        <header className="flex min-w-0 items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface)] px-3 py-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2"><span className="h-2 w-2 shrink-0 rounded-[var(--ui-radius-sm)] bg-[var(--accent)] sm:h-2.5 sm:w-2.5"/><span className="h-2 w-2 shrink-0 rounded-[var(--ui-radius-sm)] bg-[var(--secondary)] sm:h-2.5 sm:w-2.5"/><span className="h-2 w-2 shrink-0 rounded-[var(--ui-radius-sm)] border border-[var(--line-glow)] sm:h-2.5 sm:w-2.5"/><h2 id="terminal-title" className="ml-1 min-w-0 truncate text-[10px] uppercase tracking-[.1em] text-[var(--muted)] sm:ml-2 sm:text-xs sm:tracking-[.18em]">Harsh.dev // Developer Terminal</h2></div>
          <button type="button" onClick={onClose} aria-label="Close terminal" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--bg-elevated)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"><X size={16}/></button>
        </header>
        <div ref={outputRef} className="h-[min(48dvh,360px)] overflow-y-auto overscroll-contain p-3 sm:h-[min(55vh,420px)] sm:p-6" aria-live="polite">
          {lines.map((line, index) => line.href ? (
            <Link key={`${index}-${line.kind}`} href={line.href} onClick={onClose} className="manga-terminal-link mb-2 block font-mono leading-relaxed">
              {`↳ ${line.text}`}
            </Link>
          ) : (
            <pre key={`${index}-${line.kind}`} className={`mb-2 whitespace-pre-wrap break-words font-mono leading-relaxed ${line.kind === 'command' ? 'text-[var(--secondary)]' : 'text-[var(--text-secondary)]'}`}>{line.kind === 'command' ? `visitor@harsh.dev:~$ ${line.text}` : line.text}</pre>
          ))}
        </div>
        <form onSubmit={runCommand} className="flex items-center gap-2 border-t border-[var(--line)] px-3 py-3 sm:px-6">
          <label htmlFor="terminal-command" className="shrink-0 text-[var(--accent)]"><span className="sm:hidden">$</span><span className="hidden sm:inline">visitor@harsh.dev:~$</span></label>
          <input ref={inputRef} id="terminal-command" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" spellCheck={false} className="min-h-9 min-w-0 flex-1 border-0 bg-transparent p-1 font-mono text-[var(--text)] outline-none focus:ring-0" aria-label="Terminal command" />
          <button type="submit" className="min-h-9 shrink-0 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--accent)] hover:border-[var(--accent)]">Run</button>
        </form>
        <div className="flex flex-wrap items-center gap-1.5 px-3 pb-3 sm:px-6">
          <span className="mr-1 text-[10px] text-[var(--muted)]">QUICK COMMANDS</span>
          {['stack', 'architecture', 'projects'].map((shortcut) => (
            <button key={shortcut} type="button" onClick={() => { setValue(shortcut); inputRef.current?.focus() }} className="manga-terminal-shortcut">
              {shortcut}
            </button>
          ))}
          <span className="ml-auto text-[10px] text-[var(--muted)]">Use <code>open &lt;project&gt;</code> to inspect a case study.</span>
        </div>
      </section>
    </div>
  )
}
