'use client'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error('[App Error]', error)
  }, [error])

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg)', padding: '2rem',
      flexDirection: 'column', textAlign: 'center', gap: '1.25rem',
    }}>
      <div style={{ fontSize: '2.5rem' }}>⚠️</div>
      <h1 style={{ fontSize: '1.6rem' }}>Something went wrong</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '420px', lineHeight: 1.7 }}>
        {error.message || 'An unexpected error occurred. Please try again.'}
      </p>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button onClick={reset} style={{
          background: 'var(--accent)', color: '#0a0a0b',
          padding: '0.65rem 1.5rem', borderRadius: '7px',
          border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem',
        }}>
          Try Again
        </button>
        <Link href="/" style={{
          border: '1px solid var(--border)', color: 'var(--text-muted)',
          padding: '0.65rem 1.5rem', borderRadius: '7px',
          textDecoration: 'none', fontSize: '0.9rem',
        }}>
          Go Home
        </Link>
      </div>
    </div>
  )
}
