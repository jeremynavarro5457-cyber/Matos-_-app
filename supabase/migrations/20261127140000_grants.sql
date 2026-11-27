-- =====================================================================
-- MATOS : droits de table (GRANT), en plus des policies RLS.
-- Deux couches : GRANT = "a-t-on le droit d'utiliser la table ?"
--                RLS   = "sur quelles lignes ?"
-- =====================================================================

-- On repart de zéro pour les rôles de l'API (service_role garde ses droits)
revoke all on all tables in schema public from anon, authenticated;

-- Un membre connecté : lecture/écriture, filtrées ensuite par les policies
grant select, insert, update, delete on public.categories  to authenticated;
grant select, insert, update, delete on public.equipements to authenticated;
grant select, insert, update, delete on public.prets       to authenticated;
grant select, insert, update, delete on public.notes       to authenticated;

-- profiles : jamais de création ni de suppression par l'API
-- (le déclencheur handle_new_user crée les profils)
grant select, update on public.profiles to authenticated;

-- service_role (clé secrète serveur) garde tous ses droits
grant all on all tables in schema public to service_role;
