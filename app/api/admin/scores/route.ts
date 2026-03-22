import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

async function isAdmin(supabase: any, userId: string) {
  const { data } = await supabase.from('profiles').select('role').eq('id', userId).single()
  return data?.role === 'admin'
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !await isAdmin(supabase, user.id))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { userId, score, date } = await req.json()
  const s = parseInt(score)
  if (!s || s < 1 || s > 45) return NextResponse.json({ error: 'Score must be 1–45' }, { status: 400 })
  if (!date || !userId) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const svc = createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

  // Rolling 5
  const { data: existing } = await svc.from('scores').select('id').eq('user_id', userId).order('played_date', { ascending: true })
  if (existing && existing.length >= 5) await svc.from('scores').delete().eq('id', existing[0].id)

  const { data, error } = await svc.from('scores').insert({ user_id: userId, score: s, played_date: date }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true, id: data.id })
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !await isAdmin(supabase, user.id))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const id     = searchParams.get('id')
  const userId = searchParams.get('userId')
  if (!id || !userId) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const svc = createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const { error } = await svc.from('scores').delete().eq('id', id).eq('user_id', userId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
