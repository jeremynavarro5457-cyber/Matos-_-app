-- =====================================================================
-- MATOS : quand le responsable valide une demande, les autres demandes de
-- ce même équipement dont les dates chevauchent la période validée passent
-- automatiquement à « refuse ». La règle est dans la base : elle vaut quel
-- que soit l'écran qui valide.
-- SECURITY INVOKER : la RLS s'applique (seul le responsable peut valider).
-- =====================================================================
create or replace function public.refuser_demandes_concurrentes()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.prets p
     set statut = 'refuse'
   where p.equipement_id = new.equipement_id
     and p.id <> new.id
     and p.statut = 'demande'
     and daterange(p.date_sortie, p.date_retour_prevue, '[]')
         && daterange(new.date_sortie, new.date_retour_prevue, '[]');
  return null;
end;
$$;

revoke execute on function public.refuser_demandes_concurrentes() from public, anon, authenticated;

drop trigger if exists prets_refuser_concurrentes on public.prets;
create trigger prets_refuser_concurrentes
  after update of statut on public.prets
  for each row
  when (new.statut = 'accepte' and old.statut = 'demande')
  execute function public.refuser_demandes_concurrentes();
