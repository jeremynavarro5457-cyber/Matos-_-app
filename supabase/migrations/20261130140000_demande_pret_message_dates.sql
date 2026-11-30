-- Message clair quand le retour n'est pas après la sortie : le déclencheur
-- verifier_demande_pret passe avant la contrainte prets_dates_coherentes et
-- renvoyait sinon une erreur technique de daterange.
create or replace function public.verifier_demande_pret()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.statut = 'demande' then
    if new.date_retour_prevue <= new.date_sortie then
      raise exception 'Le retour doit être après la sortie.'
        using errcode = 'P0001';
    end if;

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
