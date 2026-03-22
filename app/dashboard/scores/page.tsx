import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ScoreEntry from '@/components/scores/ScoreEntry'
import ScoreHistory from '@/components/scores/ScoreHistory'

export default async function ScoresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: scores } = await supabase
    .from('scores').select('*').eq('user_id', user.id)
    .order('played_date', { ascending: false })

  return (
    <div>
      <h1 style={{fontSize:'2rem', marginBottom:'0.4rem'}}>My Scores</h1>
      <p style={{color:'var(--text-muted)', marginBottom:'2.5rem', fontSize:'0.9rem'}}>
        Log your Stableford scores (1–45). Only your latest 5 are kept in the draw.
      </p>
      <ScoreEntry userId={user.id} currentCount={scores?.length || 0} />
      <ScoreHistory scores={scores || []} userId={user.id} />
    </div>
  )
}
