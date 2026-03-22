'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Winner = {
  id: string
  match_type: string
  prize_amount: number
  payment_status: string
  proof_url: string | null
  profiles: { full_name: string; email: string } | null
  draws: { month: number; year: number } | null
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function WinnersClient({ winners }: { winners: Winner[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function updateStatus(resultId: string, status: string) {
    setLoading(`${resultId}-${status}`)
    await fetch('/api/admin/winners', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resultId, payment_status: status }),
    })
    setLoading(null)
    router.refresh()
  }

  const badge = (s: string) => ({
    pending:  { bg: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' },
    approved: { bg: 'rgba(200,245,90,0.1)',   color: 'var(--accent)'     },
    rejected: { bg: 'rgba(255,77,77,0.1)',    color: 'var(--danger)'     },
    paid:     { bg: 'rgba(52,211,153,0.1)',   color: 'var(--success)'    },
  }[s] || { bg: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' })

  if (!winners.length) {
    return (
      <div style={{
        padding: '3rem', textAlign: 'center', background: 'var(--surface)',
        border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text-muted)',
      }}>No winners yet</div>
    )
  }

  return (
    <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', overflow: 'hidden', minWidth: '760px',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['User','Draw','Match','Prize','Status','Proof','Actions'].map(h => (
                <th key={h} style={{
                  padding: '0.9rem 1rem', textAlign: 'left', fontSize: '0.72rem',
                  color: 'var(--text-muted)', textTransform: 'uppercase',
                  letterSpacing: '0.06em', whiteSpace: 'nowrap',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {winners.map(w => {
              const b = badge(w.payment_status)
              return (
                <tr key={w.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.9rem 1rem' }}>
                    <div style={{ fontSize: '0.88rem' }}>{w.profiles?.full_name || '—'}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{w.profiles?.email}</div>
                  </td>
                  <td style={{ padding: '0.9rem 1rem', fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {MONTHS[(w.draws?.month ?? 1) - 1]} {w.draws?.year}
                  </td>
                  <td style={{ padding: '0.9rem 1rem' }}>
                    <span style={{
                      background: 'rgba(245,166,35,0.15)', color: 'var(--accent-2)',
                      padding: '0.2rem 0.6rem', borderRadius: '4px',
                      fontSize: '0.78rem', whiteSpace: 'nowrap', fontWeight: 600,
                    }}>{w.match_type}</span>
                  </td>
                  <td style={{ padding: '0.9rem 1rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                    £{(w.prize_amount || 0).toFixed(2)}
                  </td>
                  <td style={{ padding: '0.9rem 1rem' }}>
                    <span style={{
                      padding: '0.2rem 0.65rem', borderRadius: '20px', fontSize: '0.75rem',
                      whiteSpace: 'nowrap', background: b.bg, color: b.color,
                    }}>{w.payment_status}</span>
                  </td>
                  <td style={{ padding: '0.9rem 1rem' }}>
                    {w.proof_url ? (
                      <a href={w.proof_url} target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: '0.8rem', color: 'var(--accent)', textDecoration: 'none' }}>
                        View →
                      </a>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>None</span>
                    )}
                  </td>
                  <td style={{ padding: '0.9rem 1rem' }}>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'nowrap' }}>
                      {w.payment_status === 'pending' && (<>
                        <button onClick={() => updateStatus(w.id, 'approved')} disabled={!!loading}
                          style={{ background: 'none', border: '1px solid var(--accent)', color: 'var(--accent)',
                            padding: '0.25rem 0.6rem', borderRadius: '4px', cursor: 'pointer',
                            fontSize: '0.75rem', opacity: loading ? 0.5 : 1, whiteSpace: 'nowrap' }}>
                          {loading === `${w.id}-approved` ? '...' : 'Approve'}
                        </button>
                        <button onClick={() => updateStatus(w.id, 'rejected')} disabled={!!loading}
                          style={{ background: 'none', border: '1px solid var(--danger)', color: 'var(--danger)',
                            padding: '0.25rem 0.6rem', borderRadius: '4px', cursor: 'pointer',
                            fontSize: '0.75rem', opacity: loading ? 0.5 : 1, whiteSpace: 'nowrap' }}>
                          Reject
                        </button>
                      </>)}
                      {w.payment_status === 'approved' && (
                        <button onClick={() => updateStatus(w.id, 'paid')} disabled={!!loading}
                          style={{ background: 'none', border: '1px solid var(--success)', color: 'var(--success)',
                            padding: '0.25rem 0.6rem', borderRadius: '4px', cursor: 'pointer',
                            fontSize: '0.75rem', opacity: loading ? 0.5 : 1, whiteSpace: 'nowrap' }}>
                          {loading === `${w.id}-paid` ? '...' : 'Mark Paid'}
                        </button>
                      )}
                      {['rejected','paid'].includes(w.payment_status) && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>—</span>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
