-- =====================================================================
-- MATOS : seuls les passages de statut autorisés (docs/ecrans.md, écran 7).
--   demande -> accepte | refuse ;  accepte -> sorti ;  sorti -> rendu
-- La règle est dans la base : même un appel direct à l'API ne peut pas
-- passer un prêt « rendu » à « demande », ni sauter d'étape.
-- Au passage à « rendu », la date de retour réelle est renseignée si besoin.
-- =====================================================================
create or replace function public.verifier_transition_pret()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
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

drop trigger if exists prets_verifier_transition on public.prets;
create trigger prets_verifier_transition
  before update on public.prets
  for each row execute function public.verifier_transition_pret();
