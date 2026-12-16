'use client'

import { FormEvent, ReactElement, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { PublicContent } from '@/types/content'
import { getProfileEmails, getProfilePhoneNumbers } from '@/lib/profileContacts'

interface DeveloperTerminalProps { open: boolean; onClose: () => void; content: PublicContent }
type Line = { kind: 'command' | 'output'; text: string }

export default function DeveloperTerminal({ open, onClose, content }: DeveloperTerminalProps): ReactElement | null {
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
    const command = value.trim().toLowerCase()
    if (!command) return
    const skills = content.skills.categories.flatMap((category) => category.items)
    const projects = content.projects.filter((project) => project.visible !== false)
    const output: Record<string, string> = {
      help: 'Available: help, about, skills, projects, experience, contact, clear',
      about: `${profile?.name || 'Portfolio'} — ${profile?.title || 'Software Engineer'}\n${profile?.tagline || ''}`,
      skills: skills.join(' · ') || 'No skills are listed yet.',
      projects: projects.map((project) => `• ${project.title} — ${project.subtitle}`).join('\n') || 'No projects are listed yet.',
      experience: content.experience.map((item) => `• ${item.role} · ${item.company} (${item.start} — ${item.end})\n  ${item.bullets[0] || ''}`).join('\n') || 'No experience entries are listed yet.',
      contact: `${[...getProfileEmails(profile), ...getProfilePhoneNumbers(profile), profile?.location || ''].filter(Boolean).join(' · ')}`,
    }
    if (command === 'clear') setLines([])
    else setLines((current) => [...current, { kind: 'command', text: command }, { kind: 'output', text: output[command] || `Command not found: ${command}. Type help to see commands.` }])
    setValue('')
  }

  return (
    <div className="cosmic-terminal-backdrop fixed inset-0 z-[90] grid place-items-center p-3 sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="terminal-title" className="cosmic-modal max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-hidden rounded-2xl font-mono text-sm text-[var(--text)]">
        <header className="flex min-w-0 items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface)] px-3 py-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2"><span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)] sm:h-2.5 sm:w-2.5"/><span className="h-2 w-2 shrink-0 rounded-full bg-[var(--secondary)] sm:h-2.5 sm:w-2.5"/><span className="h-2 w-2 shrink-0 rounded-full border border-[var(--line-glow)] sm:h-2.5 sm:w-2.5"/><h2 id="terminal-title" className="ml-1 min-w-0 truncate text-[10px] uppercase tracking-[.1em] text-[var(--muted)] sm:ml-2 sm:text-xs sm:tracking-[.18em]">Harsh.dev // Developer Terminal</h2></div>
          <button type="button" onClick={onClose} aria-label="Close terminal" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--text)]"><X size={17}/></button>
        </header>
        <div ref={outputRef} className="h-[min(48dvh,360px)] overflow-y-auto overscroll-contain p-3 sm:h-[min(55vh,420px)] sm:p-6" aria-live="polite">
          {lines.map((line, index) => <pre key={`${index}-${line.kind}`} className={`mb-2 whitespace-pre-wrap break-words font-mono leading-relaxed ${line.kind === 'command' ? 'text-[var(--secondary)]' : 'text-[var(--text-secondary)]'}`}>{line.kind === 'command' ? `visitor@harsh.dev:~$ ${line.text}` : line.text}</pre>)}
        </div>
        <form onSubmit={runCommand} className="flex items-center gap-2 border-t border-[var(--line)] px-3 py-3 sm:px-6">
          <label htmlFor="terminal-command" className="shrink-0 text-[var(--accent)]"><span className="sm:hidden">$</span><span className="hidden sm:inline">visitor@harsh.dev:~$</span></label>
          <input ref={inputRef} id="terminal-command" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" spellCheck={false} className="min-h-9 min-w-0 flex-1 border-0 bg-transparent p-1 font-mono text-[var(--text)] outline-none focus:ring-0" aria-label="Terminal command" />
          <button type="submit" className="min-h-9 shrink-0 rounded-md border border-[var(--line)] px-3 py-1 text-xs text-[var(--secondary)] hover:border-[var(--accent)]">Run</button>
        </form>
        <div className="px-3 pb-3 text-[10px] leading-relaxed text-[var(--muted)] sm:px-6">Try: help · about · skills · projects · experience · contact</div>
      </section>
    </div>
  )
}
