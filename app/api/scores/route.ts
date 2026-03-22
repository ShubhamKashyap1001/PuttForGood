import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Not logged in. Please sign out and sign in again.' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { score, date } = body

    const s = parseInt(score)
    if (isNaN(s) || s < 1 || s > 45) {
      return NextResponse.json({ error: 'Score must be between 1 and 45' }, { status: 400 })
    }
    if (!date) {
      return NextResponse.json({ error: 'Please select a date' }, { status: 400 })
    }

    // Use service role to bypass any RLS issues — scores insert needs profile to exist
    const serviceSupabase = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Ensure profile exists (safety check)
    const { data: profile } = await serviceSupabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      // Create profile if it somehow doesn't exist
      await serviceSupabase.from('profiles').insert({
        id: user.id,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || '',
        role: user.user_metadata?.role || 'subscriber',
      })
    }

    // Get existing scores oldest first
    const { data: existing } = await serviceSupabase
      .from('scores')
      .select('id, played_date')
      .eq('user_id', user.id)
      .order('played_date', { ascending: true })

    // Rolling 5: delete oldest if at limit
    if (existing && existing.length >= 5) {
      await serviceSupabase.from('scores').delete().eq('id', existing[0].id)
    }

    // Insert new score
    const { data: inserted, error: insertError } = await serviceSupabase
      .from('scores')
      .insert({ user_id: user.id, score: s, played_date: date })
      .select()
      .single()

    if (insertError) {
      console.error('[Scores API] Insert error:', insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, score: inserted })

  } catch (err: any) {
    console.error('[Scores API] Unexpected error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Not logged in' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Score ID required' }, { status: 400 })

    const serviceSupabase = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { error } = await serviceSupabase
      .from('scores')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
