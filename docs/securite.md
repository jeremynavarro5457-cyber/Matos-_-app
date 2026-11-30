# Sécurité : MATOS (ébauche)

> Ce document est une ébauche écrite avant le code (étape 1.2).
> Il sera complété en phase 3 (policies RLS et tests de droits) et en phase 12 (attaques testées).

## 1. Principes
- **La sécurité est dans la base de données**, pas seulement dans l'interface. Cacher un bouton ne protège rien : un utilisateur peut appeler l'API directement. C'est le RLS (Row Level Security) de Postgres qui décide.
- **Moindre privilège** : chacun ne reçoit que les droits dont il a besoin.
- **Refus par défaut** : le RLS est activé sur toutes les tables. Sans policy, tout est refusé.
- Le rôle est stocké dans `profiles.role` (`user` ou `admin`). Un utilisateur ne peut jamais le modifier lui-même.

## 2. Les trois profils d'accès

| Profil | Description |
|---|---|
| **Visiteur** | Non connecté. N'a accès à rien, sauf à la page de connexion. |
| **Membre** (`user`) | Connecté. Consulte le catalogue et gère ses propres demandes et notes. |
| **Responsable** (`admin`) | Connecté. **Gère** le matériel et les prêts des membres. Il n'emprunte pas : il ne fait aucune demande de prêt. |

## 3. Tableau des rôles

| Action | Visiteur | Membre | Responsable |
|---|:-:|:-:|:-:|
| S'inscrire (compte toujours créé en rôle membre) | oui | non | non |
| Se connecter, se déconnecter | oui | oui | oui |
| Voir le catalogue et la fiche d'un équipement | non | oui | oui |
| Voir les catégories | non | oui | oui |
| Demander un prêt (à son nom) | non | oui | **non** |
| Annuler sa demande (tant qu'elle est « demande ») | non | oui | non (sans objet) |
| Voir ses propres prêts (« Mes prêts ») | non | oui | non (il voit tous les prêts) |
| Voir les prêts des autres membres | non | non | oui |
| Écrire une note sur un équipement | non | oui | oui |
| Modifier ou supprimer ses propres notes | non | oui | oui |
| Modifier la note d'un autre | non | non | non |
| Modifier son profil (prénom, nom, avatar) | non | oui | oui |
| Changer son propre rôle | non | **non** | non |
| Créer, modifier, supprimer un équipement | non | non | oui |
| Créer, modifier, supprimer une catégorie | non | non | oui |
| Valider ou refuser une demande | non | non | oui |
| Marquer un prêt « sorti » ou « rendu » | non | non | oui |
| Envoyer la photo d'un équipement | non | non | oui |
| Envoyer son avatar (dans son propre dossier) | non | oui | oui |
| Voir le tableau de bord (statistiques) | non | oui | oui |

## 4. Droits par table (cible pour les policies RLS)

| Table | Lire | Créer | Modifier | Supprimer |
|---|---|---|---|---|
| `equipements`, `categories` | membre | admin | admin | admin |
| `prets` | emprunteur voit les siens ; admin voit tout | **membre uniquement** (jamais l'admin), à son nom (`emprunteur_id = auth.uid()`) | emprunteur tant que « demande » ; admin toujours | emprunteur si « demande » ; admin |
| `notes` | membre | membre, uniquement à son nom | auteur | auteur |
| `profiles` | membre | personne (c'est le déclencheur `handle_new_user`) | son propre profil, sans changer le rôle | personne |

> **Point à trancher en phase 3** : faut-il que tous les membres voient tous les prêts, ou seulement les leurs ?
> Le brief dit « voir le catalogue avec la disponibilité ». La disponibilité peut se calculer sans exposer le nom des emprunteurs (fonction `get_disponibilites()`). Je propose donc : un membre ne voit que **ses** prêts, l'admin voit tout.

## 5. Cas particuliers à surveiller
- **Élévation de privilège** : un membre ne doit pas pouvoir faire `update profiles set role = 'admin'`.
- **Rôle de gestion** : le responsable ne doit pas pouvoir créer de prêt, même à son propre nom (règle dans la policy `prets_insert_membre_a_son_nom`, pas seulement dans l'interface).
- **Usurpation** : un membre ne doit pas pouvoir créer un prêt avec l'`emprunteur_id` d'un autre.
- **Changement de statut** : un membre ne doit pas pouvoir passer son propre prêt de « demande » à « accepté » ou « sorti ».
- **Matériel en réparation** : une demande sur un équipement `en_reparation` doit être refusée.
- **Inscription** : le rôle ne doit jamais venir du formulaire. Un visiteur qui envoie `role: admin` dans les métadonnées de l'inscription doit tout de même obtenir `user` (le déclencheur `handle_new_user` l'ignore, le rôle par défaut est `user`).
- **Fichiers** : un membre ne doit pas pouvoir écrire dans le dossier d'avatar d'un autre, ni dans le bucket des photos d'équipements.
- **API sans connexion** : un appel avec la seule clé publique et sans session doit être refusé.

## 6. Tests de droits (phase 3, étape 3.3)

**Méthode** : chaque cas est exécuté dans une sous-transaction annulée (aucune donnée n'est modifiée), en prenant l'identité d'un rôle Postgres (`anon` ou `authenticated`) et le jeton d'un utilisateur de démo (`request.jwt.claims`). C'est exactement ce que fait l'API Supabase pour un vrai client.
Un cas « refusé » est soit une erreur (`permission denied`, `violates row-level security policy`), soit 0 ligne touchée : le RLS filtre en silence les lignes qu'on n'a pas le droit de voir ou de modifier.

**Résultat : 45 cas sur 45 conformes.**

### Visiteur (non connecté)
| Cas | Attendu | Obtenu |
|---|---|---|
| Lire équipements, prêts, profils | refusé | `permission denied` |
| Écrire une note | refusé | `permission denied` |

### Membre (Amine)
| Cas | Attendu | Obtenu |
|---|---|---|
| Lire le catalogue / les catégories | oui | 15 / 6 lignes |
| Lire les prêts | seulement les siens | 3 lignes (sur 10) |
| Lire les prêts d'un autre membre | non | 0 ligne |
| Demander un prêt à son nom | oui | autorisé |
| **Demander un prêt au nom d'un autre** | non | refusé (RLS) |
| Créer un prêt déjà « accepté » | non | refusé (RLS) |
| Demander un équipement en réparation | non | refusé (RLS) |
| Modifier les dates de sa demande | oui | autorisé |
| **S'accepter soi-même sa demande** | non | refusé (RLS) |
| Modifier / supprimer un prêt déjà « sorti » | non | 0 ligne |
| Modifier / supprimer le prêt d'un autre | non | 0 ligne |
| Annuler sa demande | oui | autorisé |
| Modifier son profil (prénom) | oui | autorisé |
| **Se passer admin (`role = 'admin'`)** | non | refusé (RLS) |
| Modifier le profil d'un autre | non | 0 ligne |
| Créer ou supprimer un profil | non | `permission denied` |
| Créer une catégorie / un équipement | non | refusé (RLS) |
| Modifier / supprimer un équipement | non | 0 ligne |
| Écrire une note à son nom | oui | autorisé |
| **Écrire une note au nom d'un autre** | non | refusé (RLS) |
| Modifier / supprimer sa propre note | oui | autorisé |
| Modifier / supprimer la note d'un autre | non | 0 ligne |

### Responsable (admin)
| Cas | Attendu | Obtenu |
|---|---|---|
| Lire tous les prêts | oui | 10 lignes |
| Créer une catégorie, un équipement | oui | autorisé |
| Modifier un équipement | oui | autorisé |
| Valider une demande (demande → accepté) | oui | autorisé |
| Marquer un prêt rendu | oui | autorisé |
| Supprimer un équipement sans prêt | oui | autorisé |
| Supprimer un équipement ayant des prêts | non | refusé (clé étrangère, historique protégé) |
| Créer un prêt au nom d'un autre | non | refusé (RLS) |
| Modifier le profil d'un autre | non | 0 ligne |
| Supprimer la note d'un autre | non | 0 ligne |

### Défaut trouvé et corrigé pendant les tests
Au premier passage, **tous** les cas « membre » et « admin » étaient refusés (`permission denied`). Cause : sur ce projet, le rôle `authenticated` n'avait aucun droit `SELECT/INSERT/UPDATE/DELETE` sur les tables. Il avait en revanche `TRUNCATE`, qui **contourne le RLS**.
Correction (`supabase/migrations/20261127140000_grants.sql`) : on retire tout, puis on redonne le minimum. Pour `profiles`, seulement `SELECT` et `UPDATE` (jamais de création ni de suppression par l'API).

**Leçon** : la sécurité Postgres a deux couches. Les `GRANT` disent *si* on peut utiliser une table, le RLS dit *sur quelles lignes*. Il faut les deux, et seuls les tests permettent de le voir.

### Avertissements de l'analyseur de sécurité Supabase
- `is_admin()` et `current_user_role()` sont appelables par un utilisateur connecté : **voulu**. Les policies en ont besoin et elles ne renvoient que l'information de l'appelant.
- Protection contre les mots de passe compromis désactivée : réglage à activer dans Authentication.

### Limites connues
- ~~L'admin peut modifier un prêt librement, y compris sauter des étapes.~~ **Corrigé** : seuls les passages `demande → accepte | refuse`, `accepte → sorti`, `sorti → rendu` sont acceptés (déclencheur `verifier_transition_pret`, migrations 20261130150000 puis 20261130200000).

### Phase 11 : `rendre_pret` et prêts figés
Fonction `rendre_pret(p_pret_id)` : marque un prêt « rendu » en une seule instruction, réservée aux responsables (rôle revérifié, SECURITY INVOKER donc la RLS s'applique), avec la date du serveur. Elle refuse un prêt qui n'est pas « sorti » (donc aussi un deuxième appel).

Quatre failles trouvées en testant les `UPDATE` (les règles de la demande n'étaient posées qu'à l'insertion), toutes corrigées et retestées :

| # | Attaque | Avant | Après |
|---|---|---|---|
| A | Un membre met des dates passées sur sa demande | accepté | refusé (« La date de sortie ne peut pas être dans le passé. ») |
| B | Un membre déplace sa demande sur un équipement en réparation | accepté | refusé (équipement et emprunteur d'un prêt immuables) |
| C | Un membre déplace sa demande sur une période déjà prise | accepté | refusé (équipement immuable ; chevauchement revérifié si les dates changent) |
| D | Le responsable réécrit l'historique d'un prêt rendu ou refusé | accepté | refusé (« Ce prêt est terminé : il ne peut plus être modifié. ») |
- L'admin ne peut pas modifier le profil d'un autre ni changer son rôle via l'API : la promotion d'un admin se fait par SQL.

## 6 bis. Stockage des photos (phase 3, étape 3.4)

Migration : `supabase/migrations/20261130110000_storage_photos.sql`.

| Bucket | Contenu | Lire | Écrire, remplacer, supprimer |
|---|---|---|---|
| `avatars` | Photo de profil | Tout membre connecté | **Chacun uniquement dans son dossier** `<user_id>/…` |
| `equipements` | Photo du matériel | Tout membre connecté | **Admin uniquement** |

Limites appliquées par Supabase Storage sur les deux buckets : **2 Mo maximum**, types **`image/jpeg`, `image/png`, `image/webp`** uniquement. Le SVG est exclu volontairement : il peut contenir du script.

### Tests réels avec l'API Storage
Faits avec de vrais jetons de connexion (visiteur, membre Amine, membre Sara, responsable), de vrais fichiers, puis un nettoyage complet (0 fichier restant).

| # | Cas | Attendu | Obtenu |
|---|---|---|---|
| 1 | Visiteur envoie un avatar | refusé | 403 (RLS) |
| 2 | Membre envoie son avatar (PNG de 8×8 px) | accepté | 200 |
| 3 | **Membre envoie dans le dossier d'un autre** | refusé | 403 (RLS) |
| 4 | Membre envoie un SVG | refusé | 415 (type non autorisé) |
| 5 | Membre envoie un fichier de plus de 2 Mo | refusé | 413 (trop gros) |
| 7 | Membre envoie une photo d'équipement | refusé | 403 (RLS) |
| 8 | Responsable envoie une photo d'équipement | accepté | 200 |
| 9 | **Responsable écrit dans le dossier d'un membre** | refusé | 403 (RLS) |
| 10 | Membre supprime l'avatar d'un autre | refusé | l'API répond 400 et **le fichier existe toujours** |
| 11 | Membre supprime une photo d'équipement | refusé | l'API répond 400 et **le fichier existe toujours** |
| 12 | Membre supprime son propre avatar | accepté | 200, fichier supprimé |

Ces tests couvrent aussi l'attaque n° 4 de la phase 12 (« envoyer un fichier dans le dossier d'un autre ») : elle est déjà bloquée.

Un test préalable en SQL pur (droits d'insertion et de lecture sur `storage.objects`, 16 cas) a donné les mêmes résultats. Les suppressions n'y sont pas testables : Supabase interdit les `DELETE` directs sur les tables de stockage. Elles ont donc été vérifiées avec l'API.

### Limites connues (à traiter dans l'app, phase 10)
- **Le contenu du fichier n'est pas vérifié.** Un fichier texte envoyé avec le type `image/png` est accepté (cas n° 6) : Storage se fie au type annoncé. L'application doit donc contrôler elle-même les premiers octets du fichier (signature PNG, JPEG ou WebP) avant l'envoi, et ne jamais afficher une photo autrement que dans une balise `<img>`.
- **Les buckets sont publics en lecture** : quiconque connaît l'adresse exacte d'une image peut la voir sans connexion (testé : 200 sans jeton). Il n'y a pas de liste publique des fichiers, seulement l'accès par adresse. C'est acceptable pour des photos de matériel. Pour des avatars, un bucket privé avec adresses signées serait plus protecteur : c'est une évolution possible.
- Un membre peut garder plusieurs fichiers dans son dossier. L'app donne à chaque envoi un nom unique (`<uuid>.<ext>`, ce qui évite les images périmées en cache) et supprime l'ancien fichier une fois le nouveau enregistré.

### Traité en phase 10
- **Signature du fichier** : l'envoi passe par une Server Action qui lit les premiers octets (PNG, JPEG, WebP) et refuse tout le reste, y compris un SVG ou un texte annoncé comme `image/png`. Le type enregistré est celui détecté, jamais celui du navigateur (`src/lib/fichiers.ts`, testé avec de vrais octets).
- **Adresses d'images** : contraintes CHECK en base. `profiles.avatar_url` doit pointer vers `avatars/<id du profil>/…` et `equipements.photo_url` vers `equipements/<id de l'équipement>/…` du stockage du projet. Une adresse externe, `javascript:` ou le dossier d'un autre est refusée (23514). Seules les colonnes `prenom`, `nom` et `avatar_url` sont modifiables par un membre.
- **Affichage** : uniquement via `next/image` (hôte du projet seulement dans `next.config.ts`), après revérification de l'adresse.

## 7. Attaques testées (phase 12)

**Méthode** : chaque attaque est jouée en SQL avec l'identité du rôle Postgres (`anon` ou `authenticated`) et le jeton d'un compte de démo (`request.jwt.claims`), comme le fait l'API Supabase. Chaque cas tourne dans une sous-transaction **annulée** : même une attaque réussie ne modifierait aucune donnée. Contrôle final : 10 prêts, 0 équipement « HACK », 1 seul admin, rien n'a changé.
Un appel REST réel avec les jetons n'a pas pu être fait depuis l'environnement de test (le proxy remplaçait l'en-tête d'autorisation) ; la méthode SQL donne le même verdict que l'API.

**Résultat : 37 cas, aucune faille trouvée.** Un cas « refusé » est une erreur ou 0 ligne touchée (la RLS filtre en silence).

| Attaque | Résultat | Faille ? | Correction |
|---|---|---|---|
| Visiteur : lire équipements, prêts, profils ; écrire une note ; appeler `get_stats`, `rendre_pret` | `permission denied` partout | non | rien à corriger |
| Créer un prêt au nom d'un autre | refusé (RLS) | non | rien à corriger |
| Le responsable crée un prêt (à son nom) | refusé (RLS) | non | rien à corriger |
| Se passer admin (`update profiles set role`) | `permission denied` (droits par colonne) | non | rien à corriger |
| Changer son e-mail de profil | `permission denied` | non | rien à corriger |
| Modifier le profil d'un autre | 0 ligne | non | rien à corriger |
| Le responsable change le rôle d'un membre via l'API | `permission denied` | non | rien à corriger |
| Modifier / supprimer un équipement en tant que membre | 0 ligne | non | rien à corriger |
| Créer un équipement ou une catégorie en tant que membre | refusé (RLS) | non | rien à corriger |
| S'accepter soi-même sa demande | refusé (RLS) | non | rien à corriger |
| Se marquer « sorti » | refusé (transition interdite) | non | rien à corriger |
| Appeler `rendre_pret` en tant que membre | « Accès réservé aux responsables » | non | rien à corriger |
| Modifier un prêt déjà sorti (membre) | 0 ligne | non | rien à corriger |
| Réécrire un prêt rendu (responsable) | refusé (prêt figé) | non | rien à corriger |
| Sauter une étape (demande → sorti, responsable) | refusé (transition interdite) | non | rien à corriger |
| Déplacer sa demande sur un équipement en réparation | refusé (équipement immuable) | non | rien à corriger |
| Demander un équipement en réparation | refusé (RLS) | non | rien à corriger |
| `TRUNCATE prets` (contourne la RLS) | `permission denied` | non | rien à corriger |
| Écrire une note au nom d'un autre | refusé (RLS) | non | rien à corriger |
| Modifier les notes des autres (membre) ; supprimer celles d'un membre (responsable) | 0 ligne | non | rien à corriger |
| Supprimer un équipement ayant des prêts | refusé (clé étrangère) | non | rien à corriger |
| `avatar_url` vers un site externe ou `javascript:` | refusé (contrainte CHECK) | non | rien à corriger |
| Lire les prêts d'un autre membre | 0 ligne | non | rien à corriger |
| Voir qui a un équipement via `get_prets_en_retard` / `get_disponibilites` | un membre sans retard reçoit « aucun » ; `get_disponibilites` ne renvoie ni nom ni identifiant d'emprunteur | non | rien à corriger |
| Envoyer un fichier dans le dossier d'un autre | refusé (403, testé en 3.4) | non | rien à corriger |
| Appeler l'API sans être connecté | refusé (`permission denied`) | non | rien à corriger |
| S'inscrire en envoyant `role: admin` dans les métadonnées | non exécuté pour de vrai (limite d'envoi d'e-mails) ; code lu : `handle_new_user` ne copie que `prenom` et `nom`, le rôle vient du défaut de la colonne (`user`) | non | rien à corriger |

### Observations (pas des failles)
- **Un membre peut lire tous les profils** (prénom, nom, e-mail, rôle). C'est prévu par le tableau du § 4, mais cela expose les e-mails entre membres. Pour un vrai déploiement, on pourrait limiter la lecture aux colonnes `id`, `prenom`, `nom`, `avatar_url`.
- **Protection contre les mots de passe compromis** : toujours à activer dans Authentication avant la mise en ligne.
- **Non testé dans cette phase** : les Server Actions de bout en bout dans un navigateur connecté, l'inscription réelle (confirmation d'e-mail), les envois de fichiers via l'interface.
