import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import UserRow from './UserRow'

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: users } = await supabase
    .from('profiles').select('id,full_name,email,subscription_status,subscription_plan,role,created_at')
    .order('created_at', { ascending: false })

  const active   = users?.filter(u => u.subscription_status === 'active').length || 0
  const inactive = (users?.length || 0) - active

  return (
    <div>
      <h1 style={{fontSize:'2rem', marginBottom:'0.3rem'}}>Users</h1>
      <p style={{color:'var(--text-muted)', fontSize:'0.88rem', marginBottom:'1.5rem'}}>
        {users?.length || 0} total · {active} active · {inactive} inactive
      </p>
      <div style={{overflowX:'auto', WebkitOverflowScrolling:'touch'}}>
        <div style={{
          background:'var(--surface)', border:'1px solid var(--border)',
          borderRadius:'12px', overflow:'hidden', minWidth:'600px',
        }}>
          <div style={{
            display:'grid', gridTemplateColumns:'1fr 1fr 120px 100px 80px',
            padding:'0.75rem 1.25rem', borderBottom:'1px solid var(--border)', gap:'1rem',
          }}>
            {['Name','Email','Status','Plan','Actions'].map(h => (
              <span key={h} style={{fontSize:'0.7rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em'}}>
                {h}
              </span>
            ))}
          </div>
          {!users?.length ? (
            <div style={{padding:'3rem', textAlign:'center', color:'var(--text-muted)'}}>No users yet.</div>
          ) : (
            users.map((u, i) => <UserRow key={u.id} user={u as any} last={i === users.length - 1} />)
          )}
        </div>
      </div>
    </div>
  )
}
