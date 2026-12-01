-- Anniversaire facultatif d’un enfant (jour et mois, sans l’année) :
-- il donne son signe du zodiaque, dont la constellation devient son premier astre.

alter table public.children
  add column birth_month smallint check (birth_month between 1 and 12),
  add column birth_day smallint check (birth_day between 1 and 31),
  add constraint children_birthday_complete
    check ((birth_month is null) = (birth_day is null));
