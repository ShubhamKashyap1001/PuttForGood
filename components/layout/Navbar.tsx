'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: '64px',
        borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
        background: scrolled ? 'rgba(5,5,8,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 2rem',
        transition: 'all 0.3s',
      }}>
        {/* Logo */}
        <Link href="/" style={{
          textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.6rem',
        }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-3) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(124,106,255,0.4)',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="4" fill="white"/>
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '1.3rem', fontWeight: 700, color: 'var(--text)',
          }}>
            PuttFor<span style={{ color: 'var(--accent-light)' }}>Good</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {[
            { href: '/charities', label: 'Charities' },
            { href: '/donate', label: 'Donate' },
          ].map(l => (
            <Link key={l.href} href={l.href} style={{
              color: 'var(--text-muted)', textDecoration: 'none',
              fontSize: '0.9rem', fontWeight: 500,
              padding: '0.5rem 0.9rem', borderRadius: '8px',
              transition: 'color 0.15s, background 0.15s',
            }}
              onMouseEnter={e => { (e.target as HTMLElement).style.color = 'var(--text)'; (e.target as HTMLElement).style.background = 'var(--surface)' }}
              onMouseLeave={e => { (e.target as HTMLElement).style.color = 'var(--text-muted)'; (e.target as HTMLElement).style.background = 'transparent' }}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/login" style={{
            color: 'var(--text-muted)', textDecoration: 'none',
            fontSize: '0.9rem', fontWeight: 500,
            padding: '0.5rem 0.9rem', borderRadius: '8px',
          }}>
            Sign In
          </Link>
          <Link href="/subscribe" style={{
            background: 'linear-gradient(135deg, var(--accent) 0%, #9b63ff 100%)',
            color: '#fff', padding: '0.55rem 1.25rem',
            borderRadius: '10px', textDecoration: 'none',
            fontSize: '0.9rem', fontWeight: 700,
            boxShadow: '0 0 20px rgba(124,106,255,0.35)',
            transition: 'all 0.2s',
          }}>
            Get Started →
          </Link>
        </div>

        {/* Hamburger */}
        <button className="nav-mobile-btn" onClick={() => setOpen(!open)}
          aria-label="Menu" style={{
            display: 'none', background: 'var(--surface)',
            border: '1px solid var(--border)', borderRadius: '8px',
            padding: '0.4rem', color: 'var(--text)', cursor: 'pointer',
            alignItems: 'center', justifyContent: 'center',
            width: '40px', height: '40px', minHeight: 'unset',
          }}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* Backdrop */}
      {open && (
        <div onClick={() => setOpen(false)} style={{
          position: 'fixed', inset: 0, zIndex: 98,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
        }} />
      )}

      {/* Mobile Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: '300px',
        zIndex: 99, background: 'var(--surface)',
        borderLeft: '1px solid var(--border)',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 1.5rem', height: '64px', borderBottom: '1px solid var(--border)',
        }}>
          <span style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', fontWeight: 700 }}>
            PuttFor<span style={{ color: 'var(--accent-light)' }}>Good</span>
          </span>
          <button onClick={() => setOpen(false)} style={{
            background: 'none', border: 'none', color: 'var(--text-muted)',
            cursor: 'pointer', minHeight: 'unset', padding: '0.25rem',
          }}>
            <X size={20} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '1.5rem' }}>
          {[
            { href: '/', label: 'Home' },
            { href: '/charities', label: 'Charities' },
            { href: '/donate', label: 'Donate' },
            { href: '/dashboard', label: 'My Dashboard' },
          ].map(l => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} style={{
              display: 'block', padding: '0.9rem 1rem',
              fontSize: '1rem', color: 'var(--text-muted)', textDecoration: 'none',
              borderBottom: '1px solid var(--border)',
              fontWeight: 500,
            }}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Link href="/login" onClick={() => setOpen(false)} style={{
            display: 'block', textAlign: 'center', padding: '0.8rem',
            borderRadius: '10px', border: '1px solid var(--border)',
            color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600,
          }}>
            Sign In
          </Link>
          <Link href="/subscribe" onClick={() => setOpen(false)} style={{
            display: 'block', textAlign: 'center', padding: '0.8rem',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--accent) 0%, #9b63ff 100%)',
            color: '#fff', textDecoration: 'none', fontWeight: 700,
            boxShadow: '0 0 20px rgba(124,106,255,0.3)',
          }}>
            Get Started →
          </Link>
        </div>
      </div>

      <style>{`
        @media(max-width:768px){
          .nav-desktop    { display:none !important; }
          .nav-mobile-btn { display:flex !important; }
        }
      `}</style>
    </>
  )
}
