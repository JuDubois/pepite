-- Check-in du jour : qualité de la nuit, humeur du matin et du soir,
-- et mode « journée dure ». Une ligne par compte et par jour local
-- (le jour est calculé sur l’appareil, dans le fuseau de la personne).

create table public.daily_checkins (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  sleep smallint check (sleep between 1 and 3),
  mood_morning smallint check (mood_morning between 1 and 5),
  mood_evening smallint check (mood_evening between 1 and 5),
  hard_day boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.daily_checkins enable row level security;

create policy "daily_checkins_select_own" on public.daily_checkins
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "daily_checkins_insert_own" on public.daily_checkins
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "daily_checkins_update_own" on public.daily_checkins
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
