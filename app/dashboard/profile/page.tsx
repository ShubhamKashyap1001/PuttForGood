import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProfileClient from './ProfileClient'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, charities(name)')
    .eq('id', user.id)
    .single()

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>My Profile</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '2rem' }}>
        Manage your account details and subscription.
      </p>
      <ProfileClient profile={profile} email={user.email || ''} />
    </div>
  )
}
