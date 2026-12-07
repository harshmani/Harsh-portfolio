export function scrollToSection(id: string): void {
  const target = document.getElementById(id)
  if (!target) return

  const root = document.documentElement
  const previousBehavior = root.style.scrollBehavior
  root.style.scrollBehavior = 'auto'
  window.scrollTo({
    top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - 84),
    behavior: 'auto',
  })

  const nextUrl = id === 'top'
    ? `${window.location.pathname}${window.location.search}`
    : `${window.location.pathname}${window.location.search}#${id}`
  window.history.replaceState(null, '', nextUrl)
  window.requestAnimationFrame(() => { root.style.scrollBehavior = previousBehavior })
}
