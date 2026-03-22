'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Plus, Save, X } from 'lucide-react'

type Score = { id: string; score: number; played_date: string }
type User  = { id: string; full_name: string; email: string; subscription_status: string; subscription_plan: string | null; role: string }

export default function AdminUserDetailClient({ user, scores }: { user: User; scores: Score[] }) {
  const router = useRouter()
  const [userForm, setUserForm]   = useState({ full_name: user.full_name || '', email: user.email })
  const [savingUser, setSavingUser] = useState(false)
  const [userMsg, setUserMsg]     = useState('')

  const [newScore, setNewScore]   = useState('')
  const [newDate, setNewDate]     = useState('')
  const [addingScore, setAddingScore] = useState(false)
  const [scoreMsg, setScoreMsg]   = useState('')
  const [localScores, setLocalScores] = useState<Score[]>(scores)

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.7rem 1rem',
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: '10px', color: 'var(--text)', fontSize: '0.95rem', outline: 'none',
    fontFamily: 'Plus Jakarta Sans, sans-serif',
  }

  async function saveUser() {
    setSavingUser(true); setUserMsg('')
    const res = await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, full_name: userForm.full_name }),
    })
    setSavingUser(false)
    setUserMsg(res.ok ? '✓ Profile updated' : '✗ Update failed')
    setTimeout(() => setUserMsg(''), 3000)
    if (res.ok) router.refresh()
  }

  async function addScore() {
    const s = parseInt(newScore)
    if (!s || s < 1 || s > 45) { setScoreMsg('Score must be 1–45'); return }
    if (!newDate) { setScoreMsg('Select a date'); return }
    setAddingScore(true); setScoreMsg('')

    const res = await fetch('/api/admin/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, score: s, date: newDate }),
    })
    const data = await res.json()
    setAddingScore(false)
    if (!res.ok) { setScoreMsg(data.error || 'Failed'); return }
    setScoreMsg('✓ Score added!')
    setNewScore(''); setNewDate('')
    router.refresh()
    // Optimistic update
    setLocalScores(prev => {
      const updated = [{ id: data.id || Date.now().toString(), score: s, played_date: newDate }, ...prev]
      if (updated.length > 5) updated.pop()
      return updated.sort((a, b) => new Date(b.played_date).getTime() - new Date(a.played_date).getTime())
    })
    setTimeout(() => setScoreMsg(''), 3000)
  }

  async function deleteScore(id: string) {
    const res = await fetch(`/api/admin/scores?id=${id}&userId=${user.id}`, { method: 'DELETE' })
    if (res.ok) {
      setLocalScores(prev => prev.filter(s => s.id !== id))
      router.refresh()
    }
  }

  async function toggleSub() {
    const newStatus = user.subscription_status === 'active' ? 'inactive' : 'active'
    await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, subscription_status: newStatus }),
    })
    router.refresh()
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1.5rem' }}>

      {/* Profile edit */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>
          Edit Profile
        </h2>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Full Name</label>
          <input style={inputStyle} value={userForm.full_name} onChange={e => setUserForm(f => ({ ...f, full_name: e.target.value }))} />
        </div>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Email (read only)</label>
          <input style={{ ...inputStyle, opacity: 0.5 }} value={userForm.email} readOnly />
        </div>

        <div style={{ marginBottom: '1.25rem', padding: '1rem', background: 'var(--surface-2)', borderRadius: '10px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.2rem' }}>Subscription</p>
              <span style={{
                fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.55rem', borderRadius: '6px',
                background: user.subscription_status === 'active' ? 'rgba(0,217,163,0.12)' : 'rgba(255,255,255,0.05)',
                color: user.subscription_status === 'active' ? 'var(--success)' : 'var(--text-muted)',
              }}>
                {user.subscription_status}
              </span>
            </div>
            <button onClick={toggleSub} style={{
              background: 'none', border: '1px solid var(--border)', borderRadius: '8px',
              color: 'var(--text-muted)', padding: '0.35rem 0.85rem',
              cursor: 'pointer', fontSize: '0.8rem', minHeight: 'unset',
            }}>
              {user.subscription_status === 'active' ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </div>

        <button onClick={saveUser} disabled={savingUser} style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          width: '100%', padding: '0.75rem', justifyContent: 'center',
          background: 'var(--accent)', color: '#fff', border: 'none',
          borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem',
          fontFamily: 'Plus Jakarta Sans, sans-serif',
        }}>
          <Save size={15} /> {savingUser ? 'Saving…' : 'Save Profile'}
        </button>
        {userMsg && <p style={{ fontSize: '0.82rem', color: userMsg.startsWith('✓') ? 'var(--success)' : 'var(--danger)', marginTop: '0.6rem', textAlign: 'center' }}>{userMsg}</p>}
      </div>

      {/* Score management */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>
          Manage Scores ({localScores.length}/5)
        </h2>

        {/* Add score */}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 90px' }}>
            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>Score (1-45)</label>
            <input type="number" min={1} max={45} value={newScore}
              onChange={e => setNewScore(e.target.value)} placeholder="e.g. 32"
              style={{ ...inputStyle, padding: '0.6rem 0.8rem', fontSize: '0.9rem' }} />
          </div>
          <div style={{ flex: '1 1 130px' }}>
            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>Date Played</label>
            <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)}
              style={{ ...inputStyle, padding: '0.6rem 0.8rem', fontSize: '0.9rem', colorScheme: 'dark' }} />
          </div>
          <button onClick={addScore} disabled={addingScore} style={{
            display: 'flex', alignItems: 'center', gap: '0.3rem',
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: '10px', padding: '0.6rem 1rem',
            fontWeight: 700, cursor: 'pointer', fontSize: '0.82rem',
            minHeight: 'unset', flexShrink: 0,
            fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>
            <Plus size={14} /> {addingScore ? '…' : 'Add'}
          </button>
        </div>
        {scoreMsg && <p style={{ fontSize: '0.8rem', color: scoreMsg.startsWith('✓') ? 'var(--success)' : 'var(--danger)', marginBottom: '0.75rem' }}>{scoreMsg}</p>}

        {/* Score list */}
        {!localScores.length ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1.5rem', textAlign: 'center', background: 'var(--surface-2)', borderRadius: '8px' }}>
            No scores yet
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {localScores.map((s, i) => (
              <div key={s.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.6rem 0.9rem', background: 'var(--surface-2)',
                borderRadius: '8px', border: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)', width: '16px' }}>#{i+1}</span>
                  <span style={{ fontSize: '1.4rem', fontFamily: 'Playfair Display,serif', fontWeight: 700, color: 'var(--accent-light)', lineHeight: 1 }}>
                    {s.score}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(s.played_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <button onClick={() => deleteScore(s.id)} style={{
                  background: 'none', border: 'none', color: 'var(--danger)',
                  cursor: 'pointer', padding: '0.25rem', minHeight: 'unset', opacity: 0.7,
                }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
