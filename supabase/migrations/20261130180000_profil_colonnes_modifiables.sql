-- =====================================================================
-- MATOS : un membre ne peut modifier que son prénom et son nom.
-- Avant, le droit UPDATE couvrait toute la table : email (copie de
-- auth.users) et avatar_url étaient modifiables par un appel direct à
-- l'API. Les droits par colonne les protègent (le rôle l'était déjà par
-- la policy). L'avatar sera rouvert en phase 10 avec le stockage.
-- =====================================================================
revoke update on public.profiles from authenticated;
grant  update (prenom, nom) on public.profiles to authenticated;

alter table public.profiles
  add constraint profiles_prenom_longueur check (prenom is null or length(prenom) <= 60),
  add constraint profiles_nom_longueur check (nom is null or length(nom) <= 60);
