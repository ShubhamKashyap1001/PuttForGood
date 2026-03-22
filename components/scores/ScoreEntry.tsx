'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, AlertCircle, CheckCircle, Loader } from 'lucide-react'

export default function ScoreEntry({
  userId,
  currentCount,
}: {
  userId: string
  currentCount: number
}) {
  const router = useRouter()
  const [score, setScore]     = useState('')
  const [date, setDate]       = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg]         = useState('')
  const [isError, setIsError] = useState(false)

  // Set today as default date
  const today = new Date().toISOString().split('T')[0]

  async function addScore() {
    const s = parseInt(score)
    if (!score || isNaN(s) || s < 1 || s > 45) {
      setMsg('Score must be a number between 1 and 45')
      setIsError(true)
      return
    }
    if (!date) {
      setMsg('Please select the date you played')
      setIsError(true)
      return
    }

    setLoading(true)
    setMsg('')
    setIsError(false)

    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ score: s, date }),
      })

      let data: any = {}
      try {
        data = await res.json()
      } catch {
        data = { error: `Server error (${res.status})` }
      }

      if (!res.ok) {
        setMsg(data.error || `Failed (${res.status}) — please try again`)
        setIsError(true)
      } else {
        setMsg(`Score ${s} added! ✓`)
        setIsError(false)
        setScore('')
        setDate('')
        router.refresh()
        setTimeout(() => setMsg(''), 3500)
      }
    } catch (err: any) {
      setMsg('Network error — check your connection and try again')
      setIsError(true)
    }

    setLoading(false)
  }

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '1.5rem',
        marginBottom: '1.5rem',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', fontFamily: 'Instrument Serif, serif' }}>
          Add a Score
        </h2>
        <span
          style={{
            fontSize: '0.75rem',
            color:
              currentCount >= 5 ? 'var(--accent-2)' : 'var(--text-muted)',
            background: 'var(--surface-2)',
            padding: '0.2rem 0.65rem',
            borderRadius: '20px',
            border: '1px solid var(--border)',
          }}
        >
          {currentCount}/5 slots used
        </span>
      </div>

      {/* Warning if 5 scores */}
      {currentCount >= 5 && (
        <div
          style={{
            background: 'rgba(245,166,35,0.08)',
            border: '1px solid rgba(245,166,35,0.25)',
            borderRadius: '8px',
            padding: '0.7rem 1rem',
            marginBottom: '1rem',
            fontSize: '0.82rem',
            color: 'var(--accent-2)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <AlertCircle size={14} style={{ flexShrink: 0 }} />
          Adding a new score will automatically remove your oldest one.
        </div>
      )}

      {/* Form row */}
      <div
        className="score-form-row"
        style={{
          display: 'flex',
          gap: '1rem',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
        }}
      >
        {/* Score input */}
        <div className="score-field" style={{ flex: '1 1 130px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              marginBottom: '0.35rem',
            }}
          >
            Stableford Score (1–45)
          </label>
          <input
            type="number"
            min={1}
            max={45}
            inputMode="numeric"
            value={score}
            onChange={e => setScore(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !loading && addScore()}
            placeholder="e.g. 32"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.72rem 1rem',
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text)',
              fontSize: '1rem',
              outline: 'none',
              opacity: loading ? 0.7 : 1,
            }}
          />
        </div>

        {/* Date input */}
        <div className="score-field" style={{ flex: '1 1 155px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              marginBottom: '0.35rem',
            }}
          >
            Date Played
          </label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            max={today}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.72rem 1rem',
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text)',
              fontSize: '1rem',
              outline: 'none',
              opacity: loading ? 0.7 : 1,
              colorScheme: 'dark',
            }}
          />
        </div>

        {/* Submit button */}
        <button
          onClick={addScore}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.72rem 1.4rem',
            background: 'var(--accent)',
            color: '#0a0a0b',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '0.92rem',
            opacity: loading ? 0.7 : 1,
            flexShrink: 0,
            minHeight: '44px',
            transition: 'opacity 0.15s',
            whiteSpace: 'nowrap',
          }}
        >
          {loading ? (
            <>
              <Loader size={14} style={{ animation: 'spin 0.7s linear infinite' }} />
              Adding…
            </>
          ) : (
            <>
              <Plus size={15} />
              Add Score
            </>
          )}
        </button>
      </div>

      {/* Message */}
      {msg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            marginTop: '0.85rem',
            padding: '0.6rem 0.9rem',
            borderRadius: '7px',
            fontSize: '0.85rem',
            background: isError
              ? 'rgba(255,77,77,0.08)'
              : 'rgba(52,211,153,0.08)',
            border: isError
              ? '1px solid rgba(255,77,77,0.25)'
              : '1px solid rgba(52,211,153,0.25)',
            color: isError ? 'var(--danger)' : 'var(--success)',
          }}
        >
          {isError ? (
            <AlertCircle size={14} style={{ flexShrink: 0 }} />
          ) : (
            <CheckCircle size={14} style={{ flexShrink: 0 }} />
          )}
          {msg}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 640px) {
          .score-form-row { flex-direction: column !important; }
          .score-field { width: 100% !important; }
        }
      `}</style>
    </div>
  )
}
