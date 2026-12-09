'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global error boundary caught:', error)
  }, [error])

  return (
    <html lang="en" data-theme="night">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#05070D',
          color: '#F8FAFC',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '1.5rem',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '28rem', width: '100%' }}>
          <p
            style={{
              fontFamily: 'monospace',
              fontSize: '0.75rem',
              letterSpacing: '0.16em',
              color: '#3B82F6',
              textTransform: 'uppercase',
              marginBottom: '0.75rem',
            }}
          >
            ERR // CRITICAL RECOVERY
          </p>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 0.75rem' }}>
            Application Interrupted
          </h1>
          <p style={{ fontSize: '0.92rem', color: '#94A3B8', lineHeight: 1.6, margin: '0 0 1.5rem' }}>
            The application hit an unexpected fault or is currently updating. Reload to reconnect.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '0.65rem',
                border: '1px solid rgba(59, 130, 246, 0.5)',
                background: '#3B82F6',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Reload View
            </button>
            <a
              href="/"
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '0.65rem',
                border: '1px solid rgba(255,255,255,0.14)',
                background: '#0A1020',
                color: '#F8FAFC',
                fontWeight: 600,
                fontSize: '0.85rem',
                textDecoration: 'none',
              }}
            >
              Return Home
            </a>
          </div>
        </div>
      </body>
    </html>
  )
}
