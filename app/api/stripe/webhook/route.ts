import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-01-27.acacia' as any,
})

// Service role bypasses RLS — correct for webhooks
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')

  // If no webhook secret configured (local dev without Stripe CLI), skip sig check
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.warn('[Webhook] STRIPE_WEBHOOK_SECRET not set — skipping signature verification (dev only)')
    try {
      const event = JSON.parse(body) as Stripe.Event
      await handleEvent(event)
    } catch (e) {
      console.error('[Webhook] Parse error:', e)
    }
    return NextResponse.json({ received: true })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig!, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err: any) {
    console.error('[Webhook] Signature verification failed:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  await handleEvent(event)
  return NextResponse.json({ received: true })
}

async function handleEvent(event: Stripe.Event) {
  console.log('[Webhook] Event:', event.type)

  switch (event.type) {

    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId  = session.metadata?.user_id
      const plan    = session.metadata?.plan || 'monthly'

      if (!userId) {
        console.error('[Webhook] No user_id in session metadata')
        break
      }

      const days = plan === 'yearly' ? 365 : 30
      const renewalDate = new Date(Date.now() + days * 86_400_000).toISOString()

      const { error } = await supabase.from('profiles').update({
        subscription_status:       'active',
        subscription_plan:         plan,
        stripe_customer_id:        session.customer as string,
        stripe_subscription_id:    session.subscription as string,
        subscription_renewal_date: renewalDate,
      }).eq('id', userId)

      if (error) console.error('[Webhook] DB update error:', error)
      else console.log('[Webhook] Activated subscription for user:', userId)
      break
    }

    case 'customer.subscription.updated': {
      const sub    = event.data.object as Stripe.Subscription
      const status = sub.status === 'active' ? 'active'
                   : sub.status === 'canceled' ? 'cancelled'
                   : 'lapsed'
      const renewalDate = new Date(sub.current_period_end * 1000).toISOString()

      await supabase.from('profiles').update({
        subscription_status:       status,
        subscription_renewal_date: renewalDate,
      }).eq('stripe_subscription_id', sub.id)
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      await supabase.from('profiles').update({
        subscription_status: 'cancelled',
      }).eq('stripe_subscription_id', sub.id)
      break
    }

    case 'invoice.payment_succeeded': {
      // Handles renewals
      const invoice = event.data.object as Stripe.Invoice
      if (invoice.subscription) {
        const sub = await stripe.subscriptions.retrieve(invoice.subscription as string)
        await supabase.from('profiles').update({
          subscription_status:       'active',
          subscription_renewal_date: new Date(sub.current_period_end * 1000).toISOString(),
        }).eq('stripe_subscription_id', sub.id)
      }
      break
    }
  }
}
