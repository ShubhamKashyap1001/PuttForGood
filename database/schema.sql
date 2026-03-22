-- ════════════════════════════════════════════════════════════
-- PuttForGood — Complete Supabase Schema
-- Paste this entire file in Supabase → SQL Editor → Run
-- ════════════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";

-- ─── Drop existing tables (clean start) ──────────────────
-- drop table if exists public.charity_contributions cascade;
-- drop table if exists public.draw_results cascade;
-- drop table if exists public.draws cascade;
-- drop table if exists public.scores cascade;
-- drop table if exists public.charities cascade;
-- drop table if exists public.profiles cascade;

-- ─── profiles ────────────────────────────────────────────
create table public.profiles (
  id                        uuid references auth.users(id) on delete cascade primary key,
  full_name                 text default '',
  email                     text unique not null,
  role                      text default 'subscriber'
                              check (role in ('subscriber','admin')),
  charity_id                uuid,
  charity_percentage        int default 10
                              check (charity_percentage >= 10 and charity_percentage <= 100),
  subscription_status       text default 'inactive'
                              check (subscription_status in ('active','inactive','cancelled','lapsed')),
  subscription_plan         text check (subscription_plan in ('monthly','yearly')),
  subscription_renewal_date timestamptz,
  stripe_customer_id        text,
  stripe_subscription_id    text,
  created_at                timestamptz default now()
);

-- ─── charities ───────────────────────────────────────────
create table public.charities (
  id          uuid default uuid_generate_v4() primary key,
  name        text not null,
  description text,
  image_url   text,
  website     text,
  is_featured boolean default false,
  is_active   boolean default true,
  created_at  timestamptz default now()
);

-- ─── scores ──────────────────────────────────────────────
create table public.scores (
  id          uuid default uuid_generate_v4() primary key,
  user_id     uuid references public.profiles(id) on delete cascade not null,
  score       int  not null check (score >= 1 and score <= 45),
  played_date date not null,
  created_at  timestamptz default now()
);

-- ─── draws ───────────────────────────────────────────────
create table public.draws (
  id               uuid default uuid_generate_v4() primary key,
  month            int  not null,
  year             int  not null,
  status           text default 'pending'
                     check (status in ('pending','simulated','published')),
  draw_numbers     int[] not null default '{}',
  draw_type        text default 'random'
                     check (draw_type in ('random','algorithmic')),
  prize_pool_total numeric(10,2) default 0,
  jackpot_rollover numeric(10,2) default 0,
  published_at     timestamptz,
  created_at       timestamptz default now(),
  unique(month, year)
);

-- ─── draw_results ────────────────────────────────────────
create table public.draw_results (
  id             uuid default uuid_generate_v4() primary key,
  draw_id        uuid references public.draws(id) on delete cascade not null,
  user_id        uuid references public.profiles(id) on delete cascade not null,
  match_type     text not null check (match_type in ('5-match','4-match','3-match')),
  prize_amount   numeric(10,2) default 0,
  proof_url      text,
  payment_status text default 'pending'
                   check (payment_status in ('pending','approved','rejected','paid')),
  created_at     timestamptz default now()
);

-- ─── charity_contributions ───────────────────────────────
create table public.charity_contributions (
  id         uuid default uuid_generate_v4() primary key,
  user_id    uuid references public.profiles(id) on delete cascade not null,
  charity_id uuid references public.charities(id) not null,
  amount     numeric(10,2) not null,
  month      int  not null,
  year       int  not null,
  created_at timestamptz default now()
);

-- ─── Indexes ─────────────────────────────────────────────
create index idx_scores_user_date    on public.scores(user_id, played_date desc);
create index idx_draw_results_user   on public.draw_results(user_id);
create index idx_draw_results_draw   on public.draw_results(draw_id);
create index idx_contributions_user  on public.charity_contributions(user_id);
create index idx_profiles_stripe_sub on public.profiles(stripe_subscription_id);
create index idx_profiles_sub_status on public.profiles(subscription_status);

-- ─── Auto-create profile on signup ───────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'subscriber')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── Enable RLS ──────────────────────────────────────────
alter table public.profiles              enable row level security;
alter table public.scores                enable row level security;
alter table public.draw_results          enable row level security;
alter table public.charity_contributions enable row level security;
alter table public.charities             enable row level security;
alter table public.draws                 enable row level security;

-- ─── RLS Policies ────────────────────────────────────────

-- profiles: user sees own row, admin sees all
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (
    auth.uid() = id or
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (
    auth.uid() = id or
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "profiles_insert_self" on public.profiles
  for insert with check (auth.uid() = id);

-- scores: user can do all on their own scores
create policy "scores_select_own" on public.scores
  for select using (auth.uid() = user_id);
create policy "scores_insert_own" on public.scores
  for insert with check (auth.uid() = user_id);
create policy "scores_delete_own" on public.scores
  for delete using (auth.uid() = user_id);
create policy "scores_update_own" on public.scores
  for update using (auth.uid() = user_id);

-- draw_results: own or admin
create policy "draw_results_select" on public.draw_results
  for select using (
    auth.uid() = user_id or
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "draw_results_update_own" on public.draw_results
  for update using (auth.uid() = user_id);
create policy "draw_results_insert_admin" on public.draw_results
  for insert with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- charity_contributions: own rows
create policy "contributions_all_own" on public.charity_contributions
  for all using (auth.uid() = user_id);

-- charities: public read, admin write
create policy "charities_public_read" on public.charities
  for select using (true);
create policy "charities_admin_write" on public.charities
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- draws: published = public read; admin = all
create policy "draws_published_read" on public.draws
  for select using (status = 'published');
create policy "draws_admin_all" on public.draws
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ─── Sample charities ────────────────────────────────────
insert into public.charities (name, description, website, is_featured, is_active) values
  ('Children in Need',
   'Supporting disadvantaged children and young people across the UK with grants to projects making a real difference in their lives.',
   'https://www.bbcchildreninneed.co.uk', true, true),
  ('Macmillan Cancer Support',
   'Macmillan provides medical, emotional, practical and financial support to people living with cancer and their families.',
   'https://www.macmillan.org.uk', false, true),
  ('Help for Heroes',
   'Supporting the Armed Forces community who have suffered life-changing injuries and illnesses while serving our country.',
   'https://www.helpforheroes.org.uk', false, true),
  ('WWF UK',
   'Working to protect the natural world — stopping the destruction of habitats, preventing species decline and tackling climate change.',
   'https://www.wwf.org.uk', false, true),
  ('Age UK',
   'The UK''s leading charity for older people, providing advice, support and vital services to over 7 million people each year.',
   'https://www.ageuk.org.uk', false, true),
  ('British Red Cross',
   'Helping people in crisis, whatever that crisis looks like — here in the UK and across the world, 24 hours a day.',
   'https://www.redcross.org.uk', false, true);

-- ─── charity_events (upcoming golf days etc) ─────────────
create table public.charity_events (
  id          uuid default uuid_generate_v4() primary key,
  charity_id  uuid references public.charities(id) on delete cascade not null,
  title       text not null,
  description text,
  event_date  date not null,
  location    text,
  is_active   boolean default true,
  created_at  timestamptz default now()
);
create policy "charity_events_public_read" on public.charity_events for select using (true);
create policy "charity_events_admin_write" on public.charity_events for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);
alter table public.charity_events enable row level security;
