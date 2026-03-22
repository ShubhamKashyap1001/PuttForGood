# Stripe Test Mode Setup — Fix Subscription Not Activating

## Why subscription shows "inactive" in test mode

In local development, Stripe cannot reach your `localhost` webhook endpoint.
This project solves it with a **direct activation route** — after payment, Stripe
redirects to `/api/stripe/activate?session_id=...` which immediately verifies
the session with Stripe and activates the subscription.

**No Stripe CLI needed for basic testing.**

---

## Quick Start (Test Mode)

### 1. Set up environment variables
```bash
cp .env.local.example .env.local
```

Fill in:
```
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key   ← CRITICAL for activation
STRIPE_SECRET_KEY=sk_test_xxxx
STRIPE_MONTHLY_PRICE_ID=price_xxxx
STRIPE_YEARLY_PRICE_ID=price_xxxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
# STRIPE_WEBHOOK_SECRET is optional for local dev
```

### 2. Test card numbers (Stripe test mode)
| Card | Use |
|------|-----|
| `4242 4242 4242 4242` | Successful payment |
| `4000 0000 0000 0002` | Declined |
| `4000 0025 0000 3155` | Requires 3D Secure |

Expiry: any future date. CVC: any 3 digits.

### 3. Flow after payment
1. User clicks Subscribe → Stripe Checkout
2. Enters test card → Payment succeeds
3. Stripe redirects to `/api/stripe/activate?session_id=cs_test_...`
4. Route verifies session directly with Stripe API
5. Updates `profiles.subscription_status = 'active'` using service role
6. Redirects to `/dashboard?subscribed=true`
7. Dashboard shows active subscription ✓

---

## For Production / Webhook Setup

### Set up Stripe CLI (for local webhook testing)
```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to local
stripe listen --forward-to localhost:3000/api/stripe/webhook

# Copy the webhook signing secret output and add to .env.local:
STRIPE_WEBHOOK_SECRET=whsec_xxxx
```

### Production webhook endpoint
Add in Stripe Dashboard → Developers → Webhooks:
- URL: `https://yourdomain.com/api/stripe/webhook`
- Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`

---

## Admin access code
Default: `PFGADMIN2026`

To change: edit `ADMIN_CODE` in `app/(auth)/signup/page.tsx` or move to env var:
```
NEXT_PUBLIC_ADMIN_CODE=your_code
```
