-- Trader With Me Global starter schema
-- Run in Supabase SQL Editor. Do not store credentials or payment secrets here.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Members can read own profile"
  on public.profiles for select
  using (auth.uid() = id);
create policy "Members can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);
create policy "Members can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create table if not exists public.trade_journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  symbol text not null,
  direction text not null check (direction in ('Long','Short')),
  setup text,
  entry_price numeric,
  exit_price numeric,
  risk_percent numeric check (risk_percent is null or (risk_percent >= 0 and risk_percent <= 100)),
  notes text,
  created_at timestamptz not null default now()
);
alter table public.trade_journal enable row level security;

create policy "Members can read own journal"
  on public.trade_journal for select
  using (auth.uid() = user_id);
create policy "Members can add own journal"
  on public.trade_journal for insert
  with check (auth.uid() = user_id);
create policy "Members can update own journal"
  on public.trade_journal for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "Members can delete own journal"
  on public.trade_journal for delete
  using (auth.uid() = user_id);

-- Wallet/ledger and payment requests are deliberately not created as client-editable
-- balances. Add them only with trusted server-side authorization and provider verification.
