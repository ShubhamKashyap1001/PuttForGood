import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import WinnerProofUpload from '@/components/draws/WinnerProofUpload'

export default async function WinningsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: results } = await supabase
    .from('draw_results').select('*, draws(month, year)').eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const total = (results || []).reduce((s: number, r: any) => s + (r.prize_amount || 0), 0)
  const paid  = (results || []).filter((r: any) => r.payment_status === 'paid')
    .reduce((s: number, r: any) => s + (r.prize_amount || 0), 0)

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const badge = (s: string) => ({
    pending:  { bg:'rgba(255,255,255,0.06)', color:'var(--text-muted)' },
    approved: { bg:'rgba(200,245,90,0.1)',   color:'var(--accent)'     },
    rejected: { bg:'rgba(255,77,77,0.1)',    color:'var(--danger)'     },
    paid:     { bg:'rgba(52,211,153,0.1)',   color:'var(--success)'    },
  }[s] || { bg:'rgba(255,255,255,0.06)', color:'var(--text-muted)' })

  return (
    <div>
      <h1 style={{fontSize:'clamp(1.6rem,5vw,2rem)', marginBottom:'0.3rem'}}>Winnings</h1>
      <p style={{color:'var(--text-muted)', fontSize:'0.88rem', marginBottom:'2rem'}}>Your prize history and payout status.</p>

      <div style={{
        display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',
        gap:'1rem', marginBottom:'2rem',
      }}>
        {[
          { label:'Total Won', value:`£${total.toFixed(2)}`, color:'var(--accent)'   },
          { label:'Paid Out',  value:`£${paid.toFixed(2)}`,  color:'var(--success)'  },
          { label:'Prizes',    value: results?.length || 0,  color:'var(--accent-2)' },
        ].map(c => (
          <div key={c.label} style={{
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:'10px', padding:'1.1rem 1.25rem',
          }}>
            <div style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.35rem'}}>
              {c.label}
            </div>
            <div style={{fontSize:'clamp(1.3rem,4vw,1.6rem)', fontFamily:'Instrument Serif,serif', color:c.color}}>
              {c.value}
            </div>
          </div>
        ))}
      </div>

      {!results?.length ? (
        <div style={{
          padding:'3rem', textAlign:'center', background:'var(--surface)',
          border:'1px solid var(--border)', borderRadius:'12px', color:'var(--text-muted)', fontSize:'0.9rem',
        }}>
          No winnings yet — keep logging scores each month.
        </div>
      ) : (
        <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
          {(results as any[]).map(r => {
            const b   = badge(r.payment_status)
            const draw = r.draws as any
            return (
              <div key={r.id} style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:'10px', padding:'1.1rem 1.25rem',
              }}>
                <div style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  flexWrap:'wrap', gap:'0.75rem',
                }}>
                  <div style={{display:'flex', alignItems:'center', gap:'0.75rem', flexWrap:'wrap'}}>
                    <span style={{fontSize:'0.82rem', color:'var(--text-muted)'}}>
                      {MONTHS[(draw?.month ?? 1) - 1]} {draw?.year}
                    </span>
                    <span style={{
                      fontSize:'0.75rem', fontWeight:600, color:'var(--accent)',
                      background:'rgba(200,245,90,0.1)', padding:'0.15rem 0.55rem', borderRadius:'4px',
                    }}>{r.match_type}</span>
                  </div>
                  <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
                    <span style={{fontSize:'1.1rem', fontFamily:'Instrument Serif,serif'}}>
                      £{(r.prize_amount || 0).toFixed(2)}
                    </span>
                    <span style={{
                      fontSize:'0.72rem', padding:'0.2rem 0.6rem', borderRadius:'20px',
                      background:b.bg, color:b.color,
                    }}>{r.payment_status}</span>
                  </div>
                </div>
                {r.payment_status === 'pending' && !r.proof_url && (
                  <div style={{marginTop:'0.85rem'}}>
                    <WinnerProofUpload resultId={r.id} />
                  </div>
                )}
                {r.proof_url && r.payment_status === 'pending' && (
                  <p style={{fontSize:'0.78rem', color:'var(--text-muted)', marginTop:'0.6rem'}}>
                    Proof submitted — awaiting admin review.
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
