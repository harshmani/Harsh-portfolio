'use client'

import { ReactElement, ReactNode, useState } from 'react'
import { Check, Copy, Terminal } from 'lucide-react'
import { slugifyHeading } from '@/lib/readingTime'

interface MarkdownArticleProps {
  content: string
}

type Segment =
  | { type: 'markdown'; text: string }
  | { type: 'code'; lang: string; code: string }

function splitSegments(raw: string): Segment[] {
  const segments: Segment[] = []
  const fenceRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = fenceRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'markdown', text: raw.slice(lastIndex, match.index) })
    }
    segments.push({
      type: 'code',
      lang: (match[1] || 'text').toLowerCase(),
      code: match[2].replace(/\n$/, ''),
    })
    lastIndex = fenceRegex.lastIndex
  }

  if (lastIndex < raw.length) {
    segments.push({ type: 'markdown', text: raw.slice(lastIndex) })
  }
  return segments
}

const TOKEN_REGEX =
  /(\/\/[^\n]*|--[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|async|await|return|export|import|from|try|catch|while|for|if|else|new|true|false|null|undefined|public|private|task|using|SELECT|FROM|WHERE|WITH|ORDER|BY|ASC|DESC|TOP|AS|IS|NULL|AND|OR|ffmpeg)\b|\b\d+(?:\.\d+)?\b)/gi

function highlightLine(line: string): ReactNode[] {
  const parts: ReactNode[] = []
  let lastIdx = 0
  let m: RegExpExecArray | null
  TOKEN_REGEX.lastIndex = 0

  while ((m = TOKEN_REGEX.exec(line)) !== null) {
    if (m.index > lastIdx) {
      parts.push(line.slice(lastIdx, m.index))
    }
    const tok = m[0]
    let cls = 'text-[var(--code-text)]'
    if (tok.startsWith('//') || tok.startsWith('--') || tok.startsWith('#')) {
      cls = 'text-[var(--code-muted)] italic'
    } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('`')) {
      cls = 'text-[var(--secondary)]'
    } else if (/^\d/.test(tok)) {
      cls = 'text-[var(--tertiary)] font-medium'
    } else {
      cls = 'text-[var(--accent)] font-semibold'
    }
    parts.push(
      <span key={`${m.index}-${tok}`} className={cls}>
        {tok}
      </span>,
    )
    lastIdx = TOKEN_REGEX.lastIndex
  }

  if (lastIdx < line.length) {
    parts.push(line.slice(lastIdx))
  }
  return parts.length > 0 ? parts : [' ']
}

function CodeBlock({ lang, code }: { lang: string; code: string }): ReactElement {
  const [copied, setCopied] = useState(false)
  const lines = code.split(/\r?\n/)

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div
      className="my-5 overflow-hidden rounded-xl border shadow-sm"
      style={{
        borderColor: 'var(--code-border)',
        background: 'var(--code-bg)',
        color: 'var(--code-text)',
      }}
    >
      <div
        className="flex items-center justify-between border-b px-3.5 py-2 text-xs font-mono"
        style={{
          borderColor: 'var(--code-border)',
          background: 'var(--code-header)',
        }}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)] uppercase">
          <Terminal size={12} />
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--line)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text)] hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          {copied ? <Check size={11} className="text-[var(--accent)]" /> : <Copy size={11} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-3.5 text-xs sm:text-[13px] leading-relaxed font-mono">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="select-none pr-3 text-right text-[var(--code-muted)] w-7 align-top">
                  {idx + 1}
                </td>
                <td className="whitespace-pre text-[var(--code-text)]">{highlightLine(line)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return <strong key={i} className="font-bold text-[var(--text)]">{tok.slice(2, -2)}</strong>
    }
    if (tok.startsWith('*') && tok.endsWith('*')) {
      return <em key={i}>{tok.slice(1, -1)}</em>
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[0.86em] text-[var(--accent)]"
        >
          {tok.slice(1, -1)}
        </code>
      )
    }
    return tok
  })
}

export default function MarkdownArticle({ content }: MarkdownArticleProps): ReactElement {
  const segments = splitSegments(content || '')

  return (
    <div className="space-y-4 text-sm sm:text-base leading-[1.85] text-[var(--text-secondary)]">
      {segments.map((seg, sIdx) => {
        if (seg.type === 'code') {
          return <CodeBlock key={`code-${sIdx}`} lang={seg.lang} code={seg.code} />
        }

        const blocks = seg.text.split(/\n{2,}/)
        return (
          <div key={`md-${sIdx}`} className="space-y-4">
            {blocks.map((block, bIdx) => {
              const trimmed = block.trim()
              if (!trimmed) return null

              if (trimmed === '---' || trimmed === '***') {
                return <hr key={bIdx} className="my-6 border-[var(--line)]" />
              }

              if (trimmed.startsWith('## ')) {
                const text = trimmed.slice(3).trim()
                return (
                  <h2
                    key={bIdx}
                    id={slugifyHeading(text)}
                    className="scroll-mt-24 pt-3 font-display text-xl sm:text-2xl font-bold text-[var(--text)]"
                  >
                    {renderInline(text)}
                  </h2>
                )
              }

              if (trimmed.startsWith('### ')) {
                const text = trimmed.slice(4).trim()
                return (
                  <h3
                    key={bIdx}
                    className="pt-2 font-display text-lg font-bold text-[var(--text)]"
                  >
                    {renderInline(text)}
                  </h3>
                )
              }

              if (trimmed.startsWith('> ')) {
                const quote = trimmed
                  .split(/\r?\n/)
                  .map((l) => l.replace(/^>\s?/, ''))
                  .join(' ')
                return (
                  <blockquote
                    key={bIdx}
                    className="rounded-r-xl border-l-4 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3 text-sm italic text-[var(--text)]"
                  >
                    {renderInline(quote)}
                  </blockquote>
                )
              }

              const lines = trimmed.split(/\r?\n/)
              if (lines.every((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))) {
                return (
                  <ul key={bIdx} className="list-disc pl-5 space-y-1.5">
                    {lines.map((l, li) => (
                      <li key={li}>{renderInline(l.trim().slice(2))}</li>
                    ))}
                  </ul>
                )
              }

              return <p key={bIdx}>{renderInline(trimmed.replace(/\r?\n/g, ' '))}</p>
            })}
          </div>
        )
      })}
    </div>
  )
}
