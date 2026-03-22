'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Target, Award, Heart, Trophy, LogOut, User, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const links = [
  { href:'/dashboard',          label:'Overview',  icon:LayoutDashboard },
  { href:'/dashboard/scores',   label:'My Scores', icon:Target          },
  { href:'/dashboard/draws',    label:'Draws',     icon:Award           },
  { href:'/dashboard/charity',  label:'Charity',   icon:Heart           },
  { href:'/dashboard/winnings', label:'Winnings',  icon:Trophy          },
  { href:'/dashboard/profile',  label:'Profile',   icon:Settings        },
]

export default function DashboardNav() {
  const path   = usePathname()
  const router = useRouter()
  async function logout() {
    const sb = createClient(); await sb.auth.signOut(); router.push('/')
  }
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="dash-sidebar" style={{
        width:'240px', position:'fixed', top:0, left:0, bottom:0,
        background:'var(--surface)', borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column',
      }}>
        <div style={{ padding:'1.5rem 1.5rem 1rem' }}>
          <Link href="/" style={{ fontFamily:'Playfair Display,serif', fontSize:'1.2rem', fontWeight:700, color:'var(--text)', textDecoration:'none', display:'block', marginBottom:'0.75rem' }}>
            PuttFor<span style={{ color:'var(--accent-light)' }}>Good</span>
          </Link>
          <div style={{
            display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.35rem 0.75rem',
            background:'rgba(124,106,255,0.1)', border:'1px solid rgba(124,106,255,0.2)',
            borderRadius:'8px', width:'fit-content',
          }}>
            <User size={11} style={{ color:'var(--accent-light)' }} />
            <span style={{ fontSize:'0.68rem', color:'var(--accent-light)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Subscriber
            </span>
          </div>
        </div>

        <nav style={{ flex:1, padding:'0.5rem 0.75rem' }}>
          {links.map(({ href, label, icon:Icon }) => {
            const active = path === href
            return (
              <Link key={href} href={href} style={{
                display:'flex', alignItems:'center', gap:'0.7rem',
                padding:'0.65rem 0.85rem', borderRadius:'10px',
                marginBottom:'2px', textDecoration:'none',
                color: active ? 'var(--accent-light)' : 'var(--text-muted)',
                background: active ? 'rgba(124,106,255,0.12)' : 'transparent',
                fontSize:'0.88rem', fontWeight: active ? 600 : 400,
                transition:'all 0.15s',
              }}>
                <Icon size={15} style={{ flexShrink:0 }} />{label}
              </Link>
            )
          })}
        </nav>

        <div style={{ padding:'0.75rem', borderTop:'1px solid var(--border)' }}>
          <button onClick={logout} style={{
            display:'flex', alignItems:'center', gap:'0.6rem', width:'100%',
            padding:'0.6rem 0.85rem', background:'none', border:'none',
            color:'var(--text-muted)', cursor:'pointer', fontSize:'0.85rem',
            borderRadius:'8px', fontFamily:'Plus Jakarta Sans,sans-serif',
          }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="dash-topbar" style={{
        display:'none', position:'fixed', top:0, left:0, right:0, zIndex:100,
        height:'60px', background:'var(--surface)', borderBottom:'1px solid var(--border)',
        alignItems:'center', justifyContent:'space-between', padding:'0 1rem',
      }}>
        <Link href="/" style={{ fontFamily:'Playfair Display,serif', fontSize:'1.1rem', fontWeight:700, color:'var(--text)', textDecoration:'none' }}>
          PuttFor<span style={{ color:'var(--accent-light)' }}>Good</span>
        </Link>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <span style={{ fontSize:'0.6rem', color:'var(--accent-light)', border:'1px solid rgba(124,106,255,0.3)', padding:'0.15rem 0.5rem', borderRadius:'5px', textTransform:'uppercase', letterSpacing:'0.06em' }}>
            Subscriber
          </span>
          <button onClick={logout} style={{ background:'none', border:'1px solid var(--border)', borderRadius:'7px', color:'var(--text-muted)', padding:'0.3rem 0.65rem', cursor:'pointer', fontSize:'0.75rem', display:'flex', alignItems:'center', gap:'0.3rem', minHeight:'unset' }}>
            <LogOut size={12} /> Out
          </button>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="dash-bottomnav" style={{
        display:'none', position:'fixed', bottom:0, left:0, right:0, zIndex:100,
        background:'var(--surface)', borderTop:'1px solid var(--border)',
        paddingBottom:'env(safe-area-inset-bottom,0px)',
      }}>
        <div style={{ display:'flex' }}>
          {links.slice(0,5).map(({ href, label, icon:Icon }) => {
            const active = path === href
            return (
              <Link key={href} href={href} style={{
                flex:1, display:'flex', flexDirection:'column', alignItems:'center',
                justifyContent:'center', padding:'0.55rem 0.25rem', textDecoration:'none', gap:'0.2rem',
                color: active ? 'var(--accent-light)' : 'var(--text-dim)',
                borderTop: active ? '2px solid var(--accent)' : '2px solid transparent',
                fontSize:'0.55rem', fontWeight: active ? 700 : 400,
                background: active ? 'rgba(124,106,255,0.05)' : 'transparent',
              }}>
                <Icon size={17} /><span>{label.split(' ')[0]}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      <style>{`
        @media(max-width:768px){
          .dash-sidebar   { display:none !important; }
          .dash-topbar    { display:flex !important; }
          .dash-bottomnav { display:block !important; }
        }
        @media(min-width:769px){
          .dash-topbar    { display:none !important; }
          .dash-bottomnav { display:none !important; }
        }
      `}</style>
    </>
  )
}
