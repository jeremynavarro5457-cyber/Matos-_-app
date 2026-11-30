-- Une note est un court commentaire : 1000 caractères au maximum (la base
-- bloque aussi les appels directs à l'API qui contourneraient le formulaire).
alter table public.notes
  add constraint notes_contenu_longueur check (length(contenu) <= 1000);
