-- =====================================================================
-- MATOS : policies RLS (étapes 3.1 et 3.2)
-- Règle : refus par défaut. Chaque policy ouvre un droit précis.
-- =====================================================================

-- 3.1 : RLS actif partout (idempotent)
alter table public.profiles    enable row level security;
alter table public.categories  enable row level security;
alter table public.equipements enable row level security;
alter table public.prets       enable row level security;
alter table public.notes       enable row level security;

-- Le visiteur (rôle "anon") n'a aucun droit sur les tables
revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------------
-- Fonctions utilitaires (security definer : elles lisent profiles sans
-- déclencher les policies de profiles, ce qui évite une récursion)
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

revoke execute on function public.is_admin()          from public, anon;
revoke execute on function public.current_user_role() from public, anon;
grant  execute on function public.is_admin()          to authenticated;
grant  execute on function public.current_user_role() to authenticated;

-- handle_new_user ne doit pas être appelable à la main
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- profiles : lire = membre ; modifier = son profil sans changer le rôle
--            créer / supprimer = personne (le déclencheur crée les profils)
-- ---------------------------------------------------------------------
create policy "profiles_select_membres" on public.profiles
  for select to authenticated
  using (true);

create policy "profiles_update_son_profil" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and role = (select public.current_user_role())   -- le rôle ne change pas
  );

-- ---------------------------------------------------------------------
-- categories : lire = membre ; écrire = admin
-- ---------------------------------------------------------------------
create policy "categories_select_membres" on public.categories
  for select to authenticated using (true);

create policy "categories_insert_admin" on public.categories
  for insert to authenticated with check ((select public.is_admin()));

create policy "categories_update_admin" on public.categories
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "categories_delete_admin" on public.categories
  for delete to authenticated using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- equipements : lire = membre ; écrire = admin
-- ---------------------------------------------------------------------
create policy "equipements_select_membres" on public.equipements
  for select to authenticated using (true);

create policy "equipements_insert_admin" on public.equipements
  for insert to authenticated with check ((select public.is_admin()));

create policy "equipements_update_admin" on public.equipements
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "equipements_delete_admin" on public.equipements
  for delete to authenticated using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- prets (option A : un membre ne voit que ses prêts)
-- ---------------------------------------------------------------------
create policy "prets_select_siens_ou_admin" on public.prets
  for select to authenticated
  using (emprunteur_id = (select auth.uid()) or (select public.is_admin()));

-- Créer : à son nom, au statut "demande", sur un équipement non en réparation
create policy "prets_insert_a_son_nom" on public.prets
  for insert to authenticated
  with check (
    emprunteur_id = (select auth.uid())
    and statut = 'demande'
    and date_retour_reelle is null
    and exists (
      select 1 from public.equipements e
      where e.id = equipement_id and e.etat <> 'en_reparation'
    )
  );

-- Modifier : l'emprunteur tant que c'est une demande (et elle le reste) ;
-- l'admin toujours
create policy "prets_update_emprunteur_si_demande" on public.prets
  for update to authenticated
  using (emprunteur_id = (select auth.uid()) and statut = 'demande')
  with check (emprunteur_id = (select auth.uid()) and statut = 'demande');

create policy "prets_update_admin" on public.prets
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Supprimer (annuler) : l'emprunteur si "demande" ; l'admin toujours
create policy "prets_delete_emprunteur_si_demande" on public.prets
  for delete to authenticated
  using (emprunteur_id = (select auth.uid()) and statut = 'demande');

create policy "prets_delete_admin" on public.prets
  for delete to authenticated using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- notes : lire = membre ; écrire / modifier / supprimer = l'auteur
-- ---------------------------------------------------------------------
create policy "notes_select_membres" on public.notes
  for select to authenticated using (true);

create policy "notes_insert_a_son_nom" on public.notes
  for insert to authenticated
  with check (auteur_id = (select auth.uid()));

create policy "notes_update_auteur" on public.notes
  for update to authenticated
  using (auteur_id = (select auth.uid()))
  with check (auteur_id = (select auth.uid()));

create policy "notes_delete_auteur" on public.notes
  for delete to authenticated
  using (auteur_id = (select auth.uid()));
