import { NextResponse } from 'next/server'
// Subscription management is handled via Stripe webhook at /api/stripe/webhook
export async function GET() {
  return NextResponse.json({ message: 'Use Stripe webhook for subscription management' })
}
