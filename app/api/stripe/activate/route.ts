import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient as createServiceClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-01-27.acacia' as any,
})

// Called from Stripe success_url
// Directly verifies the checkout session and activates subscription instantly
// This fixes the "subscription stays inactive" bug in test mode
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get('session_id')

  console.log('[Activate] Session ID:', sessionId)

  if (!sessionId) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    console.log('[Activate] Session status:', session.status, 'payment:', session.payment_status)

    const userId = session.metadata?.user_id
    const plan   = session.metadata?.plan || 'monthly'

    if (!userId) {
      console.error('[Activate] No user_id in session metadata')
      return NextResponse.redirect(new URL('/dashboard?subscribed=true', req.url))
    }

    const serviceSupabase = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const days = plan === 'yearly' ? 365 : 30
    const renewalDate = new Date(Date.now() + days * 86_400_000).toISOString()

    const { error } = await serviceSupabase
      .from('profiles')
      .update({
        subscription_status:       'active',
        subscription_plan:         plan,
        stripe_customer_id:        session.customer as string,
        stripe_subscription_id:    session.subscription as string,
        subscription_renewal_date: renewalDate,
      })
      .eq('id', userId)

    if (error) {
      console.error('[Activate] DB error:', error)
    } else {
      console.log('[Activate] ✅ Subscription activated for:', userId)
    }

  } catch (err) {
    console.error('[Activate] Error:', err)
  }

  return NextResponse.redirect(new URL('/dashboard?subscribed=true', req.url))
}
