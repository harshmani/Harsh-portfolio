type ThemeMode = 'daybreak' | 'night'

function rgb(hex: string): [number, number, number] | null {
  const normalized = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return null
  return [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16)) as [number, number, number]
}

function luminance(hex: string): number {
  const channels = rgb(hex)
  if (!channels) return 0
  const [r, g, b] = channels.map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastRatio(a: string, b: string): number {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

function mixHex(color: string, target: string, amount: number): string {
  const sourceRgb = rgb(color)
  const targetRgb = rgb(target)
  if (!sourceRgb || !targetRgb) return target
  return `#${sourceRgb.map((channel, index) => Math.round(channel + (targetRgb[index] - channel) * amount).toString(16).padStart(2, '0')).join('')}`
}

/** Preserve a chosen hue while nudging it only as far as needed for readable text. */
export function ensureTextContrast(color: string | undefined, backgrounds: string[], fallback: string, minimum = 4.5): string {
  if (!color || !rgb(color)) return fallback
  if (backgrounds.every((background) => contrastRatio(color, background) >= minimum)) return color

  for (let step = 1; step <= 100; step += 1) {
    const candidate = mixHex(color, fallback, step / 100)
    if (backgrounds.every((background) => contrastRatio(candidate, background) >= minimum)) return candidate
  }
  return fallback
}

/** Ensure both the accent label and its foreground label remain readable. */
export function ensureAccentContrast(
  color: string | undefined,
  mode: ThemeMode,
  backgrounds: string[],
  foreground: string,
): string {
  if (!color || !rgb(color)) return mode === 'daybreak' ? '#B33A2F' : '#E87568'
  const fallback = mode === 'daybreak' ? '#0B0B0A' : '#F1EBDD'
  const isReadable = (candidate: string) =>
    backgrounds.every((background) => contrastRatio(candidate, background) >= 4.5) &&
    contrastRatio(candidate, foreground) >= 4.5
  if (isReadable(color)) return color

  for (let step = 1; step <= 100; step += 1) {
    const candidate = mixHex(color, fallback, step / 100)
    if (isReadable(candidate)) return candidate
  }
  return mode === 'daybreak' ? '#9E2F26' : '#F1EBDD'
}

export function themeBackgrounds(mode: ThemeMode, config?: {
  paperColor?: string
  agedPaperColor?: string
  paperWhiteColor?: string
  nightWaterColor?: string
}): string[] {
  return mode === 'daybreak'
    ? [config?.paperColor || '#F1EBDD', config?.agedPaperColor || '#E7DECD', config?.paperWhiteColor || '#F8F5EC']
    : [config?.nightWaterColor || '#0B0B0A', '#242320', '#292826']
}

