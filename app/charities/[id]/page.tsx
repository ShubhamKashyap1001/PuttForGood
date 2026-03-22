import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { ArrowLeft, ExternalLink, Heart, Users, TrendingUp, Calendar, MapPin } from 'lucide-react'

export default async function CharityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: charity } = await supabase.from('charities').select('*').eq('id', id).single()
  if (!charity) notFound()

  const [{ count: supporters }, { data: contributions }, { data: events }] = await Promise.all([
    supabase.from('profiles').select('*',{count:'exact',head:true}).eq('charity_id',id).eq('subscription_status','active'),
    supabase.from('charity_contributions').select('amount').eq('charity_id',id),
    supabase.from('charity_events').select('*').eq('charity_id',id).eq('is_active',true)
      .gte('event_date', new Date().toISOString().split('T')[0])
      .order('event_date').limit(5),
  ])

  const totalContributed = (contributions||[]).reduce((s:number,c:any) => s+(c.amount||0), 0)

  const stats = [
    { label:'Active Supporters', value:supporters||0,                   icon:Users,      color:'var(--accent-light)' },
    { label:'Total Contributed', value:`₹${totalContributed.toFixed(0)}`, icon:TrendingUp, color:'var(--accent-3)'   },
    { label:'Min Contribution',  value:'10% / mo',                       icon:Heart,      color:'var(--accent-2)'   },
  ]

  return (
    <>
      <Navbar />
      <div style={{ minHeight:'100vh', background:'var(--bg)', paddingTop:'64px' }}>
        {/* Back */}
        <div style={{ padding:'1.25rem 2rem', borderBottom:'1px solid var(--border)', background:'rgba(5,5,8,0.8)', backdropFilter:'blur(12px)' }}>
          <Link href="/charities" style={{ display:'flex', alignItems:'center', gap:'0.4rem', color:'var(--text-muted)', textDecoration:'none', fontSize:'0.85rem', width:'fit-content' }}>
            <ArrowLeft size={15} /> All charities
          </Link>
        </div>

        {/* Hero */}
        {charity.image_url ? (
          <div style={{ height:'clamp(180px,30vw,300px)', overflow:'hidden', position:'relative' }}>
            <img src={charity.image_url} alt={charity.name} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
            <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, var(--bg) 0%, transparent 60%)' }} />
          </div>
        ) : (
          <div style={{ height:'120px', background:'linear-gradient(135deg, rgba(124,106,255,0.15), rgba(0,217,163,0.08))' }} />
        )}

        <div style={{ maxWidth:'800px', margin:'0 auto', padding:'clamp(1.5rem,4vw,2.5rem) clamp(1rem,4vw,2rem) 4rem' }}>
          {charity.is_featured && (
            <span style={{
              display:'inline-flex', alignItems:'center', gap:'0.3rem',
              background:'linear-gradient(135deg,var(--accent),var(--accent-3))',
              color:'#fff', fontSize:'0.68rem', fontWeight:800,
              padding:'0.25rem 0.75rem', borderRadius:'8px', marginBottom:'1rem',
              textTransform:'uppercase', letterSpacing:'0.06em',
            }}>⭐ Featured Charity</span>
          )}

          <h1 style={{ fontSize:'clamp(1.8rem,5vw,3rem)', marginBottom:'1.75rem' }}>{charity.name}</h1>

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
            {stats.map(({ label,value,icon:Icon,color }) => (
              <div key={label} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'14px', padding:'1.1rem 1.25rem' }}>
                <Icon size={16} style={{ color, marginBottom:'0.5rem' }} />
                <div style={{ fontSize:'1.5rem', fontFamily:'Playfair Display,serif', fontWeight:700, color }}>{value}</div>
                <div style={{ fontSize:'0.7rem', color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'0.05em', marginTop:'0.2rem' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Description */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'16px', padding:'1.75rem', marginBottom:'1.25rem' }}>
            <p style={{ color:'var(--text-muted)', lineHeight:1.9, fontSize:'0.95rem', whiteSpace:'pre-wrap' }}>
              {charity.description || 'No description available.'}
            </p>
          </div>

          {/* Website */}
          {charity.website && (
            <a href={charity.website} target="_blank" rel="noopener noreferrer" style={{
              display:'inline-flex', alignItems:'center', gap:'0.4rem',
              color:'var(--accent-light)', textDecoration:'none', fontSize:'0.88rem',
              border:'1px solid rgba(124,106,255,0.3)', padding:'0.55rem 1.1rem',
              borderRadius:'10px', background:'rgba(124,106,255,0.06)', marginBottom:'1.75rem',
            }}>
              <ExternalLink size={13} /> Visit website
            </a>
          )}

          {/* Upcoming Events (GAP 6) */}
          {events && events.length > 0 && (
            <div style={{ marginBottom:'1.75rem' }}>
              <h2 style={{ fontSize:'1.25rem', marginBottom:'1rem' }}>Upcoming Events</h2>
              <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                {events.map((ev:any) => (
                  <div key={ev.id} style={{
                    background:'var(--surface)', border:'1px solid rgba(0,217,163,0.2)',
                    borderRadius:'12px', padding:'1.1rem 1.25rem',
                    display:'flex', gap:'1rem', alignItems:'flex-start',
                  }}>
                    <div style={{
                      background:'rgba(0,217,163,0.1)', borderRadius:'10px',
                      padding:'0.5rem 0.75rem', textAlign:'center', flexShrink:0,
                    }}>
                      <Calendar size={18} style={{ color:'var(--accent-3)' }} />
                    </div>
                    <div>
                      <p style={{ fontWeight:700, marginBottom:'0.25rem', fontSize:'0.95rem' }}>{ev.title}</p>
                      <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:'0.25rem' }}>
                        {new Date(ev.event_date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}
                      </p>
                      {ev.location && (
                        <p style={{ fontSize:'0.78rem', color:'var(--text-dim)', display:'flex', alignItems:'center', gap:'0.25rem' }}>
                          <MapPin size={11} /> {ev.location}
                        </p>
                      )}
                      {ev.description && <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:'0.4rem' }}>{ev.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div style={{
            background:'rgba(124,106,255,0.06)', border:'1px solid rgba(124,106,255,0.2)',
            borderRadius:'16px', padding:'1.75rem',
          }}>
            <p style={{ fontFamily:'Playfair Display,serif', fontSize:'1.3rem', marginBottom:'0.5rem' }}>
              Support {charity.name}
            </p>
            <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginBottom:'1.25rem', lineHeight:1.7 }}>
              Subscribe and choose this charity. At least 10% of your subscription goes directly to them every month — automatically.
            </p>
            <Link href="/subscribe" style={{
              background:'linear-gradient(135deg,var(--accent) 0%,#9b63ff 100%)',
              color:'#fff', padding:'0.75rem 1.75rem',
              borderRadius:'10px', textDecoration:'none', fontWeight:700, fontSize:'0.9rem',
              display:'inline-block', boxShadow:'0 0 20px rgba(124,106,255,0.3)',
            }}>
              Subscribe & Support →
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
