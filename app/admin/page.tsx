import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Users, Dice5, Heart, Award, BarChart3, Shield, TrendingUp, AlertTriangle } from 'lucide-react'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('full_name, role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const [
    { count: totalUsers },
    { count: activeUsers },
    { count: totalDraws },
    { data: winners },
    { count: activeCharities },
    { data: recentUsers },
    { data: pendingWinners },
  ] = await Promise.all([
    supabase.from('profiles').select('*',{count:'exact',head:true}),
    supabase.from('profiles').select('*',{count:'exact',head:true}).eq('subscription_status','active'),
    supabase.from('draws').select('*',{count:'exact',head:true}),
    supabase.from('draw_results').select('prize_amount,payment_status'),
    supabase.from('charities').select('*',{count:'exact',head:true}).eq('is_active',true),
    supabase.from('profiles').select('full_name,email,subscription_status,created_at')
      .order('created_at',{ascending:false}).limit(5),
    supabase.from('draw_results').select('id,payment_status,profiles(full_name),draws(month,year)')
      .eq('payment_status','pending').limit(5),
  ])

  const totalPrizes   = (winners||[]).reduce((s:number,w:any) => s+(w.prize_amount||0), 0)
  const pendingPayout = (winners||[]).filter((w:any) => w.payment_status==='approved')
    .reduce((s:number,w:any) => s+(w.prize_amount||0), 0)
  const pendingCount  = (winners||[]).filter((w:any) => w.payment_status==='pending').length

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const stats = [
    { label:'Total Users',       value:totalUsers||0,                 icon:Users,       color:'var(--accent-3)' },
    { label:'Active Subscribers',value:activeUsers||0,                icon:TrendingUp,  color:'var(--accent)'   },
    { label:'Draws Run',         value:totalDraws||0,                 icon:Dice5,       color:'var(--accent-2)' },
    { label:'Prizes Distributed',value:`£${totalPrizes.toFixed(0)}`,  icon:Award,       color:'var(--success)'  },
    { label:'Pending Payout',    value:`£${pendingPayout.toFixed(0)}`, icon:AlertTriangle, color:'var(--danger)' },
    { label:'Active Charities',  value:activeCharities||0,            icon:Heart,       color:'var(--accent-3)' },
  ]

  const quickActions = [
    { href:'/admin/draws',     label:'Run Monthly Draw', icon:Dice5,  color:'var(--accent)',   bg:'rgba(200,245,90,0.08)',   border:'rgba(200,245,90,0.25)' },
    { href:'/admin/winners',   label:'Verify Winners',   icon:Award,  color:'var(--accent-2)', bg:'rgba(245,166,35,0.08)',   border:'rgba(245,166,35,0.25)' },
    { href:'/admin/users',     label:'Manage Users',     icon:Users,  color:'var(--accent-3)', bg:'rgba(108,143,255,0.08)',  border:'rgba(108,143,255,0.25)' },
    { href:'/admin/charities', label:'Edit Charities',   icon:Heart,  color:'var(--success)',  bg:'rgba(52,211,153,0.08)',   border:'rgba(52,211,153,0.25)' },
    { href:'/admin/reports',   label:'View Reports',     icon:BarChart3, color:'var(--text)', bg:'var(--surface)',          border:'var(--border)' },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{marginBottom:'2.5rem'}}>
        <div style={{display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'0.5rem'}}>
          <h1 style={{fontSize:'clamp(1.7rem,5vw,2.2rem)'}}>
            Admin Panel
          </h1>
          <span style={{
            display:'inline-flex', alignItems:'center', gap:'0.35rem',
            background:'rgba(108,143,255,0.12)', border:'1px solid rgba(108,143,255,0.35)',
            color:'var(--accent-3)', fontSize:'0.68rem', fontWeight:700,
            padding:'0.2rem 0.65rem', borderRadius:'20px', textTransform:'uppercase', letterSpacing:'0.06em',
            flexShrink:0,
          }}>
            <Shield size={10} /> Administrator
          </span>
        </div>
        <p style={{color:'var(--text-muted)', fontSize:'0.9rem'}}>
          Welcome back, {profile?.full_name?.split(' ')[0] || 'Admin'}. Platform overview below.
        </p>
      </div>

      {/* Alert: pending winners */}
      {pendingCount > 0 && (
        <div style={{
          background:'rgba(255,77,77,0.06)', border:'1px solid rgba(255,77,77,0.25)',
          borderRadius:'12px', padding:'1rem 1.25rem', marginBottom:'2rem',
          display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap',
        }}>
          <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
            <AlertTriangle size={16} style={{color:'var(--danger)', flexShrink:0}} />
            <p style={{fontSize:'0.88rem'}}>
              <strong style={{color:'var(--danger)'}}>{pendingCount} winner{pendingCount!==1?'s':''}</strong>
              {' '}awaiting proof verification
            </p>
          </div>
          <Link href="/admin/winners" style={{
            background:'var(--danger)', color:'#fff', padding:'0.45rem 1rem',
            borderRadius:'6px', textDecoration:'none', fontSize:'0.82rem', fontWeight:700, flexShrink:0,
          }}>
            Review Now →
          </Link>
        </div>
      )}

      {/* Stats grid */}
      <div style={{
        display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(155px,1fr))',
        gap:'1rem', marginBottom:'2.5rem',
      }}>
        {stats.map(s => (
          <div key={s.label} style={{
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:'12px', padding:'1.25rem',
          }}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.75rem'}}>
              <span style={{fontSize:'0.7rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em'}}>
                {s.label}
              </span>
              <s.icon size={14} style={{color:s.color, opacity:0.8}} />
            </div>
            <div style={{fontSize:'1.8rem', fontFamily:'Instrument Serif,serif', color:s.color}}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{marginBottom:'2.5rem'}}>
        <p style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.85rem'}}>
          Quick actions
        </p>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:'0.75rem'}}>
          {quickActions.map(a => (
            <Link key={a.href} href={a.href} style={{
              display:'flex', alignItems:'center', gap:'0.65rem',
              padding:'0.85rem 1rem', background:a.bg,
              border:`1px solid ${a.border}`, borderRadius:'10px',
              textDecoration:'none', color:a.color, fontSize:'0.88rem', fontWeight:500,
              transition:'transform 0.15s',
            }}>
              <a.icon size={16} /> {a.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom 2-col */}
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:'1.5rem'}}>

        {/* Recent signups */}
        <div style={{
          background:'var(--surface)', border:'1px solid var(--border)',
          borderRadius:'14px', padding:'1.5rem',
        }}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem'}}>
            <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
              <Users size={15} style={{color:'var(--accent-3)'}} />
              <span style={{fontWeight:500, fontSize:'0.95rem'}}>Recent Signups</span>
            </div>
            <Link href="/admin/users" style={{fontSize:'0.78rem', color:'var(--accent)', textDecoration:'none'}}>
              All users →
            </Link>
          </div>
          {!recentUsers?.length ? (
            <p style={{color:'var(--text-muted)', fontSize:'0.85rem'}}>No users yet.</p>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
              {recentUsers.map((u:any) => (
                <div key={u.email} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'0.6rem 0.85rem', background:'var(--surface-2)',
                  borderRadius:'8px', border:'1px solid var(--border)',
                }}>
                  <div style={{minWidth:0}}>
                    <p style={{fontSize:'0.85rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{u.full_name || 'Unknown'}</p>
                    <p style={{fontSize:'0.72rem', color:'var(--text-muted)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{u.email}</p>
                  </div>
                  <span style={{
                    fontSize:'0.68rem', fontWeight:600, padding:'0.15rem 0.5rem', borderRadius:'4px', flexShrink:0, marginLeft:'0.5rem',
                    background: u.subscription_status==='active' ? 'rgba(52,211,153,0.1)' : 'rgba(255,255,255,0.05)',
                    color: u.subscription_status==='active' ? 'var(--success)' : 'var(--text-muted)',
                  }}>{u.subscription_status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending verifications */}
        <div style={{
          background:'var(--surface)', border:'1px solid var(--border)',
          borderRadius:'14px', padding:'1.5rem',
        }}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem'}}>
            <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
              <Award size={15} style={{color:'var(--accent-2)'}} />
              <span style={{fontWeight:500, fontSize:'0.95rem'}}>Pending Verifications</span>
            </div>
            <Link href="/admin/winners" style={{fontSize:'0.78rem', color:'var(--accent)', textDecoration:'none'}}>
              All winners →
            </Link>
          </div>
          {!pendingWinners?.length ? (
            <div style={{
              padding:'2rem', textAlign:'center', background:'var(--surface-2)',
              borderRadius:'8px', border:'1px dashed var(--border)',
            }}>
              <p style={{color:'var(--text-muted)', fontSize:'0.85rem'}}>No pending verifications 🎉</p>
            </div>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
              {(pendingWinners as any[]).map((w:any) => (
                <div key={w.id} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'0.6rem 0.85rem', background:'rgba(245,166,35,0.05)',
                  borderRadius:'8px', border:'1px solid rgba(245,166,35,0.2)',
                }}>
                  <div>
                    <p style={{fontSize:'0.85rem'}}>{w.profiles?.full_name || '—'}</p>
                    <p style={{fontSize:'0.72rem', color:'var(--text-muted)'}}>
                      {MONTHS[(w.draws?.month||1)-1]} {w.draws?.year}
                    </p>
                  </div>
                  <Link href="/admin/winners" style={{
                    fontSize:'0.75rem', color:'var(--accent-2)', textDecoration:'none',
                    border:'1px solid rgba(245,166,35,0.3)', padding:'0.2rem 0.55rem', borderRadius:'4px',
                  }}>Review</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
