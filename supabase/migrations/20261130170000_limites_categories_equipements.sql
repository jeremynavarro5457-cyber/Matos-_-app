-- Formats et longueurs portés par la base (les appels directs à l'API
-- contournent les formulaires : la base doit refuser aussi).
-- La couleur d'une catégorie est injectée dans un style : hexadécimal strict.
alter table public.categories
  add constraint categories_couleur_hex check (couleur ~ '^#[0-9a-fA-F]{6}$'),
  add constraint categories_nom_longueur check (length(nom) <= 50),
  add constraint categories_description_longueur check (description is null or length(description) <= 200);

alter table public.equipements
  add constraint equipements_nom_longueur check (length(nom) <= 100),
  add constraint equipements_description_longueur check (description is null or length(description) <= 500);
