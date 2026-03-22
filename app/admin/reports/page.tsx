import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: draws }, { data: contributions }, { data: winners }, { data: profiles }] = await Promise.all([
    supabase.from('draws').select('month,year,prize_pool_total,status').eq('status','published')
      .order('year',{ascending:false}).order('month',{ascending:false}),
    supabase.from('charity_contributions').select('amount, charities(name)'),
    supabase.from('draw_results').select('match_type,prize_amount,payment_status'),
    supabase.from('profiles').select('subscription_status,subscription_plan,created_at')
      .order('created_at',{ascending:false}).limit(12),
  ])

  const totalPool    = (draws||[]).reduce((s:number,d:any) => s+(d.prize_pool_total||0), 0)
  const totalCharity = (contributions||[]).reduce((s:number,c:any) => s+(c.amount||0), 0)
  const totalPaid    = (winners||[]).filter((w:any) => w.payment_status==='paid')
    .reduce((s:number,w:any) => s+(w.prize_amount||0), 0)

  const charityMap: Record<string,number> = {}
  ;(contributions||[]).forEach((c:any) => {
    const name = (c.charities as any)?.name || 'Unknown'
    charityMap[name] = (charityMap[name]||0) + (c.amount||0)
  })
  const charityRows = Object.entries(charityMap).sort((a,b) => b[1]-a[1])

  const matchMap: Record<string,{count:number;total:number}> = {}
  ;(winners||[]).forEach((w:any) => {
    if (!matchMap[w.match_type]) matchMap[w.match_type] = {count:0, total:0}
    matchMap[w.match_type].count++
    matchMap[w.match_type].total += w.prize_amount||0
  })

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return (
    <div>
      <h1 style={{fontSize:'2rem', marginBottom:'0.3rem'}}>Reports</h1>
      <p style={{color:'var(--text-muted)', fontSize:'0.88rem', marginBottom:'2rem'}}>Platform-wide analytics.</p>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:'1rem',marginBottom:'2.5rem'}}>
        {[
          {label:'Total Prize Pool', value:`£${totalPool.toFixed(0)}`,    color:'var(--accent-2)'},
          {label:'Charity Given',    value:`£${totalCharity.toFixed(0)}`, color:'var(--accent)'  },
          {label:'Prizes Paid',      value:`£${totalPaid.toFixed(0)}`,    color:'var(--success)'  },
          {label:'Draws Published',  value: draws?.length||0,             color:'var(--accent-3)' },
        ].map(s => (
          <div key={s.label} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'10px',padding:'1.1rem 1.25rem'}}>
            <div style={{fontSize:'0.7rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'0.35rem'}}>{s.label}</div>
            <div style={{fontSize:'1.6rem',fontFamily:'Instrument Serif,serif',color:s.color}}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:'1.5rem'}}>
        {/* Draw history */}
        <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'12px',padding:'1.25rem'}}>
          <p style={{fontSize:'0.75rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'1rem'}}>Draw history</p>
          {!draws?.length ? <p style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>No draws yet.</p> : (
            <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
              {draws.slice(0,8).map((d:any,i:number) => (
                <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:'0.85rem',padding:'0.4rem 0',borderBottom:i<7?'1px solid var(--border)':'none'}}>
                  <span style={{color:'var(--text-muted)'}}>{MONTHS[(d.month??1)-1]} {d.year}</span>
                  <span style={{color:'var(--accent-2)',fontFamily:'Instrument Serif,serif'}}>£{(d.prize_pool_total||0).toFixed(0)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Charity totals */}
        <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'12px',padding:'1.25rem'}}>
          <p style={{fontSize:'0.75rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'1rem'}}>Charity totals</p>
          {!charityRows.length ? <p style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>No contributions yet.</p> : (
            <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
              {charityRows.map(([name,amount],i) => (
                <div key={name} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.4rem 0',fontSize:'0.85rem',borderBottom:i<charityRows.length-1?'1px solid var(--border)':'none'}}>
                  <span style={{color:'var(--text-muted)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:'60%'}}>{name}</span>
                  <span style={{color:'var(--accent)',fontFamily:'Instrument Serif,serif'}}>£{amount.toFixed(0)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Draw stats */}
        <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'12px',padding:'1.25rem'}}>
          <p style={{fontSize:'0.75rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'1rem'}}>Match statistics</p>
          {!Object.keys(matchMap).length ? <p style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>No results yet.</p> : (
            <div style={{display:'flex',flexDirection:'column',gap:'0.85rem'}}>
              {[{key:'5-match',color:'var(--accent)'},{key:'4-match',color:'var(--accent-2)'},{key:'3-match',color:'var(--accent-3)'}].map(({key,color}) => {
                const d = matchMap[key]; if (!d) return null
                return (
                  <div key={key}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:'4px'}}>
                      <span style={{fontSize:'0.82rem',color:'var(--text-muted)'}}>{key}</span>
                      <span style={{fontSize:'0.82rem',color}}>{d.count} winner{d.count!==1?'s':''} · £{d.total.toFixed(0)}</span>
                    </div>
                    <div style={{height:'4px',background:'var(--surface-2)',borderRadius:'2px',overflow:'hidden'}}>
                      <div style={{height:'100%',borderRadius:'2px',background:color,width:`${Math.min(100,(d.count/((winners?.length||1)))*100)}%`}} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
