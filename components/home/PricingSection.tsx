'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Check } from 'lucide-react'

const plans = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: '₹999',
    period: '/month',
    subtext: 'Billed monthly',
    features: [
      '5 Stableford score entries',
      'Monthly draw entry',
      'Charity contribution (10%+)',
      'Winner dashboard',
      'Cancel anytime',
    ],
    href: '/subscribe?plan=monthly',
    highlight: false,
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '₹8,999',
    period: '/year',
    subtext: 'Save ₹2,989 vs monthly',
    save: 'Best Value',
    features: [
      'Everything in Monthly',
      'Priority draw weighting',
      'Annual impact report',
      'Early access to events',
      '2 months effectively free',
    ],
    href: '/subscribe?plan=yearly',
    highlight: true,
  },
]

export default function PricingSection() {
  return (
    <section id="pricing" style={{ padding: 'clamp(4rem,8vw,7rem) clamp(1rem,5vw,2rem)', maxWidth: '860px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 'clamp(2rem,5vw,3.5rem)' }}>
        <p style={{ color: 'var(--accent-light)', fontSize: '0.82rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.75rem' }}>
          Transparent Pricing
        </p>
        <h2 style={{ fontSize: 'clamp(2rem,5vw,3rem)', marginBottom: '0.75rem' }}>
          Simple, honest plans
        </h2>
        <p style={{ color: 'var(--text-muted)' }}>No hidden fees. Cancel anytime.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem' }}>
        {plans.map((p, i) => (
          <motion.div key={p.id}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }} viewport={{ once: true }}
            style={{
              borderRadius: '20px', padding: '2rem',
              position: 'relative', overflow: 'hidden',
              background: p.highlight
                ? 'linear-gradient(135deg, rgba(124,106,255,0.15) 0%, rgba(0,217,163,0.08) 100%)'
                : 'var(--surface)',
              border: p.highlight ? '1px solid rgba(124,106,255,0.4)' : '1px solid var(--border)',
              boxShadow: p.highlight ? '0 0 40px rgba(124,106,255,0.15)' : 'none',
            }}>

            {p.highlight && (
              <div style={{
                position: 'absolute', top: '1.25rem', right: '1.25rem',
                background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-3) 100%)',
                color: '#fff', fontSize: '0.68rem', fontWeight: 800,
                padding: '0.25rem 0.75rem', borderRadius: '20px',
                letterSpacing: '0.06em', textTransform: 'uppercase',
              }}>{p.save}</div>
            )}

            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700 }}>
              {p.name}
            </h3>
            <div style={{ marginBottom: '0.25rem' }}>
              <span style={{
                fontSize: 'clamp(2.2rem,5vw,3rem)',
                fontFamily: 'Playfair Display, serif', fontWeight: 700,
                color: p.highlight ? 'var(--accent-light)' : 'var(--text)',
              }}>{p.price}</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: '0.3rem' }}>{p.period}</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '1.75rem' }}>{p.subtext}</p>

            <ul style={{ listStyle: 'none', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {p.features.map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <Check size={15} style={{ color: p.highlight ? 'var(--accent-3)' : 'var(--accent)', flexShrink: 0, marginTop: '2px' }} />
                  {f}
                </li>
              ))}
            </ul>

            <Link href={p.href} style={{
              display: 'block', textAlign: 'center', padding: '0.85rem',
              borderRadius: '12px', textDecoration: 'none', fontWeight: 700,
              fontSize: '0.95rem', transition: 'all 0.2s',
              ...(p.highlight ? {
                background: 'linear-gradient(135deg, var(--accent) 0%, #9b63ff 100%)',
                color: '#fff',
                boxShadow: '0 0 20px rgba(124,106,255,0.35)',
              } : {
                background: 'var(--surface-3)',
                color: 'var(--text)',
                border: '1px solid var(--border-2)',
              }),
            }}>
              Subscribe Now →
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
