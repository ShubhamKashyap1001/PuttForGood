# PuttForGood — Golf Charity Subscription Platform

> Play. Win. Give Back.

A subscription-driven web application combining golf performance tracking, charity fundraising, and a monthly draw-based reward engine.

## Stack
- **Next.js 16** App Router + TypeScript
- **Supabase** (Auth + PostgreSQL + Storage)
- **Stripe** (Subscriptions + Webhooks)
- **Tailwind CSS v4** + Framer Motion

---

## Quick Start

### 1. Clone & Install
```bash
git clone <your-repo>
cd golf-charity-platform
npm install
```

### 2. Environment Variables
Copy `.env.local.example` to `.env.local` and fill in your values:
```bash
cp .env.local.example .env.local
```

Required variables:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_MONTHLY_PRICE_ID=
STRIPE_YEARLY_PRICE_ID=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Database Setup
Run `database/schema.sql` in your Supabase SQL Editor. This creates all tables, RLS policies, indexes, and the auto-profile trigger.

### 4. Supabase Storage
Create a bucket called `winner-proofs` in Supabase Storage (set to Public).

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## Stripe Setup
1. Create a product with two prices: Monthly (£9.99/mo) and Yearly (£89.99/yr)
2. Copy price IDs to env vars
3. Create webhook endpoint: `https://your-domain.com/api/stripe/webhook`
4. Listen for: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

---

## Admin Setup
1. Create a normal user account via `/signup`
2. In Supabase Table Editor → `profiles` → find your user → set `role = admin`
3. You can now access `/admin`

---

## Project Structure
```
app/
├── (auth)/          # Login & Signup
├── admin/           # Admin dashboard
├── api/             # API routes
├── charities/       # Public charity pages
├── dashboard/       # User dashboard
└── subscribe/       # Subscription flow

components/
├── charity/         # Charity selector & card
├── draws/           # Draw card, management, proof upload
├── home/            # Landing page sections
├── layout/          # Nav components
└── scores/          # Score entry & history

lib/
├── draw-engine.ts   # Random + algorithmic draw logic
├── prize-pool.ts    # Prize pool calculations
└── supabase/        # Client & server Supabase clients

database/
└── schema.sql       # Complete Supabase schema
```

---

## User Roles
| Role | Access |
|------|--------|
| Public | Homepage, Charities, Signup |
| Subscriber | Dashboard, Scores, Draws, Winnings, Charity |
| Admin | All above + Admin panel, Draw management, Winner verification |

## Deploy to Vercel
1. Push to GitHub
2. Import in Vercel
3. Add all env vars in Vercel dashboard
4. Deploy

Built for Digital Heroes Full-Stack Trainee Selection — March 2026.
