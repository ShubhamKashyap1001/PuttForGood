import { createClient } from '@/lib/supabase/server'
import WinnersClient from './WinnersClient'

export default async function WinnersPage() {
  const supabase = await createClient()

  const { data: winners } = await supabase
    .from('draw_results')
    .select('*, profiles(full_name, email), draws(month, year)')
    .order('created_at', { ascending: false })

  const w = (winners || []) as any[]
  const stats = [
    { label: 'Total Winners', value: w.length,                                        color: 'var(--accent-3)' },
    { label: 'Pending',       value: w.filter(x => x.payment_status === 'pending').length,  color: 'var(--text-muted)' },
    { label: 'Approved',      value: w.filter(x => x.payment_status === 'approved').length, color: 'var(--accent)'   },
    { label: 'Paid Out',      value: w.filter(x => x.payment_status === 'paid').length,     color: 'var(--success)'  },
  ]

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>Winners</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.75rem' }}>
        Verify proof submissions and mark payouts.
      </p>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px,1fr))',
        gap: '1rem', marginBottom: '2rem',
      }}>
        {stats.map(s => (
          <div key={s.label} style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: '10px', padding: '1rem 1.25rem',
          }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
              {s.label}
            </div>
            <div style={{ fontSize: '1.6rem', fontFamily: 'Instrument Serif, serif', color: s.color }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <WinnersClient winners={w} />
    </div>
  )
}
