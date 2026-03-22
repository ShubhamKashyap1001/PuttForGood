'use client'
import { useState, Suspense } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Shield, User, AlertCircle, Loader } from 'lucide-react'

function LoginForm() {
  const supabase     = createClient()
  const router       = useRouter()
  const searchParams = useSearchParams()

  const emailFromUrl = searchParams.get('email') || ''
  const justCreated  = searchParams.get('created') === 'true'
  const createdRole  = searchParams.get('role') || 'subscriber'

  const [email, setEmail]       = useState(emailFromUrl)
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleLogin() {
    if (!email.trim())    { setError('Please enter your email'); return }
    if (!password.trim()) { setError('Please enter your password'); return }
    setLoading(true); setError('')

    const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({ email, password })
    if (authErr) { setError(authErr.message); setLoading(false); return }

    // Get role AND subscription status
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, subscription_status')
      .eq('id', authData.user!.id)
      .single()

    const role      = profile?.role || 'subscriber'
    const subStatus = profile?.subscription_status || 'inactive'

    setLoading(false)
    setSuccess(true)

    if (role === 'admin') {
      // Admin → Admin panel directly
      setSuccessMsg('Opening Admin Panel…')
      setTimeout(() => router.push('/admin'), 1000)
    } else if (subStatus === 'active') {
      // Active subscriber → Dashboard
      setSuccessMsg('Opening Dashboard…')
      setTimeout(() => router.push('/dashboard'), 1000)
    } else {
      // Inactive subscriber → Subscribe page
      setSuccessMsg('Taking you to subscribe…')
      setTimeout(() => router.push('/subscribe'), 1000)
    }
  }

  return (
    <>
      <style>{`
        .auth-page {
          min-height: 100vh; min-height: 100dvh;
          display: flex; align-items: center; justify-content: center;
          padding: 2rem; background: var(--bg);
        }
        .auth-card {
          width: 100%; max-width: 440px;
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
            padding-bottom: calc(2rem + env(safe-area-inset-bottom, 0px));
          }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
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

          <h1 style={{ fontSize: 'clamp(1.5rem,5vw,1.8rem)', marginBottom: '0.4rem' }}>Welcome back</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            Sign in to your account
          </p>

          {/* Account created banner */}
          {justCreated && !success && (
            <div style={{
              background: createdRole === 'admin' ? 'rgba(124,106,255,0.08)' : 'rgba(0,217,163,0.08)',
              border: `1px solid ${createdRole === 'admin' ? 'rgba(124,106,255,0.3)' : 'rgba(0,217,163,0.3)'}`,
              borderRadius: '12px', padding: '0.9rem 1rem', marginBottom: '1.5rem',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
            }}>
              {createdRole === 'admin'
                ? <Shield size={16} style={{ color: 'var(--accent-light)', flexShrink: 0 }} />
                : <User size={16} style={{ color: 'var(--accent-3)', flexShrink: 0 }} />
              }
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.15rem', color: createdRole === 'admin' ? 'var(--accent-light)' : 'var(--accent-3)' }}>
                  {createdRole === 'admin' ? '🛡️ Admin account created!' : '🎉 Account created!'}
                </p>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {createdRole === 'subscriber'
                    ? 'Sign in — you\'ll be taken to choose your plan.'
                    : 'Sign in to access your admin panel.'}
                </p>
              </div>
            </div>
          )}

          {/* Success state */}
          {success && (
            <div style={{
              background: 'rgba(0,217,163,0.08)', border: '1px solid rgba(0,217,163,0.3)',
              borderRadius: '12px', padding: '0.9rem 1rem', marginBottom: '1.5rem',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
            }}>
              <Loader size={16} style={{ color: 'var(--accent-3)', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
              <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--accent-3)' }}>
                {successMsg}
              </p>
            </div>
          )}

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

          {/* Email */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>
              Email Address
            </label>
            <input className="input" type="email" autoComplete="email" inputMode="email"
              value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" disabled={loading || success} />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1.75rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>
              Password
            </label>
            <input className="input" type="password" autoComplete="current-password"
              value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !loading && !success && handleLogin()}
              placeholder="••••••••" disabled={loading || success} />
          </div>

          {/* Submit */}
          <button onClick={handleLogin} disabled={loading || success} style={{
            width: '100%', padding: '0.9rem',
            background: 'linear-gradient(135deg, var(--accent) 0%, #9b63ff 100%)',
            color: '#fff', border: 'none', borderRadius: '12px',
            fontSize: '1rem', fontWeight: 800,
            cursor: (loading || success) ? 'not-allowed' : 'pointer',
            opacity: (loading || success) ? 0.75 : 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            boxShadow: '0 0 25px rgba(124,106,255,0.35)',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>
            {loading ? (
              <><Loader size={16} style={{ animation: 'spin 0.7s linear infinite' }} /> Signing in…</>
            ) : success ? (
              successMsg
            ) : (
              'Sign In →'
            )}
          </button>

          {/* Role info */}
          <div style={{
            display: 'flex', gap: '0.5rem', justifyContent: 'center',
            marginTop: '1.25rem', flexWrap: 'wrap',
          }}>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem',
              color: 'var(--text-dim)', background: 'var(--surface-2)',
              border: '1px solid var(--border)', padding: '0.25rem 0.65rem', borderRadius: '6px',
            }}>
              <User size={10} /> Subscriber → /subscribe or /dashboard
            </span>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem',
              color: 'var(--text-dim)', background: 'var(--surface-2)',
              border: '1px solid var(--border)', padding: '0.25rem 0.65rem', borderRadius: '6px',
            }}>
              <Shield size={10} /> Admin → /admin
            </span>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            No account?{' '}
            <Link href="/signup" style={{ color: 'var(--accent-light)', textDecoration: 'none', fontWeight: 600 }}>
              Create one
            </Link>
          </p>

        </div>
      </div>
    </>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ width: '32px', height: '32px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
