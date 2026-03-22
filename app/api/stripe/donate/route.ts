import { NextRequest, NextResponse } from 'next/server'
import stripe from '@/lib/stripe'

export async function POST(req: NextRequest) {
  const { charityId, amount } = await req.json()

  if (!charityId || !amount || amount < 100) {
    return NextResponse.json({ error: 'Invalid donation details' }, { status: 400 })
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'inr',
        unit_amount: amount * 100, // Stripe uses paise
        product_data: {
          name: 'Charity Donation — PuttForGood',
          description: `One-time donation to support your chosen charity`,
        },
      },
    }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/donate/success`,
    cancel_url:  `${process.env.NEXT_PUBLIC_APP_URL}/donate`,
    metadata: { type: 'donation', charityId, amount: amount.toString() },
  })

  return NextResponse.json({ url: session.url })
}
