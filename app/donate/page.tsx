'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import { Heart, Check } from 'lucide-react'

const AMOUNTS = [200, 500, 1000, 2500, 5000]

export default function DonatePage() {
  const supabase = createClient()
  const [charities, setCharities]   = useState<any[]>([])
  const [charityId, setCharityId]   = useState('')
  const [amount, setAmount]         = useState(500)
  const [customAmt, setCustomAmt]   = useState('')
  const [useCustom, setUseCustom]   = useState(false)
  const [loading, setLoading]       = useState(false)
  const [message, setMessage]       = useState('')

  useEffect(() => {
    supabase.from('charities').select('id,name').eq('is_active',true)
      .then(({ data }) => { if (data) { setCharities(data); setCharityId(data[0]?.id || '') } })
  }, [])

  const finalAmount = useCustom ? parseInt(customAmt) || 0 : amount

  async function donate() {
    if (!charityId) { setMessage('Please select a charity'); return }
    if (finalAmount < 100) { setMessage('Minimum donation is ₹100'); return }
    setLoading(true); setMessage('')

    const res  = await fetch('/api/stripe/donate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ charityId, amount: finalAmount }),
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else { setMessage(data.error || 'Something went wrong'); setLoading(false) }
  }

  return (
    <>
      <Navbar />
      <div style={{ minHeight:'100vh', background:'var(--bg)', paddingTop:'64px', display:'flex', alignItems:'center', justifyContent:'center', padding:'64px 1.5rem 2rem' }}>
        <div style={{ maxWidth:'520px', width:'100%' }}>

          {/* Header */}
          <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
            <div style={{
              width:'64px', height:'64px', borderRadius:'20px', margin:'0 auto 1rem',
              background:'rgba(0,217,163,0.12)', border:'1px solid rgba(0,217,163,0.25)',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <Heart size={28} style={{ color:'var(--accent-3)' }} />
            </div>
            <h1 style={{ fontSize:'clamp(1.6rem,5vw,2.2rem)', marginBottom:'0.5rem' }}>Make a Donation</h1>
            <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', lineHeight:1.7 }}>
              Support a charity directly — no subscription required.
            </p>
          </div>

          {/* Charity select */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'16px', padding:'1.5rem', marginBottom:'1rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', color:'var(--text-muted)', fontWeight:600, marginBottom:'0.6rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Choose Charity
            </label>
            <select value={charityId} onChange={e => setCharityId(e.target.value)} style={{
              width:'100%', padding:'0.75rem 1rem',
              background:'var(--surface-2)', border:'1px solid var(--border)',
              borderRadius:'10px', color:'var(--text)', fontSize:'0.95rem',
              outline:'none', cursor:'pointer', fontFamily:'Plus Jakarta Sans, sans-serif',
            }}>
              {charities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Amount */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'16px', padding:'1.5rem', marginBottom:'1.25rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', color:'var(--text-muted)', fontWeight:600, marginBottom:'0.75rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Donation Amount
            </label>
            <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'0.85rem' }}>
              {AMOUNTS.map(a => (
                <button key={a} onClick={() => { setAmount(a); setUseCustom(false) }} style={{
                  padding:'0.55rem 1rem', borderRadius:'10px',
                  border:`1.5px solid ${!useCustom && amount===a ? 'rgba(0,217,163,0.5)' : 'var(--border)'}`,
                  background: !useCustom && amount===a ? 'rgba(0,217,163,0.1)' : 'var(--surface-2)',
                  color: !useCustom && amount===a ? 'var(--accent-3)' : 'var(--text-muted)',
                  cursor:'pointer', fontSize:'0.88rem', fontWeight:600,
                  transition:'all 0.15s', minHeight:'unset',
                  fontFamily:'Plus Jakarta Sans, sans-serif',
                }}>
                  ₹{a.toLocaleString('en-IN')}
                </button>
              ))}
              <button onClick={() => setUseCustom(true)} style={{
                padding:'0.55rem 1rem', borderRadius:'10px',
                border:`1.5px solid ${useCustom ? 'rgba(124,106,255,0.5)' : 'var(--border)'}`,
                background: useCustom ? 'rgba(124,106,255,0.1)' : 'var(--surface-2)',
                color: useCustom ? 'var(--accent-light)' : 'var(--text-muted)',
                cursor:'pointer', fontSize:'0.88rem', fontWeight:600, minHeight:'unset',
                fontFamily:'Plus Jakarta Sans, sans-serif',
              }}>
                Custom
              </button>
            </div>
            {useCustom && (
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:'1rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)', fontSize:'0.95rem' }}>₹</span>
                <input type="number" min={100} placeholder="Enter amount"
                  value={customAmt} onChange={e => setCustomAmt(e.target.value)}
                  style={{
                    width:'100%', padding:'0.75rem 1rem 0.75rem 1.8rem',
                    background:'var(--surface-2)', border:'1px solid rgba(124,106,255,0.3)',
                    borderRadius:'10px', color:'var(--text)', fontSize:'0.95rem', outline:'none',
                    fontFamily:'Plus Jakarta Sans, sans-serif',
                  }} />
              </div>
            )}

            {finalAmount >= 100 && (
              <div style={{ marginTop:'0.85rem', padding:'0.75rem 1rem', background:'rgba(0,217,163,0.06)', borderRadius:'8px', fontSize:'0.82rem', color:'var(--accent-3)' }}>
                <Check size={13} style={{ display:'inline', marginRight:'0.3rem' }} />
                Donating <strong>₹{finalAmount.toLocaleString('en-IN')}</strong> — 100% goes to the charity
              </div>
            )}
          </div>

          {message && (
            <p style={{ color:'var(--danger)', fontSize:'0.85rem', textAlign:'center', marginBottom:'0.75rem' }}>{message}</p>
          )}

          <button onClick={donate} disabled={loading || finalAmount < 100} style={{
            width:'100%', padding:'1rem',
            background:'linear-gradient(135deg,var(--accent-3) 0%, #00b389 100%)',
            color:'#fff', border:'none', borderRadius:'14px',
            fontSize:'1rem', fontWeight:800, cursor:loading?'not-allowed':'pointer',
            opacity:loading||finalAmount<100?0.6:1, transition:'all 0.15s',
            boxShadow:'0 0 20px rgba(0,217,163,0.3)',
            fontFamily:'Plus Jakarta Sans, sans-serif',
          }}>
            {loading ? 'Redirecting…' : `Donate ₹${finalAmount.toLocaleString('en-IN')} →`}
          </button>

          <p style={{ textAlign:'center', fontSize:'0.75rem', color:'var(--text-dim)', marginTop:'1rem' }}>
            Secure payment via Stripe · 100% goes to charity · No subscription needed
          </p>
        </div>
      </div>
    </>
  )
}
