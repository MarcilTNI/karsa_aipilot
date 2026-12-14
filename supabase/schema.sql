create extension if not exists pgcrypto;

create table if not exists daily_recaps (
  id uuid primary key default gen_random_uuid(),
  recap_date date not null default current_date,
  business_name text default 'Usaha Saya',
  raw_input text not null,
  total_income numeric(14, 2) not null default 0,
  total_expense numeric(14, 2) not null default 0,
  net_cashflow numeric(14, 2) not null default 0,
  ai_summary text,
  ai_warnings jsonb default '[]'::jsonb,
  ai_tip text,
  status text not null default 'pending_review'
    check (status in ('pending_review', 'approved')),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists transaction_items (
  id uuid primary key default gen_random_uuid(),
  recap_id uuid not null references daily_recaps(id) on delete cascade,
  description text not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null default 0,
  category text not null,
  ai_suggested_category text,
  confidence numeric(3, 2) default 1.00,
  needs_review boolean not null default false,
  review_reason text,
  is_verified_by_user boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_transaction_items_recap_id
  on transaction_items(recap_id);

create index if not exists idx_daily_recaps_status
  on daily_recaps(status);

-- Supabase API uses the anon role for browser-side history reads.
-- These grants are required when tables are created through the SQL Editor.
grant usage on schema public to anon, authenticated, service_role;
grant select on table daily_recaps, transaction_items to anon, authenticated;
grant all on table daily_recaps, transaction_items to service_role;

-- Browser history reads are limited to approved recaps.
alter table public.daily_recaps enable row level security;
alter table public.transaction_items enable row level security;

drop policy if exists "Approved recaps are readable" on public.daily_recaps;
create policy "Approved recaps are readable"
  on public.daily_recaps
  for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "Items from approved recaps are readable"
  on public.transaction_items;
create policy "Items from approved recaps are readable"
  on public.transaction_items
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.daily_recaps
      where daily_recaps.id = transaction_items.recap_id
        and daily_recaps.status = 'approved'
    )
  );
