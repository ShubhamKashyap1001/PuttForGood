import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg)', padding: '2rem',
      flexDirection: 'column', textAlign: 'center', gap: '1.5rem',
    }}>
      <div style={{
        fontSize: '6rem', fontFamily: 'Instrument Serif, serif',
        color: 'var(--accent)', lineHeight: 1,
      }}>404</div>
      <h1 style={{ fontSize: '1.8rem' }}>Page not found</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '400px' }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link href="/" style={{
        background: 'var(--accent)', color: '#0a0a0b',
        padding: '0.75rem 2rem', borderRadius: '8px',
        textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem',
      }}>
        Back to Home
      </Link>
    </div>
  )
}
