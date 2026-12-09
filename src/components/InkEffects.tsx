'use client'

import { ReactNode, ReactElement } from 'react'

/** Non-blocking wrapper so routes paint immediately without an artificial splash delay. */
export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  return <>{children}</>
}
