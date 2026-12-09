import { smoothScrollTo } from './smoothScroll'

export function scrollToSection(id: string): void {
  // The mobile section sheet calls the hero "top", while the hero's DOM id is
  // "hero". Resolve that friendly label instead of letting it fall through.
  const target = id === 'top'
    ? document.getElementById('hero') || document.querySelector<HTMLElement>('main')
    : document.getElementById(id)

  if (!target) {
    if (id === 'top') smoothScrollTo(0)
    return
  }

  smoothScrollTo(target, -84)

  const nextUrl = id === 'top'
    ? `${window.location.pathname}${window.location.search}`
    : `${window.location.pathname}${window.location.search}#${id}`
  window.history.replaceState(null, '', nextUrl)
}
