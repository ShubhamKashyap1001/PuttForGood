import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import stripe from '@/lib/stripe'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { plan } = await req.json()

  const priceId = plan === 'yearly'
    ? process.env.STRIPE_YEARLY_PRICE_ID!
    : process.env.STRIPE_MONTHLY_PRICE_ID!

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    // success_url calls /api/stripe/activate which directly verifies the session
    // and activates the subscription — works even when webhooks are delayed (test mode)
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/stripe/activate?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:  `${process.env.NEXT_PUBLIC_APP_URL}/subscribe`,
    metadata: { user_id: user.id, plan },
    customer_email: user.email,
  })

  return NextResponse.json({ url: session.url })
}
