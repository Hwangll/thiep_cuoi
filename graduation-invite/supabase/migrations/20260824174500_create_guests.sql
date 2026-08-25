-- The application accesses this table exclusively from Server Components and
-- Server Actions using the Supabase service role. No browser-facing policy is
-- intentionally created.
create table if not exists public.guests (
  id text primary key,
  name text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint guests_id_length check (char_length(id) between 1 and 160),
  constraint guests_name_length check (char_length(btrim(name)) between 1 and 160),
  constraint guests_status_check check (status in ('pending', 'attending', 'not-attending'))
);

create index if not exists guests_created_at_idx
  on public.guests (created_at desc);

alter table public.guests enable row level security;

revoke all on table public.guests from anon, authenticated;
grant all on table public.guests to service_role;
