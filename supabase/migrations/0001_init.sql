-- Seatwise initial schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).

-- ---------------------------------------------------------------------------
-- charts: one row per saved seating chart
-- ---------------------------------------------------------------------------
create table public.charts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Untitled chart',
  layout_data jsonb not null default '{"desks": []}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index charts_user_id_idx on public.charts (user_id);

alter table public.charts enable row level security;

create policy "Users can view their own charts"
  on public.charts for select
  using (auth.uid() = user_id);

create policy "Users can insert their own charts"
  on public.charts for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own charts"
  on public.charts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own charts"
  on public.charts for delete
  using (auth.uid() = user_id);

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger charts_set_updated_at
  before update on public.charts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- subscriptions: one row per user, written only by the Stripe webhook
-- (service role bypasses RLS; users get read-only access to their own row)
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text,
  plan text check (plan in ('monthly', 'yearly', 'lifetime')),
  status text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create policy "Users can view their own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);
