'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'

type Charity = {
  id: string
  name: string
  description: string
}

export default function CharitySelector({
  currentCharityId,
  currentPct,
  userId,
}: {
  currentCharityId: string | null
  currentPct: number
  userId: string
}) {
  const supabase = createClient()
  const router = useRouter()

  const [charities, setCharities] = useState<Charity[]>([])
  const [selectedId, setSelectedId] = useState(currentCharityId || '')
  const [pct, setPct] = useState(currentPct || 10)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    supabase
      .from('charities')
      .select('id, name, description')
      .eq('is_active', true)
      .order('name')
      .then(({ data }) => {
        if (data) setCharities(data)
      })
  }, [])

  async function save() {
    setSaving(true)
    setSaved(false)

    const { error } = await supabase
      .from('profiles')
      .update({
        charity_id: selectedId || null,
        charity_percentage: pct,
      })
      .eq('id', userId)

    if (!error) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      router.refresh()
    }

    setSaving(false)
  }

  const changed = selectedId !== (currentCharityId || '') || pct !== currentPct

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '1.5rem',
    }}>
      <h2 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>
        Your Charity
      </h2>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
        At least 10% of your subscription goes here every month.
      </p>

      {/* Charity list */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        maxHeight: '320px',
        overflowY: 'auto',
        marginBottom: '1.5rem',
        paddingRight: '4px',
      }}>
        {charities.map(c => {
          const active = selectedId === c.id
          return (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                padding: '0.9rem 1rem',
                background: active ? 'rgba(200,245,90,0.07)' : 'var(--surface-2)',
                border: `1px solid ${active ? 'rgba(200,245,90,0.3)' : 'var(--border)'}`,
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s',
              }}
            >
              {/* Check circle */}
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: `2px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                background: active ? 'var(--accent)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '1px',
                transition: 'all 0.15s',
              }}>
                {active && <Check size={10} strokeWidth={3} color="#0a0a0b" />}
              </div>

              <div>
                <div style={{
                  fontSize: '0.88rem',
                  fontWeight: active ? 500 : 400,
                  color: active ? 'var(--text)' : 'var(--text-muted)',
                  marginBottom: '0.2rem',
                }}>
                  {c.name}
                </div>
                <div style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}>
                  {c.description}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Percentage slider */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: '0.5rem',
        }}>
          <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Contribution percentage
          </label>
          <span style={{
            fontSize: '1.4rem',
            fontFamily: 'Instrument Serif, serif',
            color: 'var(--accent)',
          }}>
            {pct}%
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={100}
          step={5}
          value={pct}
          onChange={e => setPct(+e.target.value)}
          style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          <span>10% min</span>
          <span>100% max</span>
        </div>
      </div>

      {/* Save button */}
      <button
        onClick={save}
        disabled={saving || !changed}
        style={{
          width: '100%',
          padding: '0.75rem',
          background: saved
            ? 'rgba(52,211,153,0.15)'
            : changed ? 'var(--accent)' : 'var(--surface-2)',
          color: saved
            ? 'var(--success)'
            : changed ? '#0a0a0b' : 'var(--text-muted)',
          border: saved ? '1px solid rgba(52,211,153,0.3)' : 'none',
          borderRadius: '8px',
          fontWeight: 700,
          cursor: changed && !saving ? 'pointer' : 'not-allowed',
          fontSize: '0.9rem',
          transition: 'all 0.2s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.4rem',
        }}
      >
        {saved ? (
          <><Check size={14} /> Saved</>
        ) : saving ? (
          'Saving...'
        ) : (
          'Save changes'
        )}
      </button>
    </div>
  )
}