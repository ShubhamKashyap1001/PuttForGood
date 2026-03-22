import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import CharitySearchClient from './CharitySearchClient'

export default async function CharitiesPage() {
  const supabase = await createClient()
  const { data: charities } = await supabase
    .from('charities').select('*').eq('is_active', true)
    .order('is_featured', { ascending: false }).order('name')

  return (
    <>
      <Navbar />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: '64px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: 'clamp(2rem,5vw,4rem) clamp(1rem,4vw,2rem)' }}>
          <div style={{ marginBottom: 'clamp(2rem,4vw,3rem)' }}>
            <p style={{ color: 'var(--accent-light)', fontSize: '0.82rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.6rem' }}>
              Our causes
            </p>
            <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)', marginBottom: '0.75rem' }}>Charities</h1>
            <p style={{ color: 'var(--text-muted)', maxWidth: '480px', lineHeight: 1.7 }}>
              Every subscription supports one of these causes. Choose yours at signup and change anytime.
            </p>
          </div>
          <CharitySearchClient charities={charities || []} />
        </div>
      </div>
    </>
  )
}
