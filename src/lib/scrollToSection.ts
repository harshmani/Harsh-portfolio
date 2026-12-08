import { smoothScrollTo } from './smoothScroll'

export function scrollToSection(id: string): void {
  const target = document.getElementById(id)
  if (!target) return

  smoothScrollTo(target, -84)

  const nextUrl = id === 'top'
    ? `${window.location.pathname}${window.location.search}`
    : `${window.location.pathname}${window.location.search}#${id}`
  window.history.replaceState(null, '', nextUrl)
}
