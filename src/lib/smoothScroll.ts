import type Lenis from 'lenis'

let activeLenis: Lenis | null = null

export function setActiveLenis(instance: Lenis | null): void {
  activeLenis = instance
}

export function smoothScrollTo(target: HTMLElement | number, offset = -84): void {
  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset: typeof target === 'number' ? 0 : offset,
      duration: 1.05,
    })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
    return
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
