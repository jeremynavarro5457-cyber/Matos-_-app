# MATOS : mode d'emploi du projet

@AGENTS.md

## But
**MATOS** est une application web de prêt de matériel pour toute organisation. Scénario de démonstration : le **Club Média** d'une école. Projet d'examen final (Alegria Academy). Détail : `docs/brief.md`.

Les membres consultent le catalogue et demandent un prêt. Le **responsable** valide, marque « sorti » puis « rendu », et gère le matériel. **Le responsable ne demande jamais de prêt : il gère.**

## Stack
- **Next.js 16** (App Router, dossier `src/`), **React 19**, **TypeScript strict**
- **Tailwind CSS v4** (tokens dans `src/app/globals.css`, bloc `@theme`), **shadcn/ui** (style `base-nova`, composants dans `src/components/ui/`, ils nous appartiennent)
- **react-hook-form + zod** pour tous les formulaires, **lucide-react** pour les icônes, **sonner** pour les notifications
- **Supabase** (Postgres, Auth, Storage) via `@supabase/ssr`. Projet `yubvosamkbvxsltfxbkd` (région eu-west-1)
- Déploiement : Vercel, production sur https://matos-app.vercel.app (déployé par l'utilisateur le 30/11/2026)

**Next 16 diffère des versions précédentes** (ex. `proxy.ts` remplace `middleware.ts`). Avant d'écrire du code qui en dépend, lire le guide correspondant dans `node_modules/next/dist/docs/`.

## Commandes
```bash
npm run dev     # serveur local
npm run build   # build de production (doit passer avant chaque push)
npm run lint    # ESLint
```

## Documents de référence (à lire avant de coder)
| Fichier | Contenu |
|---|---|
| `docs/brief.md` | But, utilisateurs, règles de gestion, périmètre |
| `docs/ecrans.md` | Les écrans, ce qu'on y voit et fait, les parcours |
| `docs/securite.md` | Rôles, droits par table, tests de droits, limites connues |
| `docs/design-system.md` | Couleurs, statuts, typographie, composants, contrastes |
| `prototype/index.html` | Prototype cliquable validé par des utilisateurs : référence visuelle et fonctionnelle |
| `supabase/migrations/` | Source de vérité du schéma, des policies et du stockage |

## Modèle de données (schéma `public`)
Toutes les tables ont `created_at` et `updated_at` (mis à jour par déclencheur).

| Table | Colonnes principales |
|---|---|
| `profiles` | `id` (= `auth.users.id`), `prenom`, `nom`, `email`, `avatar_url`, `role` (`user` / `admin`) |
| `categories` | `nom` (unique), `couleur`, `description` |
| `equipements` | `nom`, `description`, `etat` (`neuf`, `bon`, `use`, `en_reparation`), `photo_url`, `category_id` |
| `prets` | `equipement_id`, `emprunteur_id`, `date_sortie`, `date_retour_prevue`, `date_retour_reelle`, `statut` (`demande`, `accepte`, `sorti`, `rendu`, `refuse`) |
| `notes` | `contenu`, `equipement_id`, `auteur_id` |

Règles portées par la base :
- **Un équipement = un exemplaire** (pas de stock).
- Un équipement n'a pas deux prêts `accepte` / `sorti` qui se chevauchent (contrainte d'exclusion).
- `date_retour_prevue > date_sortie`.
- **La disponibilité et le retard ne sont pas stockés** : « prêté » = un prêt `accepte` ou `sorti` ; « en retard » = prêt `sorti` dont `date_retour_prevue` est dépassée.
- `handle_new_user` crée un profil à l'inscription, **toujours avec le rôle `user`**.
- Suppression d'un équipement, d'une catégorie ou d'un emprunteur ayant des prêts : refusée (`on delete restrict`).

Stockage : buckets `avatars` (dossier `<user_id>/…`, chacun dans le sien) et `equipements` (admin seulement). 2 Mo, JPEG / PNG / WebP uniquement.

## Rôles et droits
| | Visiteur | Membre (`user`) | Responsable (`admin`) |
|---|:-:|:-:|:-:|
| Catalogue, fiches, catégories, notes (lire) | non | oui | oui |
| Demander un prêt, annuler sa demande, « Mes prêts » | non | oui | **non** |
| Voir les prêts | non | **les siens seulement** | tous |
| Écrire, modifier, supprimer **ses** notes | non | oui | oui |
| Créer / modifier / supprimer matériel et catégories | non | non | oui |
| Valider, refuser, marquer sorti ou rendu | non | non | oui |
| Changer son rôle | non | non | non |

Un membre ne voit jamais **qui** a un équipement : seulement s'il est disponible et jusqu'à quand.

## Pages (routes)
`/login` · `/inscription` · `/` (tableau de bord) · `/equipements` (catalogue) · `/equipements/[id]` (fiche) · `/equipements/[id]/demande` · `/prets` (membre) · `/admin/prets` (gestion, admin) · `/categories` · `/profil`

Un visiteur est redirigé vers `/login`. Un membre qui ouvre une page admin est redirigé ou voit « Accès réservé ».

## Règles à ne jamais enfreindre
1. **La sécurité est dans la base** (RLS), jamais seulement dans l'interface. Cacher un bouton ne protège rien. Toute règle de droit existe aussi en policy.
2. **Jamais de clé `service_role` ni de clé secrète** dans le code client, dans un fichier versionné, dans un commit ou dans la conversation. Seules l'URL du projet et la clé publique (publishable) sont côté navigateur.
3. **`.env` n'est jamais commité.** `.env.example` (sans valeurs) l'est.
4. **Le rôle ne vient jamais d'un formulaire ni des métadonnées de l'utilisateur.** Il se lit en base (`profiles.role`).
5. **Chaque changement de schéma, de policy ou de stockage = un fichier dans `supabase/migrations/`**, puis appliqué. Pas de modification « à la main » sans migration.
6. **Dans les policies** : `(select auth.uid())` (pas `auth.uid()` nu), `with check` sur toute écriture, `to authenticated`. Toute nouvelle table : RLS activé **et** `GRANT` minimal (le rôle `authenticated` n'a aucun droit par défaut sur ce projet).
7. **Toute entrée utilisateur est validée avec zod** côté serveur (la validation côté client est un confort, pas une protection).
8. **Fichiers envoyés** : vérifier les premiers octets (signature PNG / JPEG / WebP), jamais de SVG, afficher uniquement via `<img>` / `next/image`. Storage ne vérifie que le type annoncé.
9. **Ne jamais exposer l'identité d'un emprunteur à un autre membre** (utiliser les fonctions Postgres de disponibilité, pas une lecture de `prets`).

## Conventions de code
- Composants serveur par défaut ; `"use client"` seulement si nécessaire (formulaires, interactions).
- Mutations par **Server Actions**, avec validation zod et vérification du rôle au début de chaque action.
- Droits d'affichage centralisés dans `src/lib/permissions.ts`. Appels `supabase.rpc` validés par zod dans `src/lib/rpc.ts`.
- Clients Supabase : un pour le serveur, un pour le navigateur (`@supabase/ssr`). Types générés depuis le vrai schéma dans `src/types/database.ts`.
- **Interface en français**, phrases courtes, erreurs qui disent quoi corriger. Dates affichées en `fr-FR`.
- **Design** : suivre `docs/design-system.md` à la lettre (thème bleu nuit uniquement, couleurs via les tokens Tailwind, jamais de couleur codée en dur dans un composant). Un statut = couleur **et** texte. Focus visible, contrastes ≥ 4,5:1, `prefers-reduced-motion` respecté.
- Pas de `any`. Pas de `console.log` oublié. Pas de dépendance ajoutée sans la justifier.

## Variables d'environnement (`.env`, jamais commité)
```
NEXT_PUBLIC_SUPABASE_URL=https://yubvosamkbvxsltfxbkd.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<clé publique du projet>
```

## Comptes de démonstration (base de démo, mot de passe `Matos2026!`)
`admin@matos.test` (responsable) · `laura@matos.test` · `sara@matos.test` · `lina@matos.test` (membres). À changer ou supprimer avant la mise en ligne finale.

## Façon de travailler
- Avancer **étape par étape** (plan en phases) et expliquer ce qu'on fait et pourquoi : l'utilisateur est en formation et présentera le projet à un jury.
- Avant de proposer qu'une étape est finie : `npm run build` et `npm run lint` passent, et la fonctionnalité a été **vraiment testée** (navigateur ou test de droits), pas seulement lue.
- Dire clairement ce qui n'a pas été vérifié.
- Commits courts en français, poussés sur `main`.

## État d'avancement
- Fait : cadrage, base de données, RLS, stockage, design system, prototype testé, projet Next.js créé, CLAUDE.md, tokens du design system (`globals.css` ; la page de contrôle `/design` a été supprimée avant la mise en ligne), variables d'environnement, authentification (phase 7 : clients Supabase, `proxy.ts`, `/login`, `/inscription`, déconnexion, `getCurrentUser`).
- « Confirm email » désactivé dans Supabase (30/11/2026) : l'inscription ouvre la session directement. L'inscription réelle reste à tester sur l'adresse en ligne.
- Fait aussi (phase 8, pages en lecture) : fonctions Postgres `get_disponibilites`, `get_prets_en_retard`, `get_stats` (migration appliquée), barre latérale selon le rôle, tableau de bord membre et admin, catalogue filtrable, fiche équipement, catégories.
- Fait aussi (phase 9, début) : demande de prêt (`/equipements/[id]/demande`, déclencheur `verifier_demande_pret`, fonction `get_periodes_occupees`), `/prets` (filtre, annulation d'une demande), `/admin/prets` (valider, refuser, sorti, rendu ; déclencheur `verifier_transition_pret` : seuls les passages autorisés), notes sur la fiche équipement (écrire, modifier, supprimer les siennes ; 1000 caractères max en base), matériel pour le responsable (`/equipements/nouveau`, `/equipements/[id]/modifier`, suppression refusée si l'équipement a des prêts ; sans photo, prévue en phase 10), catégories pour le responsable (`/categories/nouveau`, `/categories/[id]/modifier`, suppression refusée si elles contiennent du matériel ; couleur hexadécimale et longueurs contrôlées en base), `/profil` (prénom et nom ; e-mail et rôle en lecture seule ; seules les colonnes `prenom` et `nom` sont modifiables par un membre, droits par colonne). Règles testées en base avec les rôles `authenticated` simulés ; l'interface n'a pas encore été testée dans un navigateur connecté.
- Fait aussi (phase 10) : photos des équipements (responsable, depuis `/equipements/[id]/modifier`) et avatar (`/profil`) ; contrôle des premiers octets côté serveur, adresses limitées au stockage du projet par contraintes CHECK, affichage via `next/image`. Les envois n'ont pas encore été testés de bout en bout dans un navigateur connecté.
- Fait aussi (phase 11) : fonction `rendre_pret` (utilisée par « Marquer rendu »), prêts rendus ou refusés figés, équipement et emprunteur d'un prêt immuables, règles de la demande revérifiées quand ses dates changent (4 failles d'UPDATE corrigées, voir `docs/securite.md`).
- Fait aussi (phase 12, red team en base) : 37 attaques jouées avec les rôles `anon` et `authenticated` simulés (tableau dans `docs/securite.md` § 7), aucune faille trouvée, rien modifié. Pas encore testé : l'interface dans un navigateur connecté, l'inscription réelle.
- Fait aussi (phase 14) : `README.md` réécrit, `docs/demo.md` (déroulé de la démo, questions du jury, ce qui est vérifié ou non), `docs/deploiement.md` (checklist Vercel).
- Fait aussi (phase 13) : projet Vercel créé et déployé (https://matos-app.vercel.app). Tests à la main sur l'adresse en ligne faits par l'utilisateur le 30/11/2026 (redirection visiteur, connexion, inscription, parcours) : tout fonctionne, d'après l'utilisateur. Non revérifiés par Claude (hôte bloqué depuis son environnement).
- À venir : réglages Supabase à confirmer (Site URL, mots de passe compromis, comptes de démo), répétition de la démo (`docs/demo.md`).
