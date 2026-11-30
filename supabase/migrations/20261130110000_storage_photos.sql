-- =====================================================================
-- MATOS : stockage des photos (étape 3.4)
--   avatars     : photo de profil, chacun écrit dans SON dossier (<user_id>/...)
--   equipements : photos du matériel, écriture réservée aux admins
-- Limites : 2 Mo, images JPEG / PNG / WebP uniquement (pas de SVG : il peut contenir du script).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars',     'avatars',     true, 2097152, array['image/jpeg','image/png','image/webp']),
  ('equipements', 'equipements', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------- avatars ----------
-- Lire : tout membre connecté
create policy "avatars_select_membres" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars');

-- Écrire / remplacer / supprimer : uniquement dans son propre dossier
create policy "avatars_insert_son_dossier" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars_update_son_dossier" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars_delete_son_dossier" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- equipements ----------
create policy "equipements_photos_select_membres" on storage.objects
  for select to authenticated
  using (bucket_id = 'equipements');

create policy "equipements_photos_insert_admin" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'equipements' and (select public.is_admin()));

create policy "equipements_photos_update_admin" on storage.objects
  for update to authenticated
  using (bucket_id = 'equipements' and (select public.is_admin()))
  with check (bucket_id = 'equipements' and (select public.is_admin()));

create policy "equipements_photos_delete_admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'equipements' and (select public.is_admin()));
