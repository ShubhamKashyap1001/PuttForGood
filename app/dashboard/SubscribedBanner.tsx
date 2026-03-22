'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle, X } from 'lucide-react'

export default function SubscribedBanner() {
  const searchParams = useSearchParams()
  const router       = useRouter()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (searchParams.get('subscribed') === 'true') {
      setShow(true)
      const t = setTimeout(() => {
        setShow(false)
        // Remove the query param without full refresh
        router.replace('/dashboard', { scroll: false })
      }, 7000)
      return () => clearTimeout(t)
    }
  }, [searchParams])

  if (!show) return null

  return (
    <div style={{
      background: 'rgba(52,211,153,0.08)',
      border: '1px solid rgba(52,211,153,0.3)',
      borderRadius: '12px',
      padding: '1rem 1.25rem',
      marginBottom: '1.75rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '0.75rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <CheckCircle size={20} style={{ color: 'var(--success)', flexShrink: 0 }} />
        <div>
          <p style={{ fontWeight: 600, color: 'var(--success)', marginBottom: '0.15rem', fontSize: '0.95rem' }}>
            Subscription activated! 🎉
          </p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            You're now subscribed. Add your scores to enter the monthly draw.
          </p>
        </div>
      </div>
      <button onClick={() => setShow(false)} style={{
        background: 'none', border: 'none',
        color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem', flexShrink: 0,
      }}>
        <X size={16} />
      </button>
    </div>
  )
}
