-- =====================================================================
-- MATOS : phase 11. Fonction rendre_pret et protection des prêts existants.
--
-- Failles trouvées en testant les UPDATE (les règles de la demande n'étaient
-- posées qu'à l'insertion) :
--   A. un membre pouvait mettre des dates passées sur sa demande ;
--   B. il pouvait la déplacer sur un équipement en réparation ;
--   C. il pouvait la déplacer sur une période déjà prise ;
--   D. le responsable pouvait réécrire l'historique d'un prêt rendu ou refusé.
-- Corrections : l'équipement et l'emprunteur d'un prêt ne changent jamais ;
-- les règles de la demande valent aussi quand ses dates changent ; un prêt
-- rendu ou refusé est figé.
-- =====================================================================

-- ---------- règles de la demande : insertion ET changement de dates ----------
create or replace function public.verifier_demande_pret()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.statut = 'demande'
     and (tg_op = 'INSERT'
          or new.date_sortie is distinct from old.date_sortie
          or new.date_retour_prevue is distinct from old.date_retour_prevue) then

    if new.date_retour_prevue <= new.date_sortie then
      raise exception 'Le retour doit être après la sortie.' using errcode = 'P0001';
    end if;

    if new.date_sortie < current_date then
      raise exception 'La date de sortie ne peut pas être dans le passé.' using errcode = 'P0001';
    end if;

    if exists (
      select 1 from public.prets p
      where p.equipement_id = new.equipement_id
        and p.id <> new.id
        and p.statut in ('accepte', 'sorti')
        and daterange(p.date_sortie, p.date_retour_prevue, '[]')
            && daterange(new.date_sortie, new.date_retour_prevue, '[]')
    ) then
      raise exception 'Cet équipement est déjà prêté sur cette période.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.verifier_demande_pret() from public, anon, authenticated;

drop trigger if exists prets_verifier_demande on public.prets;
create trigger prets_verifier_demande
  before insert or update on public.prets
  for each row execute function public.verifier_demande_pret();

-- ---------- transitions, prêts figés, équipement et emprunteur immuables ----------
create or replace function public.verifier_transition_pret()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.equipement_id is distinct from old.equipement_id
     or new.emprunteur_id is distinct from old.emprunteur_id then
    raise exception 'L''équipement et l''emprunteur d''un prêt ne peuvent pas être changés.'
      using errcode = 'P0001';
  end if;

  if old.statut in ('rendu', 'refuse') then
    raise exception 'Ce prêt est terminé : il ne peut plus être modifié.' using errcode = 'P0001';
  end if;

  if new.statut is distinct from old.statut then
    if not (
      (old.statut = 'demande' and new.statut in ('accepte', 'refuse'))
      or (old.statut = 'accepte' and new.statut = 'sorti')
      or (old.statut = 'sorti' and new.statut = 'rendu')
    ) then
      raise exception 'Ce changement de statut n''est pas autorisé (% vers %).', old.statut, new.statut
        using errcode = 'P0001';
    end if;
  end if;

  if new.statut = 'rendu' and new.date_retour_reelle is null then
    new.date_retour_reelle := current_date;
  end if;
  return new;
end;
$$;

revoke execute on function public.verifier_transition_pret() from public, anon, authenticated;

-- ---------- rendre_pret : marquer un prêt rendu, en une seule instruction ----------
-- SECURITY INVOKER : la RLS s'applique. Le rôle est revérifié ici (message clair),
-- la date de retour est celle du serveur (current_date), jamais celle du navigateur.
create or replace function public.rendre_pret(p_pret_id uuid)
returns date
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_date date;
begin
  if not (select public.is_admin()) then
    raise exception 'Accès réservé aux responsables.' using errcode = '42501';
  end if;

  update public.prets
     set statut = 'rendu', date_retour_reelle = current_date
   where id = p_pret_id and statut = 'sorti'
  returning date_retour_reelle into v_date;

  if v_date is null then
    raise exception 'Ce prêt n''est pas sorti : il ne peut pas être marqué rendu.' using errcode = 'P0001';
  end if;
  return v_date;
end;
$$;

revoke execute on function public.rendre_pret(uuid) from public, anon;
grant  execute on function public.rendre_pret(uuid) to authenticated;
