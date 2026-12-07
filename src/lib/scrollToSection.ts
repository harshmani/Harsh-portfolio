export function scrollToSection(id: string): void {
  const target = document.getElementById(id)
  if (!target) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - 84),
    behavior: reducedMotion ? 'auto' : 'smooth',
  })

  const nextUrl = id === 'top'
    ? `${window.location.pathname}${window.location.search}`
    : `${window.location.pathname}${window.location.search}#${id}`
  window.history.replaceState(null, '', nextUrl)
}
