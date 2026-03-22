'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus } from 'lucide-react'

type Draw = { id: string; month: number; year: number; status: string; draw_numbers: number[]; prize_pool_total: number }

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function DrawManagement({ draws }: { draws: Draw[] }) {
  const router = useRouter()
  const [selectedId, setSelectedId] = useState(draws[0]?.id || '')
  const [drawType, setDrawType]     = useState<'random'|'algorithmic'>('random')
  const [loading, setLoading]       = useState<string | null>(null)
  const [result, setResult]         = useState<any>(null)
  const [error, setError]           = useState('')
  const [creatingMonth, setCreatingMonth] = useState(false)

  const selected = draws.find(d => d.id === selectedId)

  async function runDraw(simulate: boolean) {
    if (!selectedId) return
    setLoading(simulate ? 'sim' : 'run'); setError(''); setResult(null)

    const res  = await fetch('/api/draws/run', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drawId: selectedId, drawType, simulate }),
    })
    const data = await res.json()
    if (!res.ok) setError(data.error || 'Something went wrong.')
    else { setResult({ ...data, simulated: simulate }); if (!simulate) router.refresh() }
    setLoading(null)
  }

  async function publishDraw() {
    setLoading('publish'); setError('')
    const res  = await fetch('/api/draws/publish', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drawId: selectedId }),
    })
    const data = await res.json()
    if (!res.ok) setError(data.error || 'Publish failed.')
    else router.refresh()
    setLoading(null)
  }

  async function createThisMonth() {
    setCreatingMonth(true); setError('')
    const now = new Date()
    const res  = await fetch('/api/draws/create-month', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month: now.getMonth() + 1, year: now.getFullYear() }),
    })
    const data = await res.json()
    if (!res.ok) setError(data.error || 'Failed to create draw.')
    else { router.refresh() }
    setCreatingMonth(false)
  }

  const btnBase: React.CSSProperties = {
    padding: '0.65rem 1.2rem', borderRadius: '8px',
    cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600, border: 'none',
    display: 'flex', alignItems: 'center', gap: '0.4rem',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* Create month draw */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '1.25rem 1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem',
      }}>
        <div>
          <p style={{ fontSize: '0.88rem', fontWeight: 500, marginBottom: '0.25rem' }}>Monthly draw setup</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Create a draw entry for this month before running it.</p>
        </div>
        <button onClick={createThisMonth} disabled={creatingMonth} style={{
          ...btnBase, background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)',
        }}>
          <Plus size={14} /> {creatingMonth ? 'Creating…' : 'Create This Month'}
        </button>
      </div>

      {/* Configure + run */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '1.25rem' }}>Configure Draw</h2>

        {!draws.length ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No draws yet. Create one above.</p>
        ) : (
          <>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Month</label>
                <select value={selectedId} onChange={e => { setSelectedId(e.target.value); setResult(null) }} style={{
                  padding: '0.65rem 1rem', background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: '8px', color: 'var(--text)', fontSize: '0.9rem', cursor: 'pointer', outline: 'none', minWidth: '200px',
                }}>
                  {draws.map(d => (
                    <option key={d.id} value={d.id}>
                      {MONTHS[d.month - 1]} {d.year} — {d.status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Draw Type</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {(['random','algorithmic'] as const).map(t => (
                    <button key={t} onClick={() => setDrawType(t)} style={{
                      padding: '0.55rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem',
                      border: `1px solid ${drawType === t ? 'var(--accent)' : 'var(--border)'}`,
                      background: drawType === t ? 'rgba(200,245,90,0.1)' : 'var(--surface-2)',
                      color: drawType === t ? 'var(--accent)' : 'var(--text-muted)',
                      fontWeight: drawType === t ? 600 : 400, transition: 'all 0.15s',
                    }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button onClick={() => runDraw(true)} disabled={!!loading} style={{
                ...btnBase, background: 'var(--surface-2)', border: '1px solid var(--border)',
                color: 'var(--text)', opacity: loading ? 0.6 : 1,
              }}>
                {loading === 'sim' ? 'Simulating…' : '◎ Simulate'}
              </button>
              <button onClick={() => runDraw(false)} disabled={!!loading || selected?.status === 'published'} style={{
                ...btnBase, background: 'rgba(245,166,35,0.12)', border: '1px solid rgba(245,166,35,0.35)',
                color: 'var(--accent-2)', opacity: (loading || selected?.status === 'published') ? 0.5 : 1,
              }}>
                {loading === 'run' ? 'Running…' : '▶ Run Draw'}
              </button>
              <button onClick={publishDraw} disabled={!!loading || selected?.status !== 'simulated'} style={{
                ...btnBase,
                background: selected?.status === 'simulated' ? 'var(--accent)' : 'var(--surface-2)',
                color:      selected?.status === 'simulated' ? '#0a0a0b' : 'var(--text-muted)',
                cursor:     selected?.status === 'simulated' ? 'pointer' : 'not-allowed',
                opacity: loading ? 0.6 : 1, transition: 'background 0.2s',
              }}>
                {loading === 'publish' ? 'Publishing…' : '📢 Publish'}
              </button>
            </div>
          </>
        )}

        {error && <p style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: 'var(--danger)' }}>{error}</p>}
      </div>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            style={{
              background: 'var(--surface)', border: `1px solid ${result.simulated ? 'var(--border)' : 'rgba(200,245,90,0.3)'}`,
              borderRadius: '12px', padding: '1.5rem',
            }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {result.simulated ? '◎ Simulation result' : '✓ Draw completed'}
              </span>
              {!result.simulated && (
                <span style={{ fontSize: '0.72rem', background: 'rgba(200,245,90,0.1)', color: 'var(--accent)', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>
                  publish when ready
                </span>
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
                Numbers drawn
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {result.drawNumbers?.map((n: number, i: number) => (
                  <motion.span key={i} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.08 }}
                    style={{
                      width: '48px', height: '48px', borderRadius: '50%',
                      background: 'var(--accent)', color: '#0a0a0b',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.95rem', fontWeight: 700,
                    }}>{n}</motion.span>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))', gap: '0.75rem' }}>
              {[
                { key: '5-match', label: '5 match', color: 'var(--accent)'   },
                { key: '4-match', label: '4 match', color: 'var(--accent-2)' },
                { key: '3-match', label: '3 match', color: 'var(--accent-3)' },
              ].map(tier => {
                const count = result.winners?.[tier.key]?.userIds?.length || 0
                return (
                  <div key={tier.key} style={{
                    background: 'var(--surface-2)', borderRadius: '8px',
                    padding: '0.85rem 1rem', border: '1px solid var(--border)',
                  }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>{tier.label}</div>
                    <div style={{ fontSize: '1.8rem', fontFamily: 'Instrument Serif,serif', color: count > 0 ? tier.color : 'var(--text-muted)' }}>
                      {count}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{count === 1 ? 'winner' : 'winners'}</div>
                  </div>
                )
              })}
            </div>

            {result.nextRollover > 0 && (
              <div style={{
                marginTop: '1rem', padding: '0.75rem 1rem',
                background: 'rgba(200,245,90,0.05)', border: '1px solid rgba(200,245,90,0.2)', borderRadius: '8px',
                fontSize: '0.82rem', color: 'var(--text-muted)',
              }}>
                No 5-match winner —{' '}
                <span style={{ color: 'var(--accent)' }}>£{result.nextRollover.toFixed(2)}</span>
                {' '}rolls over to next month.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
