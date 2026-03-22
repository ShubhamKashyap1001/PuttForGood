'use client'
import { motion } from 'framer-motion'

const steps = [
  {
    num: '01', icon: '💳',
    title: 'Subscribe',
    desc: 'Choose monthly (₹999) or yearly (₹8,999). A portion goes to prize pool, rest to your chosen charity.',
    color: 'rgba(124,106,255,0.12)', border: 'rgba(124,106,255,0.25)',
  },
  {
    num: '02', icon: '⛳',
    title: 'Log Scores',
    desc: 'Enter your last 5 Stableford scores (1–45). New scores replace oldest automatically.',
    color: 'rgba(0,217,163,0.08)', border: 'rgba(0,217,163,0.2)',
  },
  {
    num: '03', icon: '🎲',
    title: 'Enter Draw',
    desc: 'Monthly draw — match 3, 4, or 5 numbers to win prizes. Jackpot rolls over if unclaimed.',
    color: 'rgba(245,200,66,0.08)', border: 'rgba(245,200,66,0.2)',
  },
  {
    num: '04', icon: '❤️',
    title: 'Give Back',
    desc: 'Win or lose — your charity receives their cut automatically, every single month.',
    color: 'rgba(255,107,107,0.08)', border: 'rgba(255,107,107,0.2)',
  },
]

export default function HowItWorks() {
  return (
    <section style={{ padding: 'clamp(4rem,8vw,7rem) clamp(1rem,5vw,2rem)', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ marginBottom: 'clamp(2rem,5vw,3.5rem)' }}>
        <p style={{ color: 'var(--accent-light)', fontSize: '0.82rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.75rem' }}>
          Simple by design
        </p>
        <h2 style={{ fontSize: 'clamp(2rem,5vw,3.5rem)' }}>How it works</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: '1.25rem' }}>
        {steps.map((s, i) => (
          <motion.div key={s.num}
            initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.5 }} viewport={{ once: true }}
            style={{
              background: s.color, border: `1px solid ${s.border}`,
              borderRadius: '16px', padding: '2rem',
              position: 'relative',
            }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{s.icon}</div>
            <div style={{
              fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em',
              color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem',
            }}>
              Step {s.num}
            </div>
            <h3 style={{
              fontSize: '1.15rem', marginBottom: '0.75rem',
              fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700,
            }}>{s.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
