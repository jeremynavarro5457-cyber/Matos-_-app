# Mise en ligne sur Vercel : checklist (phase 13)

Adresse de production : https://matos-app.vercel.app (déployée le 30/11/2026). Reste à cocher : § 1 (Site URL, mots de passe compromis), § 2 (comptes de démo), § 4 (tests à la main).

À suivre dans l'ordre. Cocher chaque ligne **après l'avoir vérifiée**, pas avant.

## 0. Avant de déployer (dans le dépôt)
- [ ] `npm run lint` et `npm run build` passent sur `main` (état au 30/11/2026 : OK).
- [x] Page de contrôle `/design` supprimée (30/11/2026) ; build : 17 pages, OK.
- [ ] `.env` absent des commits (`git ls-files | grep '^\.env'` ne doit afficher que `.env.example`).
- [ ] Aucune clé `service_role` / secrète dans le code ni dans l'historique (règle 2 de `CLAUDE.md`).

## 1. Supabase (projet `yubvosamkbvxsltfxbkd`) : Authentication
- [ ] **URL Configuration → Site URL** : l'adresse Vercel finale (ex. `https://matos-xxxx.vercel.app`). Sinon les liens des e-mails de confirmation pointent vers `localhost`.
- [ ] **Redirect URLs** : ajouter la même adresse (et l'adresse des déploiements de prévisualisation si besoin, ex. `https://matos-*-<équipe>.vercel.app/**`).
- [ ] **Confirmation d'e-mail** (au choix, à décider) :
  - pour la démo : désactiver « Confirm email » (Sign In / Providers → Email). **Fait le 30/11/2026** ;
  - pour un usage réel : garder la confirmation et configurer un **SMTP** (la limite d'envoi de Supabase bloque l'inscription réelle).
- [ ] **Mots de passe compromis** : activer « Prevent use of leaked passwords » (avertissement `auth_leaked_password_protection` de l'analyseur ; disponible selon l'offre Supabase).
- [ ] Longueur minimale du mot de passe cohérente avec `src/lib/validation/auth.ts`.

## 2. Supabase : comptes de démonstration
- [ ] Décider : garder pour la démo devant le jury, ou supprimer. Mot de passe commun `Matos2026!` = **public** (il est dans `CLAUDE.md`).
- [ ] Si les comptes restent en ligne : changer au moins le mot de passe de `admin@matos.test` (le responsable).
- [ ] Avant la mise en ligne finale : supprimer les comptes de test et créer le vrai responsable (promotion par SQL, jamais par l'interface : `update profiles set role = 'admin' …`, via une migration ou l'éditeur SQL).

## 3. Vercel : projet
- [ ] Importer le dépôt GitHub `Matos-_-app`. Framework détecté : Next.js. Aucune commande à changer (`npm run build`).
- [ ] **Variables d'environnement** (Production **et** Preview), les deux seulement :

  | Nom | Valeur |
  |---|---|
  | `NEXT_PUBLIC_SUPABASE_URL` | `https://yubvosamkbvxsltfxbkd.supabase.co` |
  | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | la clé **publique** (publishable) : Supabase → Project Settings → API Keys |

  Ne jamais ajouter `service_role` ni aucune clé secrète.
- [ ] Lancer le déploiement, puis noter l'adresse obtenue et la reporter dans **Site URL** (§ 1).
- [ ] Vérifier que les images passent : `next.config.ts` n'autorise que le stockage du projet Supabase (`/storage/v1/object/public/**`).

## 4. Tests sur l'adresse en ligne (à faire à la main, puis cocher)
- [ ] Visiteur : `/prets` et `/` redirigent vers `/login`.
- [ ] Connexion membre : tableau de bord, catalogue, fiche, demande de prêt, annulation, « Mes prêts ».
- [ ] Membre sur `/admin/prets` et `/equipements/nouveau` : redirigé ou « Accès réservé ».
- [ ] Connexion responsable : valider, refuser, marquer sorti, marquer rendu ; créer, modifier, supprimer matériel et catégories.
- [ ] Envoi d'une photo d'équipement (responsable) et d'un avatar (membre) : acceptés en PNG / JPEG / WebP, refusés pour un SVG ou un fichier texte renommé en `.png`.
- [ ] Inscription réelle d'un nouveau compte : rôle obtenu = `user` (vérifier dans `profiles`).
- [ ] Déconnexion, puis retour arrière du navigateur : plus d'accès aux pages privées.
- [ ] Console du navigateur et journaux Vercel : aucune erreur, aucun `console.log` oublié.

## 5. Points de sécurité déjà connus (voir `docs/securite.md`)
- 5 avertissements de l'analyseur Supabase « fonction `SECURITY DEFINER` exécutable par `authenticated` » (`current_user_role`, `is_admin`, `get_disponibilites`, `get_periodes_occupees`, `get_stats`) : **voulus**, les policies et l'interface en ont besoin, et chaque fonction ne renvoie que ce que l'appelant a le droit de voir (testé en phase 12).
- Un membre peut lire les e-mails de tous les profils : prévu par le § 4 de `securite.md`, à restreindre si l'application sort du cadre de la démo.
- Les buckets d'images sont publics en lecture (adresse exacte nécessaire, pas de liste publique).

## 6. Après la mise en ligne
- [ ] Mettre à jour `CLAUDE.md` (état d'avancement, adresse de production).
- [ ] Passer à la phase 14 : documentation et démo.
