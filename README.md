# MATOS

Application web de **prêt de matériel** pour toute organisation. Scénario de démonstration : le **Club Média** d'une école (caméras, appareils photo, micros, ordinateurs…).

Les **membres** consultent le catalogue, voient ce qui est disponible et demandent un prêt sur des dates précises. Le **responsable** valide ou refuse, marque le matériel « sorti » puis « rendu », et suit les retards. Il gère les prêts, il n'en demande pas.

Projet d'examen final, Alegria Academy.

**En ligne** : https://matos-app.vercel.app

## Fonctionnalités
- Connexion, inscription, profil (prénom, nom, avatar)
- Catalogue filtrable (nom, catégorie, état, disponibilité) et fiche équipement avec notes
- Demande de prêt avec contrôle des dates et des périodes déjà occupées
- « Mes prêts » (membre) : suivi des statuts, annulation d'une demande
- Gestion des prêts (responsable) : valider, refuser, sorti, rendu ; retards mis en évidence
- Gestion du matériel et des catégories (responsable), photos des équipements
- Tableau de bord différent selon le rôle

## Technologies
Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 · shadcn/ui · react-hook-form + zod · Supabase (Postgres, Auth, Storage) · Vercel.

## Sécurité en bref
Les droits sont dans la **base de données** (Row Level Security), pas seulement dans l'interface : un membre qui appelle l'API directement obtient les mêmes refus. Le rôle se lit en base, jamais depuis un formulaire. 37 attaques ont été jouées en phase 12 : voir `docs/securite.md`.

## Modèle de données
Diagramme des 5 tables et de leurs liens : [`docs/diagramme-donnees.md`](docs/diagramme-donnees.md) (affiché directement par GitHub).

## Lancer le projet en local
Prérequis : Node.js 20 ou plus.

```bash
npm install
cp .env.example .env     # puis renseigner les deux variables ci-dessous
npm run dev              # http://localhost:3000
```

Variables d'environnement (`.env`, jamais commité) :

| Nom | Valeur |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | clé **publique** (publishable). Jamais de clé `service_role`. |

Autres commandes : `npm run build` (build de production), `npm run lint`.

## Base de données
Le schéma, les policies et le stockage sont dans `supabase/migrations/` (source de vérité, à appliquer dans l'ordre des fichiers).

## Comptes de démonstration
Mot de passe commun : voir `CLAUDE.md`. `admin@matos.test` (responsable), `laura@matos.test`, `sara@matos.test`, `lina@matos.test` (membres). **À changer ou supprimer avant un usage réel.**

## Documentation
| Fichier | Contenu |
|---|---|
| `docs/brief.md` | But, utilisateurs, règles de gestion, périmètre, évolutions |
| `docs/ecrans.md` | Les écrans et les parcours |
| `docs/securite.md` | Rôles, droits par table, tests de droits, attaques testées |
| `docs/design-system.md` | Couleurs, statuts, typographie, composants |
| `docs/test-utilisateur.md` | Test du prototype avec des utilisateurs |
| `docs/deploiement.md` | Checklist de mise en ligne sur Vercel |
| `docs/demo.md` | Déroulé de la démonstration devant le jury |
| `prototype/index.html` | Prototype cliquable de référence |
