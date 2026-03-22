import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-01-27.acacia' as any,
})

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')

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
    event = stripe.webhooks.constructEvent(
      body,
      sig!,
      process.env.STRIPE_WEBHOOK_SECRET
    )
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

    // ─────────────────────────────────────────────
    // Checkout completed → Activate subscription
    // ─────────────────────────────────────────────
    case 'checkout.session.completed': {

      const session = event.data.object as Stripe.Checkout.Session

      const userId = session.metadata?.user_id
      const plan   = session.metadata?.plan || 'monthly'

      if (!userId) {
        console.error('[Webhook] No user_id in session metadata')
        break
      }

      const subscriptionId =
        typeof session.subscription === 'string'
          ? session.subscription
          : session.subscription?.id

      let renewalDate: string | null = null

      if (subscriptionId) {
        const sub = await stripe.subscriptions.retrieve(subscriptionId)

        const periodEnd =
          (sub as any).current_period_end ||
          sub.items?.data?.[0]?.current_period_end

        if (periodEnd) {
          renewalDate = new Date(periodEnd * 1000).toISOString()
        }
      }

      const { error } = await supabase.from('profiles').update({
        subscription_status: 'active',
        subscription_plan: plan,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: subscriptionId,
        subscription_renewal_date: renewalDate,
      }).eq('id', userId)

      if (error) console.error('[Webhook] DB update error:', error)
      else console.log('[Webhook] Activated subscription for user:', userId)

      break
    }

    // ─────────────────────────────────────────────
    // Subscription updated
    // ─────────────────────────────────────────────
    case 'customer.subscription.updated': {

      const sub = event.data.object as Stripe.Subscription

      const status =
        sub.status === 'active'
          ? 'active'
          : sub.status === 'canceled'
          ? 'cancelled'
          : 'lapsed'

      const periodEnd =
        (sub as any).current_period_end ||
        sub.items?.data?.[0]?.current_period_end

      const renewalDate = periodEnd
        ? new Date(periodEnd * 1000).toISOString()
        : null

      await supabase.from('profiles').update({
        subscription_status: status,
        subscription_renewal_date: renewalDate,
      }).eq('stripe_subscription_id', sub.id)

      break
    }

    // ─────────────────────────────────────────────
    // Subscription cancelled
    // ─────────────────────────────────────────────
    case 'customer.subscription.deleted': {

      const sub = event.data.object as Stripe.Subscription

      await supabase.from('profiles').update({
        subscription_status: 'cancelled',
      }).eq('stripe_subscription_id', sub.id)

      break
    }

    // ─────────────────────────────────────────────
    // Invoice success → renewal
    // ─────────────────────────────────────────────
    case 'invoice.payment_succeeded': {

      const invoice = event.data.object as Stripe.Invoice

      if ((invoice as any).subscription) {

        const sub = await stripe.subscriptions.retrieve(
          (invoice as any).subscription as string
        )

        const periodEnd =
          (sub as any).current_period_end ||
          sub.items?.data?.[0]?.current_period_end

        if (periodEnd) {
          await supabase.from('profiles').update({
            subscription_status: 'active',
            subscription_renewal_date: new Date(periodEnd * 1000).toISOString(),
          }).eq('stripe_subscription_id', sub.id)
        }
      }

      break
    }
  }
}