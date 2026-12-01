# Diagramme de données

Généré le 01/12/2026 à partir du **vrai schéma** du projet Supabase (colonnes, clés primaires et étrangères, contraintes lues dans la base, pas recopiées de la documentation). La source de vérité reste `supabase/migrations/`.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1 compte = 1 profil"
    CATEGORIES |o--o{ EQUIPEMENTS : "classe"
    EQUIPEMENTS ||--o{ PRETS : "est prêté"
    PROFILES ||--o{ PRETS : "emprunte"
    EQUIPEMENTS ||--o{ NOTES : "reçoit"
    PROFILES ||--o{ NOTES : "écrit"

    AUTH_USERS {
        uuid id PK "géré par Supabase Auth"
    }

    PROFILES {
        uuid id PK, FK "= auth.users.id"
        text prenom "60 car. max"
        text nom "60 car. max"
        text email
        text avatar_url "stockage du projet seulement"
        text role "user ou admin, défaut user"
        timestamptz created_at
        timestamptz updated_at
    }

    CATEGORIES {
        uuid id PK
        text nom UK "50 car. max"
        text couleur "hexadécimal #RRGGBB"
        text description "200 car. max"
        timestamptz created_at
        timestamptz updated_at
    }

    EQUIPEMENTS {
        uuid id PK
        text nom "100 car. max"
        text description "500 car. max"
        text etat "neuf, bon, use, en_reparation"
        text photo_url "stockage du projet seulement"
        uuid category_id FK "facultative"
        timestamptz created_at
        timestamptz updated_at
    }

    PRETS {
        uuid id PK
        uuid equipement_id FK
        uuid emprunteur_id FK
        date date_sortie
        date date_retour_prevue "après date_sortie"
        date date_retour_reelle "seulement si rendu"
        text statut "demande, accepte, sorti, rendu, refuse"
        timestamptz created_at
        timestamptz updated_at
    }

    NOTES {
        uuid id PK
        text contenu "1000 car. max, non vide"
        uuid equipement_id FK
        uuid auteur_id FK
        timestamptz created_at
        timestamptz updated_at
    }
```

## Ce que le diagramme ne dessine pas

| Règle | Où elle est portée |
|---|---|
| Un équipement n'a pas deux prêts `accepte` ou `sorti` aux dates qui se chevauchent | Contrainte d'exclusion `prets_pas_de_chevauchement` |
| Valider une demande refuse les autres demandes qui chevauchent | Déclencheur `prets_refuser_concurrentes` |
| Seuls les passages de statut autorisés : demande → accepte ou refuse, accepte → sorti, sorti → rendu | Déclencheur `verifier_transition_pret` |
| Un prêt rendu ou refusé ne change plus ; équipement et emprunteur d'un prêt sont immuables | Déclencheur `verifier_transition_pret` |
| Disponibilité et retard ne sont **pas stockés** : calculés à partir des prêts | Fonctions `get_disponibilites`, `get_prets_en_retard` |

## Suppressions

| Lien | Si on supprime le parent |
|---|---|
| `equipements.category_id` → `categories` | Refusé (`RESTRICT`) tant que la catégorie contient du matériel |
| `prets.equipement_id` → `equipements` | Refusé (`RESTRICT`) : l'historique est conservé |
| `prets.emprunteur_id` → `profiles` | Refusé (`RESTRICT`) |
| `notes.equipement_id` → `equipements` | Les notes sont supprimées (`CASCADE`) |
| `notes.auteur_id` → `profiles` | Les notes sont supprimées (`CASCADE`) |
| `profiles.id` → `auth.users` | Le profil est supprimé (`CASCADE`) |
