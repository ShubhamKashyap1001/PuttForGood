'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Trash2 } from 'lucide-react'

type Score = { id: string; score: number; played_date: string }

export default function ScoreHistory({ scores, userId }: { scores: Score[]; userId: string }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)

  async function deleteScore(id: string) {
    setDeleting(id)
    await fetch(`/api/scores?id=${id}`, { method: 'DELETE' })
    setDeleting(null)
    router.refresh()
  }

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: '12px', padding: '1.5rem',
    }}>
      <h2 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>Your Scores</h2>
      {!scores.length ? (
        <div style={{
          padding: '2rem', textAlign: 'center', background: 'var(--surface-2)',
          borderRadius: '8px', border: '1px dashed var(--border)',
        }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>No scores yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Add your first round above to enter the monthly draw.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {scores.map((s, i) => (
            <div key={s.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'var(--surface-2)', borderRadius: '8px', padding: '0.85rem 1.1rem',
              border: '1px solid var(--border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', width: '18px' }}>#{i + 1}</span>
                <span style={{ fontSize: '1.8rem', fontFamily: 'Instrument Serif,serif', color: 'var(--accent)', lineHeight: 1 }}>
                  {s.score}
                </span>
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text)' }}>
                    {new Date(s.played_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Stableford</div>
                </div>
              </div>
              <button onClick={() => deleteScore(s.id)} disabled={deleting === s.id} style={{
                background: 'none', border: 'none', color: deleting === s.id ? 'var(--border)' : 'var(--text-muted)',
                cursor: 'pointer', padding: '0.35rem', borderRadius: '4px', display: 'flex', alignItems: 'center',
              }}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
