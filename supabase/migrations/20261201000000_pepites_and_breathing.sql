-- Pépites notées et séances de respiration terminées.
-- Chaque ligne appartient à un compte : les règles RLS ne laissent
-- un compte connecté lire, créer ou supprimer que ses propres lignes.

create table public.pepites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  format text not null check (char_length(format) between 1 and 60),
  created_at timestamptz not null default now()
);

create index pepites_user_created_at_idx on public.pepites (user_id, created_at desc);

alter table public.pepites enable row level security;

create policy "pepites_select_own" on public.pepites
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "pepites_insert_own" on public.pepites
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "pepites_delete_own" on public.pepites
  for delete to authenticated using ((select auth.uid()) = user_id);

create table public.breathing_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  duration_minutes smallint not null check (duration_minutes in (1, 3, 5)),
  rhythm text not null check (rhythm in ('35', '55', '46', '426', '478')),
  created_at timestamptz not null default now()
);

create index breathing_sessions_user_created_at_idx
  on public.breathing_sessions (user_id, created_at desc);

alter table public.breathing_sessions enable row level security;

create policy "breathing_sessions_select_own" on public.breathing_sessions
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "breathing_sessions_insert_own" on public.breathing_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
