-- =====================================================================
-- MATOS : photos (phase 10).
-- 1. Un membre peut maintenant enregistrer son avatar_url (droit par colonne).
-- 2. La base n'accepte qu'une adresse du stockage du projet, dans le bon
--    bucket et le bon dossier : impossible d'afficher une image externe
--    (pixel espion, contenu tiers) en passant par un appel direct à l'API.
--    avatar : .../avatars/<id du profil>/...   photo : .../equipements/<id de l'équipement>/...
-- =====================================================================
grant update (prenom, nom, avatar_url) on public.profiles to authenticated;

alter table public.profiles
  add constraint profiles_avatar_url_stockage check (
    avatar_url is null
    or avatar_url like 'https://yubvosamkbvxsltfxbkd.supabase.co/storage/v1/object/public/avatars/' || id::text || '/%'
  );

alter table public.equipements
  add constraint equipements_photo_url_stockage check (
    photo_url is null
    or photo_url like 'https://yubvosamkbvxsltfxbkd.supabase.co/storage/v1/object/public/equipements/' || id::text || '/%'
  );
