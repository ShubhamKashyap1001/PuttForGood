'use client'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Shield, Zap } from 'lucide-react'

const plans = [
  {
    id: 'monthly' as const,
    name: 'Monthly',
    price: '₹999',
    period: 'per month',
    subtext: 'Billed monthly · Cancel anytime',
    features: ['Monthly draw entry', '5 score slots', 'Charity contribution (10%+)', 'Winner dashboard'],
  },
  {
    id: 'yearly' as const,
    name: 'Yearly',
    price: '₹8,999',
    period: 'per year',
    subtext: 'Save ₹2,989 · Best value',
    save: 'Save 25%',
    features: ['Everything in monthly', 'Priority draw weighting', 'Annual impact report', '2 months free'],
  },
]

export default function SubscribePage() {
  const [user, setUser]       = useState<any>(null)
  const [plan, setPlan]       = useState<'monthly'|'yearly'>('monthly')
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const router  = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/login'); return }
      setUser(user)
      supabase.from('profiles').select('subscription_status').eq('id', user.id).single()
        .then(({ data }) => {
          if (data?.subscription_status === 'active') router.push('/dashboard')
          else setChecking(false)
        })
    })
  }, [])

  async function subscribe() {
    setLoading(true)
    const res  = await fetch('/api/stripe/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan }),
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else { alert(data.error || 'Something went wrong'); setLoading(false) }
  }

  if (checking) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div style={{ width:'36px', height:'36px', border:'3px solid var(--border)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', padding:'clamp(1.5rem,5vw,2rem)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ maxWidth:'600px', width:'100%' }}>

        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <Link href="/" style={{ fontFamily:'Playfair Display,serif', fontSize:'1.4rem', fontWeight:700, color:'var(--text)', textDecoration:'none' }}>
            PuttFor<span style={{ color:'var(--accent-light)' }}>Good</span>
          </Link>
          <h1 style={{ fontSize:'clamp(1.5rem,5vw,2rem)', marginTop:'1.5rem', marginBottom:'0.4rem' }}>
            Choose your plan
          </h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>Play. Win. Give back.</p>
        </div>

        {/* Plans */}
        <div style={{ display:'flex', flexDirection:'column', gap:'0.85rem', marginBottom:'1.5rem' }}>
          {plans.map(p => (
            <button key={p.id} onClick={() => setPlan(p.id)} style={{
              width:'100%', textAlign:'left', cursor:'pointer',
              background: plan===p.id ? 'rgba(124,106,255,0.08)' : 'var(--surface)',
              border: `1.5px solid ${plan===p.id ? 'rgba(124,106,255,0.5)' : 'var(--border)'}`,
              borderRadius:'16px', padding:'1.25rem 1.5rem',
              transition:'all 0.15s',
              boxShadow: plan===p.id ? '0 0 20px rgba(124,106,255,0.1)' : 'none',
            }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.75rem', gap:'0.5rem' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexWrap:'wrap' }}>
                  <div style={{
                    width:'20px', height:'20px', borderRadius:'50%', flexShrink:0,
                    border: `2px solid ${plan===p.id ? 'var(--accent)' : 'var(--border-2)'}`,
                    background: plan===p.id ? 'var(--accent)' : 'transparent',
                    display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s',
                  }}>
                    {plan===p.id && <div style={{ width:'7px', height:'7px', borderRadius:'50%', background:'#fff' }} />}
                  </div>
                  <span style={{ fontSize:'1.05rem', fontWeight:700, color:'var(--text)' }}>{p.name}</span>
                  {p.save && (
                    <span style={{
                      fontSize:'0.7rem', fontWeight:800, letterSpacing:'0.04em',
                      background:'linear-gradient(135deg,var(--accent),var(--accent-3))',
                      color:'#fff', padding:'0.15rem 0.6rem', borderRadius:'6px',
                    }}>{p.save}</span>
                  )}
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ fontSize:'1.6rem', fontFamily:'Playfair Display,serif', fontWeight:700, color: plan===p.id ? 'var(--accent-light)' : 'var(--text)' }}>{p.price}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{p.period}</div>
                </div>
              </div>
              <p style={{ fontSize:'0.75rem', color:'var(--text-dim)', marginBottom:'0.65rem', paddingLeft:'2rem' }}>{p.subtext}</p>
              <div style={{ display:'flex', gap:'0.75rem 1.25rem', flexWrap:'wrap', paddingLeft:'2rem' }}>
                {p.features.map(f => (
                  <span key={f} style={{ fontSize:'0.78rem', color:'var(--text-muted)', display:'flex', alignItems:'center', gap:'0.3rem' }}>
                    <Check size={11} style={{ color:'var(--accent-3)', flexShrink:0 }} /> {f}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>

        {/* Submit */}
        <button onClick={subscribe} disabled={loading} style={{
          width:'100%', padding:'1rem',
          background:'linear-gradient(135deg,var(--accent) 0%,#9b63ff 100%)',
          color:'#fff', border:'none', borderRadius:'14px',
          fontSize:'1rem', fontWeight:800, cursor:loading?'not-allowed':'pointer',
          opacity:loading?0.7:1, transition:'all 0.15s',
          boxShadow:'0 0 30px rgba(124,106,255,0.4)',
        }}>
          {loading ? 'Redirecting to payment…' : `Subscribe ${plan==='monthly' ? 'Monthly — ₹999/mo' : 'Yearly — ₹8,999/yr'} →`}
        </button>

        <div style={{ display:'flex', justifyContent:'center', gap:'1.5rem', marginTop:'1.25rem', flexWrap:'wrap' }}>
          {[
            { icon: Shield, text: 'Secure via Stripe' },
            { icon: Zap, text: 'Instant activation' },
            { icon: Check, text: '10%+ to charity' },
          ].map(({ icon: Icon, text }) => (
            <span key={text} style={{ fontSize:'0.75rem', color:'var(--text-dim)', display:'flex', alignItems:'center', gap:'0.3rem' }}>
              <Icon size={12} style={{ color:'var(--text-dim)' }} /> {text}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
