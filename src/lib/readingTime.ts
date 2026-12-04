export function estimateReadingMinutes(content?: string, override?: number): number {
  if (typeof override === 'number' && override > 0) return Math.round(override)
  const text = (content || '').trim()
  if (!text) return 1
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 185))
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function extractHeadings(content?: string): Array<{ id: string; text: string }> {
  if (!content) return []
  const cleaned = content.replace(/```[\s\S]*?```/g, '')
  const headings: Array<{ id: string; text: string }> = []
  for (const line of cleaned.split(/\r?\n/)) {
    const m = line.match(/^##\s+(.+)$/)
    if (m) {
      const text = m[1].trim()
      headings.push({ id: slugifyHeading(text), text })
    }
  }
  return headings
}
