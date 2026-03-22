import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DrawManagement from '@/components/draws/DrawManagement'

export default async function AdminDrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: draws } = await supabase
    .from('draws').select('*')
    .order('year', { ascending: false })
    .order('month', { ascending: false })

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>Draw Management</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          Configure, simulate, and publish monthly draws.
        </p>
      </div>
      <DrawManagement draws={draws || []} />
    </div>
  )
}
