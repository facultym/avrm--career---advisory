-- ProvenPath: real accounts and Razorpay subscriptions.
-- Run once in the Supabase SQL editor (or `supabase db push`).

-- One row per learner or creator. `state` holds their ProvenPath journey
-- (assessment, plan, progress, certificates, resume edits) so it follows them across devices.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- One row per Razorpay subscription. Written only by the Edge Functions (service role).
create table if not exists public.subscriptions (
  id text primary key,                         -- Razorpay subscription id, sub_...
  user_id uuid not null references auth.users (id) on delete cascade,
  plan text not null,                          -- "monthly" | "annual"
  status text not null,                        -- Razorpay status: created, authenticated, active, pending, halted, cancelled, completed, expired, paused
  current_end timestamptz,                     -- paid-up until
  cancel_at_cycle_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_user_idx on public.subscriptions (user_id);

-- Webhook deliveries already processed (Razorpay can send the same event more than once).
create table if not exists public.webhook_events (
  id text primary key,
  event text not null,
  received_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.webhook_events enable row level security;

-- Learners read and write only their own profile.
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (auth.uid() = id);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "own profile delete" on public.profiles;
create policy "own profile delete" on public.profiles for delete using (auth.uid() = id);

-- Learners can see their own subscriptions but never change them; only the server can.
drop policy if exists "own subscriptions read" on public.subscriptions;
create policy "own subscriptions read" on public.subscriptions for select using (auth.uid() = user_id);
-- webhook_events: no policies, so only the service role can touch it.

-- Newer Supabase projects do not grant table access to the API roles automatically.
-- Row-level security above still limits each learner to their own rows.
grant select, insert, update, delete on public.profiles to authenticated;
grant select on public.subscriptions to authenticated;
grant all on public.profiles, public.subscriptions, public.webhook_events to service_role;
