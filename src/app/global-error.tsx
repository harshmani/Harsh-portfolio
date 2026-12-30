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
          background: '#0B0B0A',
          color: '#F1EBDD',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '1.5rem',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            maxWidth: '30rem',
            width: '100%',
            padding: '2rem',
            border: '2px solid rgba(241, 235, 221, 0.55)',
            borderRadius: '2px',
            background: '#171614',
            boxShadow: '6px 6px 0 rgba(0, 0, 0, 0.55)',
          }}
        >
          <p
            style={{
              fontFamily: 'monospace',
              fontSize: '0.72rem',
              letterSpacing: '0.16em',
              color: '#E87568',
              textTransform: 'uppercase',
              marginBottom: '0.75rem',
            }}
          >
            ERR // CRITICAL RECOVERY
          </p>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 0.75rem', fontFamily: 'Georgia, serif' }}>
            Application Interrupted
          </h1>
          <p style={{ fontSize: '0.92rem', color: '#B9B2A4', lineHeight: 1.6, margin: '0 0 1.5rem' }}>
            The application hit an unexpected fault or is currently updating. Reload to reconnect.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '2px',
                border: '1px solid #E87568',
                background: '#E87568',
                color: '#0B0B0A',
                fontWeight: 700,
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
                borderRadius: '2px',
                border: '1px solid rgba(241, 235, 221, 0.35)',
                background: '#242320',
                color: '#F1EBDD',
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
