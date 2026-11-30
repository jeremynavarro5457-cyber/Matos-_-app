-- =====================================================================
-- MATOS : règles de la demande de prêt portées par la base.
--
-- 1. get_periodes_occupees(equipement) : les périodes déjà prises d'un
--    équipement, pour que le formulaire puisse prévenir le membre.
--    Un membre ne lit que SES prêts (RLS) : la fonction est SECURITY
--    DEFINER, mais ne renvoie que des dates, jamais l'emprunteur (règle 9).
-- 2. Déclencheur sur l'insertion d'une demande : la sortie ne peut pas être
--    dans le passé et la période ne doit pas chevaucher un prêt accepté ou
--    sorti. La contrainte d'exclusion existante ne protège que les prêts
--    déjà acceptés : sans ce déclencheur, on pourrait demander une période
--    déjà prise.
-- =====================================================================

create or replace function public.get_periodes_occupees(p_equipement_id uuid)
returns table (date_sortie date, date_retour_prevue date)
language sql
stable
security definer
set search_path = ''
as $$
  select pr.date_sortie, pr.date_retour_prevue
  from public.prets pr
  where pr.equipement_id = p_equipement_id
    and pr.statut in ('accepte', 'sorti')
    and pr.date_retour_prevue >= current_date
  order by pr.date_sortie;
$$;

revoke execute on function public.get_periodes_occupees(uuid) from public, anon;
grant  execute on function public.get_periodes_occupees(uuid) to authenticated;

create or replace function public.verifier_demande_pret()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.statut = 'demande' then
    if new.date_sortie < current_date then
      raise exception 'La date de sortie ne peut pas être dans le passé.'
        using errcode = 'P0001';
    end if;

    if exists (
      select 1 from public.prets p
      where p.equipement_id = new.equipement_id
        and p.statut in ('accepte', 'sorti')
        and daterange(p.date_sortie, p.date_retour_prevue, '[]')
            && daterange(new.date_sortie, new.date_retour_prevue, '[]')
    ) then
      raise exception 'Cet équipement est déjà prêté sur cette période.'
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.verifier_demande_pret() from public, anon, authenticated;

drop trigger if exists prets_verifier_demande on public.prets;
create trigger prets_verifier_demande
  before insert on public.prets
  for each row execute function public.verifier_demande_pret();
