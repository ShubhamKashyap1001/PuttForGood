import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import AdminUserDetailClient from './AdminUserDetailClient'

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const { data: targetUser } = await supabase
    .from('profiles').select('*').eq('id', id).single()
  if (!targetUser) notFound()

  const { data: scores } = await supabase
    .from('scores').select('*').eq('user_id', id)
    .order('played_date', { ascending: false })

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <a href="/admin/users" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
          ← Back to Users
        </a>
      </div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>
        {targetUser.full_name || 'Unnamed User'}
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '2rem' }}>{targetUser.email}</p>
      <AdminUserDetailClient user={targetUser} scores={scores || []} />
    </div>
  )
}
