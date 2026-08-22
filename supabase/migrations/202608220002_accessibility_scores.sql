create table if not exists public.destination_accessibility (
  destination_slug text primary key,
  mobility_score smallint not null check (mobility_score between 0 and 100),
  vision_score smallint not null check (vision_score between 0 and 100),
  hearing_score smallint not null check (hearing_score between 0 and 100),
  communication_score smallint not null check (communication_score between 0 and 100),
  basis text not null check (basis in ('demo', 'dataset-plus-demo', 'verified')),
  note text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.destination_place_evidence (
  id bigint primary key generated always as identity,
  destination_slug text not null,
  place_name text not null,
  place_type text,
  latitude double precision,
  longitude double precision,
  mobility_status text not null default 'unknown'
    check (mobility_status in ('yes', 'limited', 'no', 'unknown')),
  vision_status text not null default 'unknown'
    check (vision_status in ('yes', 'limited', 'no', 'unknown')),
  hearing_status text not null default 'unknown'
    check (hearing_status in ('yes', 'limited', 'no', 'unknown')),
  communication_status text not null default 'unknown'
    check (communication_status in ('yes', 'limited', 'no', 'unknown')),
  source_kind text not null,
  source_reference text,
  is_verified boolean not null default false,
  unique (destination_slug, place_name)
);

create index if not exists destination_place_evidence_slug_idx
on public.destination_place_evidence(destination_slug);

alter table public.destination_accessibility enable row level security;
alter table public.destination_place_evidence enable row level security;

drop policy if exists "accessibility scores are publicly readable"
on public.destination_accessibility;
create policy "accessibility scores are publicly readable"
on public.destination_accessibility for select
to anon, authenticated
using (true);

drop policy if exists "place evidence is publicly readable"
on public.destination_place_evidence;
create policy "place evidence is publicly readable"
on public.destination_place_evidence for select
to anon, authenticated
using (true);

grant select on public.destination_accessibility to anon, authenticated;
grant select on public.destination_place_evidence to anon, authenticated;
