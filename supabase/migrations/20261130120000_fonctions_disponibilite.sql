-- =====================================================================
-- MATOS : fonctions de disponibilité, de retard et de statistiques.
--
-- Pourquoi des fonctions ? Un membre ne peut lire que SES prêts (RLS).
-- Pour savoir si un équipement est libre, il faut pourtant tenir compte des
-- prêts des autres. Ces fonctions répondent « libre ou prêté, jusqu'à quand »
-- SANS jamais révéler l'emprunteur (règle 9 du CLAUDE.md).
-- =====================================================================

-- ---------------------------------------------------------------------
-- get_disponibilites() : une ligne par équipement, pour tout membre connecté.
-- « prêté » = un prêt accepté ou sorti existe (voir le brief).
-- SECURITY DEFINER : elle lit prets malgré la RLS, mais ne renvoie
-- aucune colonne permettant d'identifier l'emprunteur.
-- ---------------------------------------------------------------------
create or replace function public.get_disponibilites()
returns table (equipement_id uuid, prete boolean, jusqu_au date)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, (p.date_retour_prevue is not null), p.date_retour_prevue
  from public.equipements e
  left join lateral (
    select pr.date_retour_prevue
    from public.prets pr
    where pr.equipement_id = e.id and pr.statut in ('accepte', 'sorti')
    order by (pr.statut = 'sorti') desc, pr.date_sortie
    limit 1
  ) p on true;
$$;

-- ---------------------------------------------------------------------
-- get_prets_en_retard() : prêts « sortis » dont le retour prévu est dépassé.
-- SECURITY INVOKER : la RLS s'applique. L'admin voit tous les retards,
-- un membre ne verrait que les siens.
-- ---------------------------------------------------------------------
create or replace function public.get_prets_en_retard()
returns table (
  pret_id uuid,
  equipement_id uuid,
  equipement_nom text,
  emprunteur_id uuid,
  emprunteur_prenom text,
  emprunteur_nom text,
  date_retour_prevue date,
  jours_retard integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.id, e.id, e.nom, u.id, u.prenom, u.nom, p.date_retour_prevue,
         (current_date - p.date_retour_prevue)::integer
  from public.prets p
  join public.equipements e on e.id = p.equipement_id
  join public.profiles u on u.id = p.emprunteur_id
  where p.statut = 'sorti' and p.date_retour_prevue < current_date
  order by p.date_retour_prevue;
$$;

-- ---------------------------------------------------------------------
-- get_stats() : chiffres du tableau de bord, RÉSERVÉ AUX ADMINS.
-- Que des totaux, aucune identité.
-- ---------------------------------------------------------------------
create or replace function public.get_stats()
returns table (
  total integer,
  disponibles integer,
  pretes integer,
  en_reparation integer,
  demandes_en_attente integer,
  en_retard integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'Accès réservé aux responsables.' using errcode = '42501';
  end if;

  return query
  select
    count(*)::integer,
    count(*) filter (where e.etat <> 'en_reparation' and not x.pret)::integer,
    count(*) filter (where e.etat <> 'en_reparation' and x.pret)::integer,
    count(*) filter (where e.etat = 'en_reparation')::integer,
    (select count(*) from public.prets where statut = 'demande')::integer,
    (select count(*) from public.prets
       where statut = 'sorti' and date_retour_prevue < current_date)::integer
  from public.equipements e
  cross join lateral (
    select exists (
      select 1 from public.prets p
      where p.equipement_id = e.id and p.statut in ('accepte', 'sorti')
    ) as pret
  ) x;
end;
$$;

-- ---------------------------------------------------------------------
-- Droits d'exécution : jamais les visiteurs (anon), seulement les connectés.
-- ---------------------------------------------------------------------
revoke execute on function public.get_disponibilites()  from public, anon;
revoke execute on function public.get_prets_en_retard() from public, anon;
revoke execute on function public.get_stats()           from public, anon;
grant  execute on function public.get_disponibilites()  to authenticated;
grant  execute on function public.get_prets_en_retard() to authenticated;
grant  execute on function public.get_stats()           to authenticated;
