'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function CharityImpact() {
  return (
    <section style={{
      padding: 'clamp(4rem,8vw,7rem) clamp(1rem,5vw,2rem)',
      background: 'linear-gradient(135deg, rgba(0,217,163,0.05) 0%, rgba(124,106,255,0.05) 100%)',
      borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <p style={{ color: 'var(--accent-3)', fontSize: '0.82rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '1rem' }}>
            More than a game
          </p>
          <h2 style={{ fontSize: 'clamp(1.8rem,5vw,3.5rem)', marginBottom: '1.25rem' }}>
            Every round funds<br />something that matters
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 2.5rem', lineHeight: 1.8 }}>
            At least 10% of every subscription goes directly to a charity of your choice.
            Increase it anytime. No admin, no delays — it just happens.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(2rem,6vw,4rem)', flexWrap: 'wrap', marginBottom: '3rem' }}>
            {[
              { value: '₹2.84L+', label: 'Donated to charities' },
              { value: '6',        label: 'Partner NGOs'         },
              { value: '10%+',     label: 'Minimum contribution' },
            ].map(s => (
              <div key={s.label}>
                <div style={{ fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontFamily: 'Playfair Display,serif', fontWeight: 700, color: 'var(--accent-3)' }}>
                  {s.value}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginTop: '0.3rem' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <Link href="/charities" style={{
            display: 'inline-block',
            border: '1px solid rgba(0,217,163,0.4)', color: 'var(--accent-3)',
            padding: '0.8rem 2rem', borderRadius: '12px',
            textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600,
            background: 'rgba(0,217,163,0.06)',
            transition: 'all 0.2s',
          }}>
            Explore our charities →
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
