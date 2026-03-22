import { createClient } from '@/lib/supabase/server'
import AdminCharityManager from './AdminCharityManager'

export default async function AdminCharitiesPage() {
  const supabase = await createClient()
  const { data: charities } = await supabase
    .from('charities').select('*')
    .order('is_featured', { ascending: false }).order('name')
  return (
    <div>
      <h1 style={{fontSize:'2rem', marginBottom:'0.3rem'}}>Charities</h1>
      <p style={{color:'var(--text-muted)', fontSize:'0.88rem', marginBottom:'2rem'}}>
        Add, edit, and manage charity listings.
      </p>
      <AdminCharityManager charities={charities || []} />
    </div>
  )
}
