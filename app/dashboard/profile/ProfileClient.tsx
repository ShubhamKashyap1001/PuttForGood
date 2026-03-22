'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { User, CreditCard, CheckCircle } from 'lucide-react'

export default function ProfileClient({ profile, email }: { profile: any; email: string }) {
  const supabase = createClient()
  const router   = useRouter()

  const [name, setName]       = useState(profile?.full_name || '')
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState('')

  const subStatus = profile?.subscription_status || 'inactive'
  const isActive  = subStatus === 'active'

  const statusColor = isActive ? 'var(--success)'
    : subStatus === 'cancelled' ? 'var(--danger)'
    : 'var(--text-muted)'

  async function saveProfile() {
    if (!name.trim()) { setError('Name cannot be empty'); return }
    setSaving(true); setError('')

    const { error: err } = await supabase
      .from('profiles').update({ full_name: name }).eq('id', profile.id)

    if (err) setError(err.message)
    else { setSaved(true); setTimeout(() => setSaved(false), 2500); router.refresh() }
    setSaving(false)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.75rem 1rem',
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: '8px', color: 'var(--text)', fontSize: '1rem', outline: 'none',
    transition: 'border-color 0.15s',
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1.5rem' }}>

      {/* Personal info */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '14px', padding: '1.75rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
          <User size={16} style={{ color: 'var(--accent)' }} />
          <h2 style={{ fontSize: '1rem', fontWeight: 500 }}>Personal Info</h2>
        </div>

        {error && (
          <p style={{ color: 'var(--danger)', fontSize: '0.82rem', marginBottom: '1rem' }}>{error}</p>
        )}

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
            Full Name
          </label>
          <input style={inputStyle} value={name}
            onChange={e => setName(e.target.value)}
            onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--border)')}
          />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
            Email Address
          </label>
          <input style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }}
            value={email} readOnly />
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            Email cannot be changed here.
          </p>
        </div>

        <button onClick={saveProfile} disabled={saving || saved} style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          width: '100%', padding: '0.75rem', justifyContent: 'center',
          background: saved ? 'rgba(52,211,153,0.15)' : 'var(--accent)',
          color: saved ? 'var(--success)' : '#0a0a0b',
          border: saved ? '1px solid rgba(52,211,153,0.3)' : 'none',
          borderRadius: '8px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer',
          fontSize: '0.9rem', transition: 'all 0.2s',
        }}>
          {saved
            ? <><CheckCircle size={15} /> Saved</>
            : saving ? 'Saving…' : 'Save Changes'
          }
        </button>
      </div>

      {/* Subscription info */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '14px', padding: '1.75rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
          <CreditCard size={16} style={{ color: 'var(--accent-2)' }} />
          <h2 style={{ fontSize: '1rem', fontWeight: 500 }}>Subscription</h2>
        </div>

        <div style={{
          background: isActive ? 'rgba(52,211,153,0.05)' : 'var(--surface-2)',
          border: `1px solid ${isActive ? 'rgba(52,211,153,0.2)' : 'var(--border)'}`,
          borderRadius: '10px', padding: '1.25rem', marginBottom: '1.25rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Status
            </span>
            <span style={{
              fontSize: '0.8rem', fontWeight: 700, color: statusColor,
              background: isActive ? 'rgba(52,211,153,0.1)' : 'rgba(255,255,255,0.05)',
              padding: '0.2rem 0.6rem', borderRadius: '20px', textTransform: 'capitalize',
            }}>
              {subStatus}
            </span>
          </div>

          {profile?.subscription_plan && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Plan</span>
              <span style={{ fontSize: '0.88rem', textTransform: 'capitalize' }}>{profile.subscription_plan}</span>
            </div>
          )}

          {profile?.subscription_renewal_date && isActive && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Renews</span>
              <span style={{ fontSize: '0.88rem' }}>
                {new Date(profile.subscription_renewal_date).toLocaleDateString('en-GB', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })}
              </span>
            </div>
          )}
        </div>

        {!isActive ? (
          <a href="/subscribe" style={{
            display: 'block', textAlign: 'center',
            background: 'var(--accent)', color: '#0a0a0b',
            padding: '0.75rem', borderRadius: '8px',
            textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem',
          }}>
            Subscribe Now →
          </a>
        ) : (
          <div style={{
            padding: '0.85rem', background: 'var(--surface-2)', borderRadius: '8px',
            fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.6,
          }}>
            To cancel your subscription, manage it through Stripe's customer portal.
            Contact support if you need help.
          </div>
        )}
      </div>
    </div>
  )
}
