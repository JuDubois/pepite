-- Fonction appelée chaque jour par .github/workflows/supabase-keep-alive.yml.
-- Elle exécute une vraie requête Postgres pour que Supabase considère
-- le projet comme actif et ne le mette pas en pause (offre gratuite : 7 jours).
create or replace function public.keep_alive()
returns timestamptz
language sql
stable
security invoker
set search_path = ''
as $$
  select now();
$$;

revoke all on function public.keep_alive() from public;
grant execute on function public.keep_alive() to anon, authenticated;
