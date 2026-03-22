'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Users, Dice5, Heart, Award, BarChart3, LogOut, Shield } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const links = [
  { href:'/admin',           label:'Overview',  icon:LayoutDashboard },
  { href:'/admin/users',     label:'Users',     icon:Users           },
  { href:'/admin/draws',     label:'Draws',     icon:Dice5           },
  { href:'/admin/charities', label:'Charities', icon:Heart           },
  { href:'/admin/winners',   label:'Winners',   icon:Award           },
  { href:'/admin/reports',   label:'Reports',   icon:BarChart3       },
]

export default function AdminNav() {
  const path   = usePathname()
  const router = useRouter()
  async function logout() {
    const sb = createClient(); await sb.auth.signOut(); router.push('/')
  }
  return (
    <>
      <aside className="admin-sidebar" style={{
        width:'240px', position:'fixed', top:0, left:0, bottom:0,
        background:'#090912', borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column',
      }}>
        <div style={{ padding:'1.5rem 1.5rem 1rem' }}>
          <Link href="/" style={{ fontFamily:'Playfair Display,serif', fontSize:'1.2rem', fontWeight:700, color:'var(--text)', textDecoration:'none', display:'block', marginBottom:'0.75rem' }}>
            PuttFor<span style={{ color:'var(--accent-light)' }}>Good</span>
          </Link>
          <div style={{
            display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.35rem 0.75rem',
            background:'rgba(124,106,255,0.15)', border:'1px solid rgba(124,106,255,0.3)',
            borderRadius:'8px', width:'fit-content',
          }}>
            <Shield size={10} style={{ color:'var(--accent-light)' }} />
            <span style={{ fontSize:'0.65rem', color:'var(--accent-light)', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.08em' }}>
              Admin Panel
            </span>
          </div>
        </div>

        <nav style={{ flex:1, padding:'0.5rem 0.75rem' }}>
          {links.map(({ href, label, icon:Icon }) => {
            const active = path === href || (href !== '/admin' && path.startsWith(href))
            return (
              <Link key={href} href={href} style={{
                display:'flex', alignItems:'center', gap:'0.7rem',
                padding:'0.65rem 0.85rem', borderRadius:'10px',
                marginBottom:'2px', textDecoration:'none',
                color: active ? 'var(--accent-light)' : 'var(--text-muted)',
                background: active ? 'rgba(124,106,255,0.15)' : 'transparent',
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
      <div className="admin-topbar" style={{
        display:'none', position:'fixed', top:0, left:0, right:0, zIndex:100,
        height:'56px', background:'#090912', borderBottom:'1px solid var(--border)',
        alignItems:'center', padding:'0 1rem', gap:'0.5rem',
      }}>
        <span style={{ fontFamily:'Playfair Display,serif', fontSize:'1.1rem', fontWeight:700, flex:1, color:'var(--text)' }}>
          PuttForGood
        </span>
        <span style={{ fontSize:'0.6rem', color:'var(--accent-light)', border:'1px solid rgba(124,106,255,0.35)', padding:'0.15rem 0.55rem', borderRadius:'5px', textTransform:'uppercase', letterSpacing:'0.08em', display:'flex', alignItems:'center', gap:'0.25rem' }}>
          <Shield size={9} /> Admin
        </span>
        <button onClick={logout} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', padding:'0.25rem', minHeight:'unset' }}>
          <LogOut size={15} />
        </button>
      </div>

      {/* Mobile bottom nav */}
      <nav className="admin-bottomnav" style={{
        display:'none', position:'fixed', bottom:0, left:0, right:0, zIndex:100,
        background:'#090912', borderTop:'1px solid var(--border)',
        paddingBottom:'env(safe-area-inset-bottom,0px)', overflowX:'auto',
      }}>
        <div style={{ display:'flex', minWidth:'max-content', width:'100%' }}>
          {links.map(({ href, label, icon:Icon }) => {
            const active = path === href || (href !== '/admin' && path.startsWith(href))
            return (
              <Link key={href} href={href} style={{
                flex:'1 0 auto', display:'flex', flexDirection:'column', alignItems:'center',
                justifyContent:'center', padding:'0.5rem 0.75rem', textDecoration:'none', gap:'0.15rem',
                color: active ? 'var(--accent-light)' : 'var(--text-dim)',
                borderTop: active ? '2px solid var(--accent)' : '2px solid transparent',
                fontSize:'0.55rem', fontWeight: active ? 700 : 400, whiteSpace:'nowrap',
                background: active ? 'rgba(124,106,255,0.08)' : 'transparent',
              }}>
                <Icon size={16} /><span>{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      <style>{`
        @media(max-width:768px){
          .admin-sidebar   { display:none !important; }
          .admin-topbar    { display:flex !important; }
          .admin-bottomnav { display:block !important; }
        }
        @media(min-width:769px){
          .admin-topbar    { display:none !important; }
          .admin-bottomnav { display:none !important; }
        }
      `}</style>
    </>
  )
}
