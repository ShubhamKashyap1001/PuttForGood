'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Search, Star } from 'lucide-react'

type Charity = {
  id: string; name: string; description: string | null;
  image_url: string | null; is_featured: boolean; website: string | null;
}

export default function CharitySearchClient({ charities }: { charities: Charity[] }) {
  const [query, setQuery]   = useState('')
  const [filter, setFilter] = useState<'all'|'featured'>('all')

  const filtered = charities.filter(c => {
    const matchQ = !query || c.name.toLowerCase().includes(query.toLowerCase()) ||
                   (c.description || '').toLowerCase().includes(query.toLowerCase())
    const matchF = filter === 'all' || c.is_featured
    return matchQ && matchF
  })

  return (
    <>
      {/* Search + filter bar */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', minWidth: '200px' }}>
          <Search size={15} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <input
            type="text" placeholder="Search charities…"
            value={query} onChange={e => setQuery(e.target.value)}
            style={{
              width: '100%', padding: '0.72rem 1rem 0.72rem 2.5rem',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '12px', color: 'var(--text)', fontSize: '0.9rem',
              outline: 'none', fontFamily: 'Plus Jakarta Sans, sans-serif',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(['all', 'featured'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '0.55rem 1.1rem', borderRadius: '10px',
              border: `1px solid ${filter === f ? 'rgba(124,106,255,0.5)' : 'var(--border)'}`,
              background: filter === f ? 'rgba(124,106,255,0.1)' : 'var(--surface)',
              color: filter === f ? 'var(--accent-light)' : 'var(--text-muted)',
              cursor: 'pointer', fontSize: '0.85rem', fontWeight: filter === f ? 600 : 400,
              transition: 'all 0.15s', minHeight: 'unset',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
            }}>
              {f === 'all' ? 'All' : '⭐ Featured'}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Grid */}
      {!filtered.length ? (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: '16px' }}>
          No charities found for "{query}"
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1.25rem' }}>
          {filtered.map(c => (
            <Link key={c.id} href={`/charities/${c.id}`} style={{ textDecoration: 'none' }}>
              <div style={{
                background: 'var(--surface)',
                border: `1px solid ${c.is_featured ? 'rgba(124,106,255,0.35)' : 'var(--border)'}`,
                borderRadius: '16px', overflow: 'hidden',
                transition: 'all 0.2s', cursor: 'pointer',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,106,255,0.5)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.borderColor = c.is_featured ? 'rgba(124,106,255,0.35)' : 'var(--border)' }}
              >
                {/* Image */}
                <div style={{ height: '130px', background: 'var(--surface-2)', overflow: 'hidden', position: 'relative' }}>
                  {c.image_url ? (
                    <img src={c.image_url} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ fontSize: '2.5rem', opacity: 0.3 }}>❤️</div>
                    </div>
                  )}
                  {c.is_featured && (
                    <span style={{
                      position: 'absolute', top: '10px', left: '10px',
                      background: 'linear-gradient(135deg,var(--accent),var(--accent-3))',
                      color: '#fff', fontSize: '0.65rem', fontWeight: 800,
                      padding: '0.2rem 0.6rem', borderRadius: '6px',
                      display: 'flex', alignItems: 'center', gap: '0.25rem',
                      letterSpacing: '0.04em', textTransform: 'uppercase',
                    }}>
                      <Star size={9} fill="white" /> Featured
                    </span>
                  )}
                </div>
                <div style={{ padding: '1.25rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text)', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>
                    {c.name}
                  </h3>
                  <p style={{
                    fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6,
                    display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>
                    {c.description || 'Supporting a great cause.'}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
