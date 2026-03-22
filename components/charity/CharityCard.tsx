'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'

type Charity = {
  id: string
  name: string
  description: string
  image_url: string | null
  is_featured: boolean
}

export default function CharityCard({
  charity,
  featured = false,
}: {
  charity: Charity
  featured?: boolean
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
    >
      <Link href={`/charities/${charity.id}`} style={{ textDecoration: 'none' }}>
        <div style={{
          background: 'var(--surface)',
          border: `1px solid ${featured ? 'rgba(200,245,90,0.25)' : 'var(--border)'}`,
          borderRadius: '12px',
          overflow: 'hidden',
          height: '100%',
          transition: 'border-color 0.2s',
        }}>
          {/* Image area */}
          <div style={{
            height: featured ? '160px' : '120px',
            background: 'var(--surface-2)',
            overflow: 'hidden',
            position: 'relative',
          }}>
            {charity.image_url ? (
              <img
                src={charity.image_url}
                alt={charity.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              // placeholder pattern
              <div style={{
                width: '100%',
                height: '100%',
                background: 'repeating-linear-gradient(45deg, var(--surface-2) 0px, var(--surface-2) 10px, var(--bg) 10px, var(--bg) 20px)',
                opacity: 0.5,
              }} />
            )}

            {featured && (
              <span style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                background: 'var(--accent)',
                color: '#0a0a0b',
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '0.2rem 0.55rem',
                borderRadius: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}>
                Featured
              </span>
            )}
          </div>

          {/* Content */}
          <div style={{ padding: '1.25rem' }}>
            <h3 style={{
              fontSize: '1rem',
              fontWeight: 500,
              color: 'var(--text)',
              marginBottom: '0.5rem',
              lineHeight: 1.3,
            }}>
              {charity.name}
            </h3>
            <p style={{
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {charity.description || 'Supporting a great cause.'}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}