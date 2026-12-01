-- Enfants du compte, chacun avec son monde (mer, forêt, jungle) et sa couleur.
-- Une pépite peut être dédiée à un enfant (child_id). La clé étrangère
-- composée (child_id, user_id) garantit que l’enfant appartient au même
-- compte que la pépite. Retirer un enfant supprime aussi ses pépites.

create table public.children (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  world text not null default 'foret' check (world in ('mer', 'foret', 'jungle')),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create index children_user_created_at_idx on public.children (user_id, created_at);

alter table public.children enable row level security;

create policy "children_select_own" on public.children
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "children_insert_own" on public.children
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "children_update_own" on public.children
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "children_delete_own" on public.children
  for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.pepites add column child_id uuid;

alter table public.pepites
  add constraint pepites_child_fk foreign key (child_id, user_id)
  references public.children (id, user_id) on delete cascade;

create index pepites_child_id_idx on public.pepites (child_id);
