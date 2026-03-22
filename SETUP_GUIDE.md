# 🏌️ PuttForGood — Complete Setup Guide

## Step 1: Install karo
```bash
npm install
```

## Step 2: Environment Variables banao
`.env.local.example` ko copy karo:
```bash
cp .env.local.example .env.local
```

Phir in sab values fill karo:
```
NEXT_PUBLIC_SUPABASE_URL=        ← Supabase > Settings > API
NEXT_PUBLIC_SUPABASE_ANON_KEY=   ← Supabase > Settings > API
SUPABASE_SERVICE_ROLE_KEY=       ← Supabase > Settings > API (⚠️ MUST hai)
STRIPE_SECRET_KEY=sk_test_...    ← Stripe > Developers > API Keys
STRIPE_MONTHLY_PRICE_ID=         ← Stripe > Products
STRIPE_YEARLY_PRICE_ID=          ← Stripe > Products
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 3: Database Setup karo
Supabase Dashboard → SQL Editor → `database/schema.sql` ka pura content paste karo → Run

## Step 4: Storage bucket banao
Supabase → Storage → New Bucket:
- Name: `winner-proofs`
- Public: ON

## Step 5: Run karo
```bash
npm run dev
```
Open: http://localhost:3000

---

## ✅ Kya kya fix hua hai

### Score Add Nahi Ho Raha — FIX
**Problem:** Supabase RLS policy mein INSERT alag se define nahi tha
**Fix:** Schema mein explicit INSERT policy add ki:
```sql
create policy "scores_insert_own" on public.scores
  for insert with check (auth.uid() = user_id);
```
**Fix 2:** API route mein Service Role use ki — RLS bypass karta hai
**Fix 3:** ScoreEntry mein proper error message show hota hai ab

### Subscription Inactive — FIX
**Problem:** Webhook localhost tak nahi pahunchta test mode mein
**Fix:** `/api/stripe/activate` route banaya — payment ke baad Stripe seedha
yahan redirect karta hai, session verify karta hai, DB update karta hai

### Stripe Test Card
```
Card: 4242 4242 4242 4242
Expiry: koi bhi future date (e.g. 12/26)
CVC: koi bhi 3 digit (e.g. 123)
```

---

## Admin Account kaise banao
1. `/signup` pe jao
2. "Administrator" select karo
3. Admin code daalo: `PFGADMIN2026`
4. Account banao → Login karo → `/admin` pe redirect hoga

## Subscriber Account
1. `/signup` pe jao
2. "Subscriber" select karo (default)
3. Account banao → Login karo → `/dashboard` pe redirect hoga

---

## Stripe Products Setup
1. Stripe Dashboard → Products → Add product
2. "PuttForGood Subscription" naam do
3. Do prices add karo:
   - Monthly: £9.99 / month (recurring)
   - Yearly: £89.99 / year (recurring)
4. Price IDs copy karo → `.env.local` mein paste karo

---

## Supabase Storage Setup
Winner proof uploads ke liye:
1. Supabase → Storage → New Bucket
2. Name: `winner-proofs`
3. Public: true
4. Allowed file types: image/png, image/jpeg, image/webp
