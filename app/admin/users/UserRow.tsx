'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'

type User = {
  id: string; full_name: string; email: string
  subscription_status: string; subscription_plan: string | null; role: string; created_at: string
}

export default function UserRow({ user, last }: { user: User; last: boolean }) {
  const router  = useRouter()
  const [loading, setLoading] = useState(false)

  async function toggleSub() {
    setLoading(true)
    const newStatus = user.subscription_status === 'active' ? 'inactive' : 'active'
    await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, subscription_status: newStatus }),
    })
    setLoading(false)
    router.refresh()
  }

  const statusBg = user.subscription_status === 'active' ? 'rgba(0,217,163,0.1)' : user.subscription_status === 'cancelled' ? 'rgba(255,77,77,0.1)' : 'rgba(255,255,255,0.04)'
  const statusColor = user.subscription_status === 'active' ? 'var(--success)' : user.subscription_status === 'cancelled' ? 'var(--danger)' : 'var(--text-muted)'

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr 130px 100px 100px',
      padding: '0.85rem 1.25rem', gap: '1rem', alignItems: 'center',
      borderBottom: last ? 'none' : '1px solid var(--border)',
    }}>
      <div>
        <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{user.full_name || '—'}</div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{user.role}</div>
      </div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {user.email}
      </div>
      <div>
        <span style={{
          fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.55rem', borderRadius: '6px',
          color: statusColor, background: statusBg,
        }}>{user.subscription_status}</span>
      </div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        {user.subscription_plan || '—'}
      </div>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        <button onClick={toggleSub} disabled={loading} style={{
          background: 'none', border: '1px solid var(--border)', borderRadius: '7px',
          color: 'var(--text-muted)', padding: '0.25rem 0.6rem',
          cursor: 'pointer', fontSize: '0.72rem', opacity: loading ? 0.5 : 1,
          minHeight: 'unset',
        }}>
          {loading ? '…' : user.subscription_status === 'active' ? 'Deactivate' : 'Activate'}
        </button>
        <Link href={`/admin/users/${user.id}`} style={{
          background: 'rgba(124,106,255,0.1)', border: '1px solid rgba(124,106,255,0.3)',
          borderRadius: '7px', color: 'var(--accent-light)',
          padding: '0.25rem 0.5rem', cursor: 'pointer', fontSize: '0.72rem',
          textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.2rem',
          minHeight: 'unset',
        }}>
          <ExternalLink size={11} /> Edit
        </Link>
      </div>
    </div>
  )
}
