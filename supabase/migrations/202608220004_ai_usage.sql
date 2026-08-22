create table if not exists public.ai_request_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists ai_request_usage_user_created_idx
  on public.ai_request_usage (user_id, created_at desc);

alter table public.ai_request_usage enable row level security;

-- There are deliberately no client policies. Only the Edge Function's server-side
-- Supabase client may read or insert usage records.
revoke all on table public.ai_request_usage from anon, authenticated;
revoke all on sequence public.ai_request_usage_id_seq from anon, authenticated;
