import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DrawCard from '@/components/draws/DrawCard'
import { Award, Calendar, TrendingUp } from 'lucide-react'

export default async function DrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: draws }, { data: myResults }, { count: totalDraws }, { data: nextDraw }] = await Promise.all([
    supabase.from('draws').select('*').eq('status','published')
      .order('year',{ascending:false}).order('month',{ascending:false}),
    supabase.from('draw_results').select('draw_id,match_type,prize_amount,payment_status').eq('user_id',user.id),
    supabase.from('draws').select('*',{count:'exact',head:true}).eq('status','published'),
    supabase.from('draws').select('month,year').eq('status','pending')
      .order('year').order('month').limit(1).maybeSingle(),
  ])

  const resultsByDraw = (myResults||[]).reduce((acc:any,r:any) => { acc[r.draw_id]=r; return acc }, {})
  const totalWins    = (myResults||[]).length
  const totalWon     = (myResults||[]).reduce((s:number,r:any) => s+(r.prize_amount||0), 0)
  const MONTHS       = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const stats = [
    { label:'Draws Entered',    value: totalDraws || 0,         icon: Award,     color:'var(--accent-light)' },
    { label:'Times Won',        value: totalWins,                icon: TrendingUp,color:'var(--accent-3)'   },
    { label:'Total Prize Won',  value:`₹${totalWon.toFixed(0)}`, icon: Award,     color:'var(--gold)'       },
  ]

  return (
    <div>
      {/* Header */}
      <h1 style={{ fontSize:'clamp(1.6rem,5vw,2rem)', marginBottom:'0.3rem' }}>Draw History</h1>
      <p style={{ color:'var(--text-muted)', fontSize:'0.88rem', marginBottom:'1.75rem' }}>
        Monthly draws — match 3, 4, or 5 of your scores to win prizes.
      </p>

      {/* Participation Summary (PRD Section 10) */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:'1rem', marginBottom:'1.75rem' }}>
        {stats.map(s => (
          <div key={s.label} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'12px', padding:'1.1rem 1.25rem' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem' }}>
              <span style={{ fontSize:'0.68rem', color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'0.06em' }}>{s.label}</span>
              <s.icon size={13} style={{ color:s.color, opacity:0.7 }} />
            </div>
            <div style={{ fontSize:'1.5rem', fontFamily:'Playfair Display,serif', fontWeight:700, color:s.color }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Next draw */}
      {nextDraw && (
        <div style={{
          background:'rgba(124,106,255,0.06)', border:'1px solid rgba(124,106,255,0.2)',
          borderRadius:'12px', padding:'1rem 1.25rem', marginBottom:'1.75rem',
          display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap',
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.65rem' }}>
            <Calendar size={16} style={{ color:'var(--accent-light)' }} />
            <div>
              <p style={{ fontSize:'0.78rem', color:'var(--text-dim)', marginBottom:'0.1rem' }}>Next Draw</p>
              <p style={{ fontWeight:700, color:'var(--accent-light)' }}>{MONTHS[(nextDraw.month||1)-1]} {nextDraw.year}</p>
            </div>
          </div>
          <span style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Results published after month end</span>
        </div>
      )}

      {/* Draw list */}
      {!draws?.length ? (
        <div style={{ padding:'3rem', textAlign:'center', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'16px', color:'var(--text-muted)' }}>
          No draws published yet. Check back at the end of the month.
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {draws.map((d:any) => (
            <DrawCard key={d.id} draw={d} myResult={resultsByDraw[d.id]||null} monthLabel={MONTHS[d.month-1]} />
          ))}
        </div>
      )}
    </div>
  )
}
