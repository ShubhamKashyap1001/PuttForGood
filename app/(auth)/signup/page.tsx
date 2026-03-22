'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Shield, User, Check, ChevronRight, AlertCircle, Loader } from 'lucide-react'

type Role = 'subscriber' | 'admin'
const ADMIN_CODE = 'PFGADMIN2026'

export default function SignupPage() {
  const supabase = createClient()
  const router   = useRouter()

  const [step, setStep]             = useState<1|2>(1)
  const [role, setRole]             = useState<Role>('subscriber')
  const [name, setName]             = useState('')
  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [adminCode, setAdminCode]   = useState('')
  const [charityId, setCharityId]   = useState('')
  const [charityPct, setCharityPct] = useState(10)
  const [charities, setCharities]   = useState<any[]>([])
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)

  useEffect(() => {
    supabase.from('charities').select('id,name').eq('is_active', true)
      .then(({ data }) => { if (data) setCharities(data) })
  }, [])

  function goStep2() {
    if (role === 'admin' && adminCode !== ADMIN_CODE) {
      setError('Invalid admin access code'); return
    }
    setError('')
    setStep(2)
  }

  async function handleSignup() {
    if (!name.trim())        { setError('Please enter your name'); return }
    if (!email.trim())       { setError('Please enter your email'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')

    // Step 1: Create auth user
    const { data, error: authErr } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name, role } },
    })

    if (authErr) { setError(authErr.message); setLoading(false); return }
    if (!data.user) { setError('Signup failed. Please try again.'); setLoading(false); return }

    // Step 2: Wait for trigger to create profile
    await new Promise(r => setTimeout(r, 1500))

    // Step 3: Update profile with form data
    const { error: profileErr } = await supabase.from('profiles').update({
      full_name:          name,
      role:               role,
      charity_id:         role === 'subscriber' ? (charityId || null) : null,
      charity_percentage: role === 'subscriber' ? charityPct : 10,
    }).eq('id', data.user.id)

    if (profileErr) console.error('Profile update error:', profileErr)

    // Step 4: Auto-login the user
    const { error: loginErr } = await supabase.auth.signInWithPassword({ email, password })

    if (loginErr) {
      // Login failed — redirect to login page
      router.push(`/login?email=${encodeURIComponent(email)}&created=true&role=${role}`)
      return
    }

    // Step 5: Redirect based on role
    // PRD: Subscriber → Subscribe page (payment first), Admin → Admin panel
    if (role === 'subscriber') {
      router.push('/subscribe?new=true')  // ← Subscriber goes to payment
    } else {
      router.push('/admin')               // ← Admin goes to admin panel
    }
  }

  const accentColor  = role === 'admin' ? 'var(--accent-light)' : 'var(--accent-3)'
  const accentBg     = role === 'admin' ? 'rgba(124,106,255,0.1)' : 'rgba(0,217,163,0.08)'
  const accentBorder = role === 'admin' ? 'rgba(124,106,255,0.3)' : 'rgba(0,217,163,0.25)'

  return (
    <>
      <style>{`
        .auth-page {
          min-height: 100vh; min-height: 100dvh;
          display: flex; align-items: center; justify-content: center;
          padding: 2rem; background: var(--bg);
        }
        .auth-card {
          width: 100%; max-width: 520px;
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 20px; padding: 2.5rem;
        }
        @media(max-width: 600px) {
          .auth-page { padding: 0; align-items: flex-start; }
          .auth-card {
            min-height: 100vh; min-height: 100dvh;
            border-radius: 0; border: none;
            padding: 1.5rem 1.25rem;
            padding-top: calc(1.5rem + env(safe-area-inset-top, 0px));
            padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));
          }
        }
      `}</style>

      <div className="auth-page">
        <div className="auth-card">

          {/* Logo */}
          <Link href="/" style={{
            fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', fontWeight: 700,
            color: 'var(--text)', textDecoration: 'none', display: 'block', marginBottom: '2rem',
          }}>
            PuttFor<span style={{ color: 'var(--accent-light)' }}>Good</span>
          </Link>

          {/* Progress steps */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
            {[1, 2].map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.78rem', fontWeight: 700, transition: 'all 0.2s',
                  background: step >= s ? accentColor : 'var(--surface-2)',
                  color: step >= s ? (role === 'admin' ? '#fff' : '#050508') : 'var(--text-muted)',
                  border: step >= s ? 'none' : '1px solid var(--border)',
                }}>
                  {step > s ? <Check size={14} /> : s}
                </div>
                <span style={{
                  fontSize: '0.78rem',
                  color: step >= s ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: step >= s ? 600 : 400,
                }}>
                  {s === 1 ? 'Choose Role' : 'Your Details'}
                </span>
                {i < 1 && <ChevronRight size={14} style={{ color: 'var(--border-2)' }} />}
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: 'rgba(255,77,77,0.08)', border: '1px solid rgba(255,77,77,0.3)',
              borderRadius: '10px', padding: '0.75rem 1rem', marginBottom: '1.25rem',
              fontSize: '0.85rem', color: 'var(--danger)',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              <AlertCircle size={14} style={{ flexShrink: 0 }} /> {error}
            </div>
          )}

          {/* ── STEP 1: Role Selection ── */}
          {step === 1 && (
            <div>
              <h1 style={{ fontSize: 'clamp(1.4rem,5vw,1.8rem)', marginBottom: '0.4rem' }}>
                Create account
              </h1>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.75rem', fontSize: '0.9rem' }}>
                Choose your account type to get started.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>

                {/* Subscriber card */}
                <button onClick={() => { setRole('subscriber'); setError('') }} style={{
                  padding: '1.25rem', borderRadius: '14px', cursor: 'pointer',
                  textAlign: 'left', width: '100%', transition: 'all 0.15s',
                  background: role === 'subscriber' ? 'rgba(0,217,163,0.06)' : 'var(--surface-2)',
                  border: `1.5px solid ${role === 'subscriber' ? 'rgba(0,217,163,0.4)' : 'var(--border)'}`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                      background: role === 'subscriber' ? 'rgba(0,217,163,0.15)' : 'var(--surface)',
                      border: `1px solid ${role === 'subscriber' ? 'rgba(0,217,163,0.3)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <User size={18} style={{ color: role === 'subscriber' ? 'var(--accent-3)' : 'var(--text-muted)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>Subscriber</span>
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, background: 'rgba(0,217,163,0.15)', color: 'var(--accent-3)', padding: '0.1rem 0.5rem', borderRadius: '5px' }}>
                          RECOMMENDED
                        </span>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        Enter scores, join monthly prize draws, support a charity.
                      </p>
                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        {['Monthly draws', 'Score tracking', 'Charity giving', 'Win prizes'].map(f => (
                          <span key={f} style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Check size={10} style={{ color: 'var(--accent-3)' }} /> {f}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
                      border: `2px solid ${role === 'subscriber' ? 'var(--accent-3)' : 'var(--border-2)'}`,
                      background: role === 'subscriber' ? 'var(--accent-3)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {role === 'subscriber' && <Check size={11} strokeWidth={3} style={{ color: '#050508' }} />}
                    </div>
                  </div>
                </button>

                {/* Admin card */}
                <button onClick={() => { setRole('admin'); setError('') }} style={{
                  padding: '1.25rem', borderRadius: '14px', cursor: 'pointer',
                  textAlign: 'left', width: '100%', transition: 'all 0.15s',
                  background: role === 'admin' ? 'rgba(124,106,255,0.06)' : 'var(--surface-2)',
                  border: `1.5px solid ${role === 'admin' ? 'rgba(124,106,255,0.4)' : 'var(--border)'}`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                      background: role === 'admin' ? 'rgba(124,106,255,0.15)' : 'var(--surface)',
                      border: `1px solid ${role === 'admin' ? 'rgba(124,106,255,0.3)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Shield size={18} style={{ color: role === 'admin' ? 'var(--accent-light)' : 'var(--text-muted)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>Administrator</span>
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, background: 'rgba(124,106,255,0.12)', color: 'var(--accent-light)', padding: '0.1rem 0.5rem', borderRadius: '5px' }}>
                          RESTRICTED
                        </span>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        Manage users, draws, charities, winners and reports.
                      </p>
                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        {['Manage users', 'Run draws', 'Verify winners', 'Analytics'].map(f => (
                          <span key={f} style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Check size={10} style={{ color: 'var(--accent-light)' }} /> {f}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
                      border: `2px solid ${role === 'admin' ? 'var(--accent-light)' : 'var(--border-2)'}`,
                      background: role === 'admin' ? 'var(--accent-light)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {role === 'admin' && <Check size={11} strokeWidth={3} style={{ color: '#fff' }} />}
                    </div>
                  </div>
                </button>
              </div>

              {/* Admin code */}
              {role === 'admin' && (
                <div style={{
                  background: accentBg, border: `1px solid ${accentBorder}`,
                  borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.25rem',
                }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: accentColor, fontWeight: 700, marginBottom: '0.5rem' }}>
                    🔐 Admin Access Code
                  </label>
                  <input
                    className="input" type="password"
                    value={adminCode} onChange={e => setAdminCode(e.target.value)}
                    placeholder="Enter admin access code"
                    onKeyDown={e => e.key === 'Enter' && goStep2()}
                    style={{ borderColor: adminCode ? accentBorder : 'var(--border)' }}
                  />
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '0.4rem' }}>
                    Contact platform owner for access code.
                  </p>
                </div>
              )}

              <button onClick={goStep2} style={{
                width: '100%', padding: '0.9rem',
                background: role === 'admin'
                  ? 'linear-gradient(135deg, var(--accent), #9b63ff)'
                  : 'linear-gradient(135deg, var(--accent-3), #00b389)',
                color: role === 'admin' ? '#fff' : '#050508',
                border: 'none', borderRadius: '12px',
                fontSize: '1rem', fontWeight: 800, cursor: 'pointer',
                boxShadow: role === 'admin'
                  ? '0 0 25px rgba(124,106,255,0.35)'
                  : '0 0 20px rgba(0,217,163,0.3)',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
              }}>
                Continue as {role === 'admin' ? 'Administrator' : 'Subscriber'} →
              </button>

              <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Already have an account?{' '}
                <Link href="/login" style={{ color: 'var(--accent-light)', textDecoration: 'none', fontWeight: 600 }}>
                  Sign in
                </Link>
              </p>
            </div>
          )}

          {/* ── STEP 2: Details ── */}
          {step === 2 && (
            <div>
              {/* Role badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.35rem 0.85rem', borderRadius: '20px', marginBottom: '1.5rem',
                background: accentBg, border: `1px solid ${accentBorder}`,
              }}>
                {role === 'admin'
                  ? <Shield size={13} style={{ color: accentColor }} />
                  : <User size={13} style={{ color: accentColor }} />
                }
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: accentColor }}>
                  {role === 'admin' ? 'Administrator Account' : 'Subscriber Account'}
                </span>
              </div>

              <h1 style={{ fontSize: 'clamp(1.4rem,5vw,1.7rem)', marginBottom: '0.4rem' }}>Your details</h1>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.75rem', fontSize: '0.9rem' }}>
                {role === 'subscriber'
                  ? 'Create your player profile. You\'ll be taken to subscribe next.'
                  : 'Set up your admin credentials.'}
              </p>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>Full Name</label>
                <input className="input" type="text" autoComplete="name"
                  value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>Email Address</label>
                <input className="input" type="email" autoComplete="email" inputMode="email"
                  value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>

              <div style={{ marginBottom: role === 'subscriber' ? '1.5rem' : '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>Password</label>
                <input className="input" type="password" autoComplete="new-password"
                  value={password} onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !loading && handleSignup()}
                  placeholder="Min 6 characters" />
              </div>

              {/* Subscriber charity selection */}
              {role === 'subscriber' && (
                <>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: 1.6 }}>
                      🎗️ Choose your charity — at least 10% of your subscription goes here every month.
                    </p>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>
                      Select a Charity
                    </label>
                    <select
                      value={charityId} onChange={e => setCharityId(e.target.value)}
                      style={{
                        width: '100%', padding: '0.75rem 1rem',
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                        borderRadius: '10px', color: 'var(--text)', fontSize: '0.95rem',
                        outline: 'none', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif',
                      }}>
                      <option value="">Skip for now (change anytime)</option>
                      {charities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  <div style={{ marginBottom: '2rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.5rem' }}>
                      Contribution: <strong style={{ color: 'var(--accent-3)' }}>{charityPct}%</strong>
                    </label>
                    <input type="range" min={10} max={100} value={charityPct}
                      onChange={e => setCharityPct(+e.target.value)}
                      style={{ width: '100%', accentColor: 'var(--accent-3)', cursor: 'pointer', height: '6px' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.3rem' }}>
                      <span>Min 10%</span><span>Max 100%</span>
                    </div>
                  </div>

                  {/* PRD: Subscriber sees payment info before creating account */}
                  <div style={{
                    background: 'rgba(0,217,163,0.05)', border: '1px solid rgba(0,217,163,0.15)',
                    borderRadius: '10px', padding: '0.85rem 1rem', marginBottom: '1.5rem',
                    fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6,
                  }}>
                    <strong style={{ color: 'var(--accent-3)' }}>Next step:</strong> After creating your account,
                    you'll be taken to choose a subscription plan (₹999/month or ₹8,999/year).
                  </div>
                </>
              )}

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => { setStep(1); setError('') }} style={{
                  padding: '0.9rem 1.25rem', background: 'none',
                  border: '1px solid var(--border)', borderRadius: '12px',
                  color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem',
                  whiteSpace: 'nowrap', fontFamily: 'Plus Jakarta Sans, sans-serif',
                }}>
                  ← Back
                </button>
                <button onClick={handleSignup} disabled={loading} style={{
                  flex: 1, padding: '0.9rem',
                  background: role === 'admin'
                    ? 'linear-gradient(135deg, var(--accent), #9b63ff)'
                    : 'linear-gradient(135deg, var(--accent-3), #00b389)',
                  color: role === 'admin' ? '#fff' : '#050508',
                  border: 'none', borderRadius: '12px',
                  fontSize: '1rem', fontWeight: 800,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.75 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                }}>
                  {loading ? (
                    <>
                      <Loader size={16} style={{ animation: 'spin 0.7s linear infinite' }} />
                      Creating account…
                    </>
                  ) : (
                    role === 'admin' ? 'Create Admin Account →' : 'Create Account & Subscribe →'
                  )}
                </button>
              </div>

              <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Already have an account?{' '}
                <Link href="/login" style={{ color: 'var(--accent-light)', textDecoration: 'none', fontWeight: 600 }}>
                  Sign in
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  )
}
