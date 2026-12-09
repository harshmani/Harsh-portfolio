export const ANIMATION_CONFIG = {
  ease: {
    entrance: 'power3.out',
    hero: 'power4.out',
    subtle: 'power2.out',
    springPop: 'back.out(1.4)',
  },
  duration: {
    fast: 0.45,
    base: 0.72,
    reveal: 0.85,
  },
  stagger: {
    tight: 0.035,
    base: 0.055,
    relaxed: 0.08,
  },
  scrollTrigger: {
    start: 'top 90%',
    once: true,
  },
} as const
