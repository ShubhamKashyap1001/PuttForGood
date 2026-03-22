import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { sendEmail, winnerAlertEmail, payoutEmail } from '@/lib/email'

async function isAdmin(supabase: any, userId: string) {
  const { data } = await supabase.from('profiles').select('role').eq('id', userId).single()
  return data?.role === 'admin'
}

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !await isAdmin(supabase, user.id)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { data, error } = await supabase
    .from('draw_results').select('*, profiles(full_name,email), draws(month,year)')
    .order('created_at', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !await isAdmin(supabase, user.id)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { resultId, payment_status } = await req.json()
  if (!resultId) return NextResponse.json({ error: 'resultId required' }, { status: 400 })
  const allowed = ['pending','approved','rejected','paid']
  if (!allowed.includes(payment_status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 })

  const svc = createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

  // Get result + user info for email
  const { data: result } = await svc
    .from('draw_results').select('*, profiles(full_name,email)').eq('id', resultId).single()

  const { error } = await svc.from('draw_results').update({ payment_status }).eq('id', resultId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Send email notifications (GAP 8)
  if (result) {
    const profile = result.profiles as any
    const name    = profile?.full_name || 'Golfer'
    const email   = profile?.email

    if (email) {
      if (payment_status === 'approved') {
        await sendEmail({
          to: email,
          subject: '🏆 You won! Claim your PuttForGood prize',
          html: winnerAlertEmail(name, result.match_type, result.prize_amount || 0),
        })
      }
      if (payment_status === 'paid') {
        await sendEmail({
          to: email,
          subject: '💸 Your PuttForGood prize has been paid!',
          html: payoutEmail(name, result.prize_amount || 0),
        })
      }
    }
  }

  return NextResponse.json({ updated: true })
}
