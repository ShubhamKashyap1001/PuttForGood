import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('draw_results')
    .select('*, draws(month, year)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { resultId, proofUrl } = await req.json()
  if (!resultId || !proofUrl)
    return NextResponse.json({ error: 'resultId and proofUrl required' }, { status: 400 })

  const { data: result } = await supabase
    .from('draw_results').select('user_id').eq('id', resultId).single()
  if (!result || result.user_id !== user.id)
    return NextResponse.json({ error: 'Not your result' }, { status: 403 })

  const { error } = await supabase.from('draw_results')
    .update({ proof_url: proofUrl }).eq('id', resultId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
