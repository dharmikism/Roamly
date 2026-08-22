create table if not exists public.destinations (
  slug text primary key,
  name text not null,
  country text not null,
  continent text not null,
  image_url text not null,
  description text not null,
  rating numeric(2,1) not null check (rating between 0 and 5),
  daily_budget integer not null check (daily_budget >= 0),
  best_time text not null,
  category text not null,
  crowd text not null,
  weather text not null,
  smart_window text not null,
  smart_reason text not null,
  seasons jsonb not null default '[]'::jsonb,
  activities jsonb not null default '[]'::jsonb,
  attractions jsonb not null default '[]'::jsonb,
  foods jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  latitude double precision not null,
  longitude double precision not null,
  source_url text,
  image_credit text,
  image_credit_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_app_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  client_updated_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.destinations enable row level security;
alter table public.user_app_state enable row level security;

drop policy if exists "published destinations are readable" on public.destinations;
create policy "published destinations are readable"
on public.destinations for select
to anon, authenticated
using (published = true);

drop policy if exists "users read their own app state" on public.user_app_state;
create policy "users read their own app state"
on public.user_app_state for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "users create their own app state" on public.user_app_state;
create policy "users create their own app state"
on public.user_app_state for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "users update their own app state" on public.user_app_state;
create policy "users update their own app state"
on public.user_app_state for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

grant select on public.destinations to anon, authenticated;
grant select, insert, update on public.user_app_state to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists destinations_set_updated_at on public.destinations;
create trigger destinations_set_updated_at
before update on public.destinations
for each row execute function public.set_updated_at();

drop trigger if exists user_app_state_set_updated_at on public.user_app_state;
create trigger user_app_state_set_updated_at
before update on public.user_app_state
for each row execute function public.set_updated_at();
