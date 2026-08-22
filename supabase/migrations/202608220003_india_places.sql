create table if not exists public.india_places (
  id text primary key,
  name text not null,
  city text not null,
  city_slug text not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  characteristics jsonb not null default '[]'::jsonb,
  mobility_score smallint not null check (mobility_score between 0 and 100),
  vision_score smallint not null check (vision_score between 0 and 100),
  hearing_score smallint not null check (hearing_score between 0 and 100),
  communication_score smallint not null check (communication_score between 0 and 100),
  accessibility_basis text not null default 'demo-generated',
  source_dataset text not null default 'Data/India_Data/Citywise Destinations',
  updated_at timestamptz not null default now()
);

create index if not exists india_places_city_slug_idx on public.india_places(city_slug);
create index if not exists india_places_name_idx on public.india_places(name);

alter table public.india_places enable row level security;

drop policy if exists "india places are publicly readable" on public.india_places;
create policy "india places are publicly readable"
on public.india_places for select
to anon, authenticated
using (true);

grant select on public.india_places to anon, authenticated;
