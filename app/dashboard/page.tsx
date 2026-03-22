import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'
import { Target, Heart, Trophy, Award, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import SubscribedBanner from './SubscribedBanner'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, charities(name)')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'admin') redirect('/admin')

  const { data: scores } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', user.id)
    .order('played_date', { ascending: false })
    .limit(5)

  const { data: winnings } = await supabase
    .from('draw_results')
    .select('prize_amount, payment_status, match_type')
    .eq('user_id', user.id)

  const { data: lastDraw } = await supabase
    .from('draws')
    .select('id, month, year, draw_numbers, prize_pool_total')
    .eq('status', 'published')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: nextDraw } = await supabase
    .from('draws')
    .select('month, year')
    .eq('status', 'pending')
    .order('year')
    .order('month')
    .limit(1)
    .maybeSingle()

  const totalWon = (winnings || []).reduce((s: number, w: any) => s + (w.prize_amount || 0), 0)
  const MONTHS   = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const isActive = profile?.subscription_status === 'active'
  const charityName = (profile?.charities as any)?.name

  const statCards = [
    {
      label: 'Subscription',
      value: profile?.subscription_status || 'inactive',
      sub: profile?.subscription_plan ? `${profile.subscription_plan} plan` : 'Not subscribed',
      icon: TrendingUp,
      color: isActive ? 'var(--success)' : 'var(--text-muted)',
      border: isActive ? 'rgba(52,211,153,0.2)' : 'var(--border)',
    },
    {
      label: 'Scores Logged',
      value: String(scores?.length || 0),
      sub: 'of 5 draw slots',
      icon: Target,
      color: 'var(--accent)',
      border: 'var(--border)',
    },
    {
      label: 'Charity Give',
      value: `${profile?.charity_percentage || 10}%`,
      sub: charityName || 'No charity selected',
      icon: Heart,
      color: 'var(--accent-2)',
      border: 'var(--border)',
    },
    {
      label: 'Total Won',
      value: `£${totalWon.toFixed(2)}`,
      sub: `${winnings?.length || 0} prizes`,
      icon: Trophy,
      color: 'var(--accent-3)',
      border: 'var(--border)',
    },
  ]

  return (
    <div>
      {/* Subscribed banner - shows after successful payment */}
      <Suspense fallback={null}>
        <SubscribedBanner />
      </Suspense>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 'clamp(1.6rem,5vw,2.2rem)' }}>
            Hey, {profile?.full_name?.split(' ')[0] || 'Golfer'} 👋
          </h1>
          <span style={{
            fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em',
            background: 'rgba(200,245,90,0.1)', border: '1px solid rgba(200,245,90,0.25)',
            color: 'var(--accent)', padding: '0.2rem 0.65rem', borderRadius: '20px',
          }}>
            Subscriber
          </span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {isActive
            ? 'Your scores are entered in the monthly draw.'
            : 'Subscribe to start entering draws and giving to charity.'}
        </p>
      </div>

      {/* Subscribe CTA */}
      {!isActive && (
        <div style={{
          background: 'rgba(200,245,90,0.04)',
          border: '1px solid rgba(200,245,90,0.3)',
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <AlertCircle size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
            <div>
              <p style={{ fontWeight: 600, marginBottom: '0.15rem', fontSize: '0.95rem' }}>No active subscription</p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                From ₹999/month — enter draws, support charity, track scores.
              </p>
            </div>
          </div>
          <Link href="/subscribe" style={{
            background: 'var(--accent)', color: '#0a0a0b',
            padding: '0.65rem 1.5rem', borderRadius: '8px', textDecoration: 'none',
            fontWeight: 700, fontSize: '0.88rem', flexShrink: 0,
          }}>
            Subscribe →
          </Link>
        </div>
      )}

      {/* Stat cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        {statCards.map(c => (
          <div key={c.label} style={{
            background: 'var(--surface)',
            border: `1px solid ${c.border}`,
            borderRadius: '12px',
            padding: '1.25rem 1.4rem',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {c.label}
              </span>
              <c.icon size={14} style={{ color: c.color, opacity: 0.7 }} />
            </div>
            <div style={{
              fontSize: 'clamp(1.1rem,3.5vw,1.5rem)',
              fontFamily: 'Instrument Serif, serif',
              color: c.color,
              marginBottom: '0.2rem',
              textTransform: 'capitalize',
              lineHeight: 1.2,
            }}>
              {c.value}
            </div>
            <div style={{
              fontSize: '0.73rem',
              color: 'var(--text-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {c.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))', gap: '1.25rem' }}>

        {/* My Scores card */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: '14px', padding: '1.5rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target size={15} style={{ color: 'var(--accent)' }} />
              <span style={{ fontWeight: 500, fontSize: '0.95rem' }}>My Scores</span>
            </div>
            <Link href="/dashboard/scores" style={{ fontSize: '0.78rem', color: 'var(--accent)', textDecoration: 'none' }}>
              Manage →
            </Link>
          </div>

          {!scores?.length ? (
            <div style={{
              padding: '1.5rem', textAlign: 'center',
              background: 'var(--surface-2)', borderRadius: '8px',
              border: '1px dashed var(--border)',
            }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>No scores yet</p>
              <Link href="/dashboard/scores" style={{ fontSize: '0.82rem', color: 'var(--accent)', textDecoration: 'none' }}>
                Add your first score →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {scores.map((s: any, i: number) => (
                <div key={s.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.6rem 0.9rem',
                  background: 'var(--surface-2)', borderRadius: '8px',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', width: '16px' }}>
                      #{i + 1}
                    </span>
                    <span style={{
                      fontSize: '1.4rem', fontFamily: 'Instrument Serif, serif',
                      color: 'var(--accent)', lineHeight: 1,
                    }}>
                      {s.score}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(s.played_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Last draw */}
          {lastDraw && (
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '14px', padding: '1.25rem 1.5rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Award size={15} style={{ color: 'var(--accent-2)' }} />
                  <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>Latest Draw</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {MONTHS[(lastDraw.month || 1) - 1]} {lastDraw.year}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                {((lastDraw.draw_numbers as number[]) || []).map((n, i) => (
                  <span key={i} style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: 'var(--accent)', color: '#0a0a0b',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.78rem', fontWeight: 700,
                  }}>{n}</span>
                ))}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Pool: <strong style={{ color: 'var(--accent-2)' }}>
                  £{((lastDraw.prize_pool_total as number) || 0).toFixed(0)}
                </strong>
              </div>
              <Link href="/dashboard/draws" style={{
                display: 'inline-block', marginTop: '0.6rem',
                fontSize: '0.78rem', color: 'var(--accent)', textDecoration: 'none',
              }}>
                All draws →
              </Link>
            </div>
          )}

          {/* Charity */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: '14px', padding: '1.25rem 1.5rem',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Heart size={15} style={{ color: 'var(--accent-2)' }} />
                <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>My Charity</span>
              </div>
              <Link href="/dashboard/charity" style={{ fontSize: '0.78rem', color: 'var(--accent)', textDecoration: 'none' }}>
                Change →
              </Link>
            </div>
            {charityName ? (
              <div>
                <p style={{ fontWeight: 500, marginBottom: '0.2rem', fontSize: '0.92rem' }}>{charityName}</p>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Contributing <strong style={{ color: 'var(--accent-2)' }}>{profile?.charity_percentage}%</strong> monthly
                </p>
              </div>
            ) : (
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                  No charity selected
                </p>
                <Link href="/dashboard/charity" style={{ fontSize: '0.8rem', color: 'var(--accent)', textDecoration: 'none' }}>
                  Choose a charity →
                </Link>
              </div>
            )}
          </div>

          {/* Next draw */}
          {nextDraw && (
            <div style={{
              background: 'rgba(200,245,90,0.04)',
              border: '1px solid rgba(200,245,90,0.15)',
              borderRadius: '14px', padding: '1.1rem 1.5rem',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
                  Next Draw
                </p>
                <p style={{ fontFamily: 'Instrument Serif, serif', fontSize: '1.15rem' }}>
                  {MONTHS[(nextDraw.month || 1) - 1]} {nextDraw.year}
                </p>
              </div>
              <div style={{
                background: 'rgba(200,245,90,0.1)', border: '1px solid rgba(200,245,90,0.2)',
                borderRadius: '8px', padding: '0.4rem 0.75rem',
                fontSize: '0.75rem', color: 'var(--accent)',
              }}>
                {scores?.length || 0}/5 ready
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media(max-width:640px){
          div[style*="repeat(auto-fit, minmax(170px"]{
            grid-template-columns: repeat(2,1fr) !important;
          }
        }
      `}</style>
    </div>
  )
}
