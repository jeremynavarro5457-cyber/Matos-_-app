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
| **Responsable** (`admin`) | Connecté. Peut tout ce que fait un membre, plus la gestion du matériel et des prêts. |

## 3. Tableau des rôles

| Action | Visiteur | Membre | Responsable |
|---|:-:|:-:|:-:|
| S'inscrire (compte toujours créé en rôle membre) | oui | non | non |
| Se connecter, se déconnecter | oui | oui | oui |
| Voir le catalogue et la fiche d'un équipement | non | oui | oui |
| Voir les catégories | non | oui | oui |
| Demander un prêt (à son nom) | non | oui | oui |
| Annuler sa demande (tant qu'elle est « demande ») | non | oui | oui |
| Voir ses propres prêts | non | oui | oui |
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
| `prets` | emprunteur voit les siens ; admin voit tout | membre, uniquement à son nom (`emprunteur_id = auth.uid()`) | emprunteur tant que « demande » ; admin toujours | emprunteur si « demande » ; admin |
| `notes` | membre | membre, uniquement à son nom | auteur | auteur |
| `profiles` | membre | personne (c'est le déclencheur `handle_new_user`) | son propre profil, sans changer le rôle | personne |

> **Point à trancher en phase 3** : faut-il que tous les membres voient tous les prêts, ou seulement les leurs ?
> Le brief dit « voir le catalogue avec la disponibilité ». La disponibilité peut se calculer sans exposer le nom des emprunteurs (fonction `get_disponibilites()`). Je propose donc : un membre ne voit que **ses** prêts, l'admin voit tout.

## 5. Cas particuliers à surveiller
- **Élévation de privilège** : un membre ne doit pas pouvoir faire `update profiles set role = 'admin'`.
- **Usurpation** : un membre ne doit pas pouvoir créer un prêt avec l'`emprunteur_id` d'un autre.
- **Changement de statut** : un membre ne doit pas pouvoir passer son propre prêt de « demande » à « accepté » ou « sorti ».
- **Matériel en réparation** : une demande sur un équipement `en_reparation` doit être refusée.
- **Inscription** : le rôle ne doit jamais venir du formulaire. Un visiteur qui envoie `role: admin` dans les métadonnées de l'inscription doit tout de même obtenir `user` (le déclencheur `handle_new_user` l'ignore, le rôle par défaut est `user`).
- **Fichiers** : un membre ne doit pas pouvoir écrire dans le dossier d'avatar d'un autre, ni dans le bucket des photos d'équipements.
- **API sans connexion** : un appel avec la seule clé publique et sans session doit être refusé.

## 6. Tests de droits
*(à remplir en phase 3, étape 3.3)*

| Cas testé | Rôle simulé | Résultat attendu | Résultat obtenu |
|---|---|---|---|
| | | | |

## 7. Attaques testées
*(à remplir en phase 12)*

| Attaque | Résultat | Faille ? | Correction |
|---|---|---|---|
| Créer un prêt au nom d'un autre | | | |
| Se passer admin | | | |
| Modifier un équipement en tant que membre | | | |
| Envoyer un fichier dans le dossier d'un autre | | | |
| Appeler l'API sans être connecté | | | |
| S'inscrire en envoyant `role: admin` dans les métadonnées | | | |
