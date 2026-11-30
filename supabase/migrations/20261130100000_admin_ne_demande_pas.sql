-- =====================================================================
-- MATOS : le responsable (admin) gère les prêts, il n'en demande pas.
-- On ajoute la règle dans la base (pas seulement dans l'interface).
-- =====================================================================
drop policy "prets_insert_a_son_nom" on public.prets;

create policy "prets_insert_membre_a_son_nom" on public.prets
  for insert to authenticated
  with check (
    not (select public.is_admin())              -- l'admin ne demande pas de prêt
    and emprunteur_id = (select auth.uid())
    and statut = 'demande'
    and date_retour_reelle is null
    and exists (
      select 1 from public.equipements e
      where e.id = equipement_id and e.etat <> 'en_reparation'
    )
  );
