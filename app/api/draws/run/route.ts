import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { generateDrawNumbers, checkMatch } from '@/lib/draw-engine'
import { calculatePrizePool, splitPrize } from '@/lib/prize-pool'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { drawId, drawType, simulate } = await req.json()

  // Fixed count query
  const { count: monthlyCount } = await supabase
    .from('profiles').select('*', { count: 'exact', head: true })
    .eq('subscription_status', 'active').eq('subscription_plan', 'monthly')

  const { count: yearlyCount } = await supabase
    .from('profiles').select('*', { count: 'exact', head: true })
    .eq('subscription_status', 'active').eq('subscription_plan', 'yearly')

  const { data: subscribers } = await supabase
    .from('profiles').select('id').eq('subscription_status', 'active')

  const { data: draw } = await supabase.from('draws').select('*').eq('id', drawId).single()
  const { data: allScores } = await supabase.from('scores').select('score')
  const scoreNumbers = (allScores || []).map((s: any) => s.score)

  const drawNumbers = generateDrawNumbers(drawType, scoreNumbers)
  const pool = calculatePrizePool(monthlyCount || 0, yearlyCount || 0, draw?.jackpot_rollover || 0)

  const winners: Record<string, { userIds: string[]; prize: number }> = {
    '5-match': { userIds: [], prize: pool.jackpot },
    '4-match': { userIds: [], prize: pool.fourMatch },
    '3-match': { userIds: [], prize: pool.threeMatch },
  }

  for (const sub of (subscribers || [])) {
    const { data: userScores } = await supabase
      .from('scores').select('score').eq('user_id', sub.id)
    const nums  = (userScores || []).map((s: any) => s.score)
    const match = checkMatch(nums, drawNumbers)
    if      (match >= 5) winners['5-match'].userIds.push(sub.id)
    else if (match === 4) winners['4-match'].userIds.push(sub.id)
    else if (match === 3) winners['3-match'].userIds.push(sub.id)
  }

  if (simulate) return NextResponse.json({ drawNumbers, winners, pool, simulated: true })

  await supabase.from('draws').update({
    draw_numbers: drawNumbers, prize_pool_total: pool.total,
    draw_type: drawType, status: 'simulated',
  }).eq('id', drawId)

  for (const [matchType, { userIds, prize }] of Object.entries(winners)) {
    if (!userIds.length) continue
    const perWinner = splitPrize(prize, userIds.length)
    for (const uid of userIds) {
      await supabase.from('draw_results').insert({
        draw_id: drawId, user_id: uid, match_type: matchType, prize_amount: perWinner,
      })
    }
  }

  const nextRollover = winners['5-match'].userIds.length === 0 ? pool.jackpot : 0
  return NextResponse.json({ drawNumbers, winners, pool, nextRollover })
}
