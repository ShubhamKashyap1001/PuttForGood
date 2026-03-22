'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function HeroSection() {
  return (
    <section style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      padding: 'clamp(5rem,10vw,8rem) clamp(1rem,5vw,2rem) 4rem',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Animated orbs */}
      <div style={{
        position: 'absolute', top: '15%', left: '60%',
        width: '500px', height: '500px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,106,255,0.12) 0%, transparent 70%)',
        pointerEvents: 'none', animation: 'float 8s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', bottom: '20%', left: '5%',
        width: '300px', height: '300px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,217,163,0.08) 0%, transparent 70%)',
        pointerEvents: 'none', animation: 'float 10s ease-in-out infinite reverse',
      }} />

      <div style={{ maxWidth: '1100px', margin: '0 auto', width: '100%', position: 'relative' }}>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>

          {/* Tag */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(124,106,255,0.1)', border: '1px solid rgba(124,106,255,0.25)',
            borderRadius: '20px', padding: '0.35rem 1rem', marginBottom: '2rem',
          }}>
            <div style={{
              width: '6px', height: '6px', borderRadius: '50%',
              background: 'var(--accent-3)', flexShrink: 0,
            }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--accent-light)', fontWeight: 600, letterSpacing: '0.04em' }}>
              India's Golf Charity Platform — Now Live
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(2.8rem,8vw,6.5rem)',
            marginBottom: '1.5rem', lineHeight: 1.05,
            letterSpacing: '-0.03em',
          }}>
            Golf that<br />
            <span style={{
              background: 'linear-gradient(135deg, var(--accent-light) 0%, var(--accent-3) 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              gives back.
            </span>
          </h1>

          <p style={{
            fontSize: 'clamp(1rem,2.5vw,1.25rem)', color: 'var(--text-muted)',
            maxWidth: '560px', marginBottom: '2.5rem', lineHeight: 1.8, fontWeight: 400,
          }}>
            Log your Stableford scores. Win monthly prize draws. Support a charity
            you love — every month, automatically. Play golf with purpose.
          </p>

          {/* CTAs */}
          <div className="hero-ctas" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '4rem' }}>
            <Link href="/subscribe" className="btn-primary" style={{
              padding: '0.9rem 2.5rem', borderRadius: '12px',
              textDecoration: 'none', display: 'inline-block', textAlign: 'center',
              fontSize: '1rem', fontWeight: 700,
              background: 'linear-gradient(135deg, var(--accent) 0%, #9b63ff 100%)',
              color: '#fff',
              boxShadow: '0 0 30px rgba(124,106,255,0.4)',
            }}>
              Start Playing →
            </Link>
            <Link href="/charities" style={{
              padding: '0.9rem 2rem', borderRadius: '12px',
              textDecoration: 'none', display: 'inline-block', textAlign: 'center',
              fontSize: '1rem', fontWeight: 600, color: 'var(--text)',
              border: '1px solid var(--border-2)',
              background: 'var(--surface)',
            }}>
              View Charities
            </Link>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            style={{
              display: 'flex', gap: 'clamp(1.5rem,5vw,3rem)',
              borderTop: '1px solid var(--border)', paddingTop: '2rem', flexWrap: 'wrap',
            }}
          >
            {[
              { label: 'Prize Pool This Month', value: '₹42,000' },
              { label: 'Charity Partners',       value: '12+'     },
              { label: 'Active Players',         value: '840+'    },
            ].map(s => (
              <div key={s.label}>
                <div style={{
                  fontSize: 'clamp(1.6rem,4vw,2.4rem)',
                  fontFamily: 'Playfair Display, serif',
                  fontWeight: 700, color: 'var(--accent-light)',
                  letterSpacing: '-0.02em',
                }}>{s.value}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>{s.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }
        @media(max-width:640px){
          .hero-ctas { flex-direction:column; }
          .hero-ctas a { width:100%; box-sizing:border-box; }
        }
      `}</style>
    </section>
  )
}
