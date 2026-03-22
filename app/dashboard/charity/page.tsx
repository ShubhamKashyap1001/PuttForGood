import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CharitySelector from '@/components/charity/CharitySelector'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'

export default async function DashboardCharityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('charity_id, charity_percentage, subscription_status').eq('id', user.id).single()

  const { data: currentCharity } = profile?.charity_id
    ? await supabase.from('charities').select('id, name, description').eq('id', profile.charity_id).single()
    : { data: null }

  const { data: contributions } = await supabase
    .from('charity_contributions').select('amount, month, year')
    .eq('user_id', user.id)
    .order('year', { ascending: false }).order('month', { ascending: false }).limit(6)

  const totalGiven = (contributions || []).reduce((s: number, c: any) => s + (c.amount || 0), 0)
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return (
    <div>
      <h1 style={{fontSize:'clamp(1.8rem,5vw,2.2rem)', marginBottom:'0.4rem'}}>Charity</h1>
      <p style={{color:'var(--text-muted)', fontSize:'0.9rem', marginBottom:'2.5rem'}}>
        Your giving goes out automatically every month.
      </p>

      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:'1.5rem', alignItems:'start'}}>
        <CharitySelector
          currentCharityId={profile?.charity_id || null}
          currentPct={profile?.charity_percentage || 10}
          userId={user.id}
        />
        <div style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
          {currentCharity && (
            <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'12px', padding:'1.25rem 1.5rem'}}>
              <div style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.75rem'}}>Currently supporting</div>
              <div style={{fontSize:'1.05rem', fontWeight:500, marginBottom:'0.4rem'}}>{currentCharity.name}</div>
              <p style={{fontSize:'0.82rem', color:'var(--text-muted)', lineHeight:1.6, marginBottom:'0.75rem'}}>
                {(currentCharity.description || '').slice(0, 100)}…
              </p>
              <Link href={`/charities/${currentCharity.id}`} style={{
                display:'inline-flex', alignItems:'center', gap:'0.35rem',
                fontSize:'0.8rem', color:'var(--accent)', textDecoration:'none',
              }}>
                <ExternalLink size={12} /> View profile
              </Link>
            </div>
          )}
          {totalGiven > 0 && (
            <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'12px', padding:'1.25rem 1.5rem'}}>
              <div style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.4rem'}}>
                You've given in total
              </div>
              <div style={{fontSize:'2rem', fontFamily:'Instrument Serif,serif', color:'var(--accent)'}}>
                £{totalGiven.toFixed(2)}
              </div>
            </div>
          )}
          {contributions && contributions.length > 0 && (
            <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'12px', padding:'1.25rem 1.5rem'}}>
              <div style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'1rem'}}>
                Recent contributions
              </div>
              <div style={{display:'flex', flexDirection:'column', gap:'0.6rem'}}>
                {contributions.map((c: any, i: number) => (
                  <div key={i} style={{display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'0.85rem'}}>
                    <span style={{color:'var(--text-muted)'}}>{MONTHS[(c.month ?? 1) - 1]} {c.year}</span>
                    <span style={{fontWeight:500}}>£{(c.amount || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {profile?.subscription_status !== 'active' && (
            <div style={{
              background:'rgba(200,245,90,0.04)', border:'1px solid rgba(200,245,90,0.15)',
              borderRadius:'10px', padding:'1rem 1.25rem', fontSize:'0.82rem', color:'var(--text-muted)', lineHeight:1.6,
            }}>
              Contributions begin once your subscription is active.{' '}
              <Link href="/subscribe" style={{color:'var(--accent)', textDecoration:'none'}}>Subscribe now →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
