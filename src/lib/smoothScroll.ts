import type Lenis from 'lenis'

let activeLenis: Lenis | null = null

export function setActiveLenis(instance: Lenis | null): void {
  activeLenis = instance
}

export function smoothScrollTo(target: HTMLElement | number, offset = -84): void {
  const isTouch =
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

  if (activeLenis && !isTouch) {
    activeLenis.scrollTo(target, {
      offset: typeof target === 'number' ? 0 : offset,
      duration: 0.95,
      force: true,
    })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
    if (document.body.scrollTop > 0) {
      document.body.scrollTo({ top: target, behavior: 'smooth' })
    }
    return
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
