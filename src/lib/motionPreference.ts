/**
 * System reduced-motion stays the default. A visitor can explicitly opt in by
 * switching Space FX on, which sets the shared Calm/Low-FX state to `false`.
 * `hydrateTheme` seeds that state from prefers-reduced-motion when no saved
 * preference exists, so this keeps the accessible default and honors the UI.
 */
export function canRunPortfolioMotion(lowFx: boolean): boolean {
  return typeof window !== 'undefined' && !lowFx
}
