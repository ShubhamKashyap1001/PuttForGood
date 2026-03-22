'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Star } from 'lucide-react'

type Charity = {
  id: string; name: string; description: string | null
  image_url: string | null; website: string | null; is_featured: boolean; is_active: boolean
}

export default function AdminCharityManager({ charities }: { charities: Charity[] }) {
  const router  = useRouter()
  const [adding, setAdding]   = useState(false)
  const [loading, setLoading] = useState<string | null>(null)
  const [form, setForm]       = useState({ name:'', description:'', website:'', image_url:'' })
  const [error, setError]     = useState('')

  async function add() {
    if (!form.name.trim()) { setError('Name required'); return }
    setLoading('add'); setError('')
    const res  = await fetch('/api/charities', {
      method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) setError(data.error || 'Failed')
    else { setAdding(false); setForm({ name:'', description:'', website:'', image_url:'' }); router.refresh() }
    setLoading(null)
  }

  async function toggle(id: string, field: string, val: boolean) {
    setLoading(`${id}-${field}`)
    await fetch('/api/charities', {
      method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id, [field]: !val }),
    })
    setLoading(null)
    router.refresh()
  }

  async function remove(id: string) {
    if (!confirm('Delete this charity?')) return
    setLoading(`${id}-del`)
    await fetch(`/api/charities?id=${id}`, { method:'DELETE' })
    setLoading(null)
    router.refresh()
  }

  const inputStyle: React.CSSProperties = {
    width:'100%', padding:'0.65rem 0.9rem',
    background:'var(--surface-2)', border:'1px solid var(--border)',
    borderRadius:'7px', color:'var(--text)', fontSize:'0.9rem', outline:'none',
  }

  return (
    <div>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem'}}>
        <p style={{fontSize:'0.82rem', color:'var(--text-muted)'}}>
          {charities.length} charities listed
        </p>
        <button onClick={() => setAdding(!adding)} style={{
          display:'flex', alignItems:'center', gap:'0.4rem',
          background:'var(--accent)', color:'#0a0a0b',
          border:'none', borderRadius:'7px', padding:'0.55rem 1rem',
          cursor:'pointer', fontWeight:700, fontSize:'0.85rem',
        }}>
          <Plus size={15} /> Add Charity
        </button>
      </div>

      {adding && (
        <div style={{
          background:'var(--surface)', border:'1px solid var(--accent)',
          borderRadius:'12px', padding:'1.5rem', marginBottom:'1.5rem',
        }}>
          <h3 style={{fontSize:'1rem', marginBottom:'1.25rem'}}>New Charity</h3>
          {error && <p style={{color:'var(--danger)', fontSize:'0.82rem', marginBottom:'0.75rem'}}>{error}</p>}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem', marginBottom:'0.75rem'}}>
            <div>
              <label style={{fontSize:'0.78rem', color:'var(--text-muted)', display:'block', marginBottom:'0.3rem'}}>Name *</label>
              <input style={inputStyle} value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))} placeholder="Charity name" />
            </div>
            <div>
              <label style={{fontSize:'0.78rem', color:'var(--text-muted)', display:'block', marginBottom:'0.3rem'}}>Website</label>
              <input style={inputStyle} value={form.website} onChange={e => setForm(f => ({...f, website:e.target.value}))} placeholder="https://…" />
            </div>
          </div>
          <div style={{marginBottom:'0.75rem'}}>
            <label style={{fontSize:'0.78rem', color:'var(--text-muted)', display:'block', marginBottom:'0.3rem'}}>Description</label>
            <textarea style={{...inputStyle, height:'80px', resize:'vertical'}}
              value={form.description} onChange={e => setForm(f => ({...f, description:e.target.value}))}
              placeholder="Short description…" />
          </div>
          <div style={{marginBottom:'1.25rem'}}>
            <label style={{fontSize:'0.78rem', color:'var(--text-muted)', display:'block', marginBottom:'0.3rem'}}>Image URL</label>
            <input style={inputStyle} value={form.image_url} onChange={e => setForm(f => ({...f, image_url:e.target.value}))} placeholder="https://…" />
          </div>
          <div style={{display:'flex', gap:'0.75rem'}}>
            <button onClick={add} disabled={loading === 'add'} style={{
              background:'var(--accent)', color:'#0a0a0b', border:'none', borderRadius:'7px',
              padding:'0.6rem 1.25rem', fontWeight:700, cursor:'pointer', fontSize:'0.88rem',
            }}>{loading === 'add' ? 'Saving…' : 'Save Charity'}</button>
            <button onClick={() => setAdding(false)} style={{
              background:'none', border:'1px solid var(--border)', borderRadius:'7px',
              color:'var(--text-muted)', padding:'0.6rem 1.25rem', cursor:'pointer', fontSize:'0.88rem',
            }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
        {charities.map(c => (
          <div key={c.id} style={{
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:'10px', padding:'1.1rem 1.25rem',
            display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem',
            opacity: c.is_active ? 1 : 0.5,
          }}>
            <div style={{flex:1, minWidth:0}}>
              <div style={{display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.2rem'}}>
                <span style={{fontWeight:500, fontSize:'0.95rem'}}>{c.name}</span>
                {c.is_featured && <Star size={13} style={{color:'var(--accent)', fill:'var(--accent)', flexShrink:0}} />}
                {!c.is_active && <span style={{fontSize:'0.7rem', color:'var(--danger)', border:'1px solid var(--danger)', padding:'0.1rem 0.4rem', borderRadius:'3px'}}>inactive</span>}
              </div>
              <p style={{fontSize:'0.78rem', color:'var(--text-muted)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                {c.description || 'No description'}
              </p>
            </div>
            <div style={{display:'flex', gap:'0.4rem', flexShrink:0}}>
              <button onClick={() => toggle(c.id, 'is_featured', c.is_featured)}
                disabled={!!loading} title={c.is_featured ? 'Unfeature' : 'Feature'}
                style={{
                  background:'none', border:`1px solid ${c.is_featured ? 'var(--accent)' : 'var(--border)'}`,
                  color: c.is_featured ? 'var(--accent)' : 'var(--text-muted)',
                  borderRadius:'5px', padding:'0.25rem 0.55rem', cursor:'pointer', fontSize:'0.75rem',
                }}>
                {c.is_featured ? '★ Featured' : '☆ Feature'}
              </button>
              <button onClick={() => toggle(c.id, 'is_active', c.is_active)}
                disabled={!!loading}
                style={{
                  background:'none', border:'1px solid var(--border)',
                  color:'var(--text-muted)', borderRadius:'5px',
                  padding:'0.25rem 0.55rem', cursor:'pointer', fontSize:'0.75rem',
                }}>
                {c.is_active ? 'Deactivate' : 'Activate'}
              </button>
              <button onClick={() => remove(c.id)} disabled={!!loading}
                style={{
                  background:'none', border:'1px solid var(--danger)', color:'var(--danger)',
                  borderRadius:'5px', padding:'0.25rem 0.55rem', cursor:'pointer', fontSize:'0.75rem',
                }}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
        {!charities.length && (
          <div style={{padding:'3rem', textAlign:'center', color:'var(--text-muted)', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'12px'}}>
            No charities yet. Add one above.
          </div>
        )}
      </div>
    </div>
  )
}
