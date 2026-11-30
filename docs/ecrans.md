# Écrans et parcours : MATOS

Légende : 👤 membre · 🛠️ responsable (admin) · 🌐 visiteur

> Règle de visibilité retenue (option A) : un membre ne voit que **ses propres prêts**.
> Il voit en revanche si un équipement est disponible ou prêté, et jusqu'à quelle date,
> sans savoir *qui* l'a. L'admin voit tous les prêts.

---

## 1. Les écrans (10 au total, avec l'inscription)

### 1. Connexion `/login` 🌐
- **On voit** : un formulaire e-mail et mot de passe, le nom MATOS, un lien « Créer un compte ».
- **On peut** : se connecter. Un message d'erreur clair apparaît si les identifiants sont faux.
- **Règle** : un visiteur qui ouvre une autre page est redirigé ici. Un utilisateur déjà connecté est renvoyé au tableau de bord.

### 1 bis. Inscription `/inscription` 🌐
- **On voit** : un formulaire prénom, nom, e-mail, mot de passe (avec confirmation), un lien « J'ai déjà un compte ».
- **On peut** : créer son compte.
- **Validation** : prénom et nom obligatoires, e-mail valide, mot de passe d'au moins 8 caractères, les deux mots de passe identiques.
- **Règle de sécurité** : tout nouveau compte reçoit le rôle **membre**. Le rôle n'est jamais choisi par l'utilisateur ; seul un admin existant peut promouvoir quelqu'un.
- **Résultat** : le profil est créé automatiquement par le déclencheur `handle_new_user`. Selon la configuration Supabase, l'utilisateur confirme son e-mail puis arrive sur le tableau de bord.

### 2. Tableau de bord `/` 👤 🛠️
- **On voit (membre)** : ses prêts en cours, le prochain retour à faire, un raccourci vers le catalogue.
- **On voit (admin)** : les chiffres clés (équipements, disponibles, prêtés, en réparation), les **demandes à valider** (avec « Valider » et « Refuser » directement), la liste des **prêts en retard**. Le responsable n'a pas de « mes prêts » : il ne demande pas de matériel.
- **On peut** : cliquer vers une demande à traiter (admin) ou vers un prêt (membre).

### 3. Catalogue `/equipements` 👤 🛠️
- **On voit** : la liste des équipements avec photo, nom, catégorie, état et **disponibilité** (disponible, prêté jusqu'au …, en réparation).
- **On peut** : rechercher par nom, filtrer par catégorie, par état, par disponibilité. Ouvrir une fiche.
- **Admin en plus** : bouton « Ajouter un équipement ».

### 4. Fiche d'un équipement `/equipements/[id]` 👤 🛠️
- **On voit** : photo, nom, description, catégorie, état, disponibilité, les notes des membres.
- **Membre** : voit ses propres prêts passés sur cet équipement.
- **Admin** : voit l'historique complet des prêts (qui, quand, statut).
- **On peut** : demander un prêt (si l'équipement n'est pas en réparation), écrire une note, modifier ou supprimer ses propres notes.
- **Admin en plus** : modifier ou supprimer l'équipement, changer sa photo.

### 5. Demande de prêt `/equipements/[id]/demande` 👤 (membres uniquement)
- **On voit** : l'équipement concerné, deux dates (sortie, retour prévu).
- **On peut** : envoyer la demande.
- **Validation** : le retour doit être après la sortie ; la sortie ne peut pas être dans le passé ; l'équipement ne doit pas être déjà prêté sur cette période ni en réparation.
- **Résultat** : le prêt est créé au statut « demande » et l'utilisateur arrive sur « Mes prêts ».
- **Accès** : le responsable ne fait pas de demande, il les gère. Le bouton « Demander » n'existe pas pour lui, et la base refuse aussi l'écriture.

### 6. Mes prêts `/prets` 👤 (membres uniquement)
- **On voit** : la liste de ses propres prêts avec un badge de statut (demande, accepté, sorti, rendu, refusé, en retard), les dates et l'équipement.
- **On peut** : filtrer par statut, annuler une demande tant qu'elle est au statut « demande ».
- **Accès** : le responsable n'a pas cet écran (il a la gestion des prêts).

### 7. Gestion des prêts `/admin/prets` 🛠️
- **On voit** : tous les prêts de tous les membres, avec emprunteur, équipement, dates, statut. Les demandes en attente et les retards sont mis en évidence.
- **On peut** : filtrer par statut, valider ou refuser une demande, marquer « sorti », marquer « rendu ».
- **Règle** : seuls les passages autorisés sont proposés (demande → accepté ou refusé ; accepté → sorti ; sorti → rendu).
- **Accès** : réservé aux admins. Un membre qui tape l'adresse est redirigé.

### 8. Catégories `/categories` 👤 🛠️
- **On voit** : la liste des catégories avec leur couleur et le nombre d'équipements.
- **On peut** : cliquer pour filtrer le catalogue sur cette catégorie.
- **Admin en plus** : créer, modifier, supprimer une catégorie (suppression refusée si elle contient du matériel).

### 9. Profil `/profil` 👤 🛠️
- **On voit** : prénom, nom, e-mail, avatar, rôle (en lecture seule).
- **On peut** : modifier prénom et nom, envoyer ou changer son avatar, se déconnecter.
- **Règle** : le rôle ne peut pas être modifié ici.

---

## 2. Les parcours

### Parcours 0 : s'inscrire 🌐
1. J'ouvre MATOS : je suis redirigé vers `/login`.
2. Je clique sur « Créer un compte ».
3. Je remplis prénom, nom, e-mail, mot de passe, et j'envoie.
4. Mon compte et mon profil (rôle membre) sont créés ; j'arrive sur le tableau de bord.

*Cas d'erreur : e-mail déjà utilisé, mot de passe trop court ou différent de la confirmation : un message clair s'affiche.*

### Parcours A : emprunter une caméra 👤
1. Je me connecte (`/login`) et j'arrive sur le tableau de bord.
2. J'ouvre le **catalogue** et je filtre sur « Audio-vidéo » et « Disponible ».
3. J'ouvre la **fiche** de la caméra Sony FX3 : je lis les notes des autres membres.
4. Je clique sur « Demander un prêt ».
5. Je choisis la date de sortie et la date de retour, puis j'envoie.
6. J'arrive sur **Mes prêts** : ma demande apparaît au statut « demande ».
7. Plus tard, le statut passe à « accepté », puis « sorti » : je vois le changement dans Mes prêts.

*Cas d'erreur : retour avant la sortie, période déjà prise, équipement en réparation : un message clair s'affiche et rien n'est créé.*

### Parcours B : valider une demande 🛠️
1. Je me connecte et je vois sur le tableau de bord « 3 demandes en attente ».
2. Je clique et j'arrive sur **Gestion des prêts**, filtrée sur « demande ».
3. J'ouvre une demande : je vois l'emprunteur, l'équipement, les dates.
4. Je clique sur « Valider » (ou « Refuser »).
5. Le jour de la remise, je clique sur « Marquer sorti ».
6. Au retour, je clique sur « Marquer rendu » : l'équipement redevient disponible.

### Parcours C : suivre un retard 🛠️
1. Le tableau de bord affiche « 1 prêt en retard ».
2. J'ouvre la liste : je vois l'emprunteur, l'équipement et le nombre de jours de retard.
3. Je contacte la personne, puis je marque « rendu » à la restitution.

### Parcours D : ajouter du matériel 🛠️
1. Dans le **catalogue**, je clique sur « Ajouter un équipement ».
2. Je renseigne nom, description, catégorie, état, photo.
3. J'enregistre : l'équipement apparaît dans le catalogue, disponible.

### Parcours E : laisser une note 👤
1. J'ouvre la fiche d'un équipement que j'ai emprunté.
2. J'écris une note (« objectif à nettoyer »).
3. Elle apparaît pour tous les membres ; je peux la modifier ou la supprimer, mais pas celle d'un autre.

---

## 3. Navigation

Visiteur : uniquement `/login` et `/inscription`.

| Élément | Membre | Admin |
|---|:-:|:-:|
| Tableau de bord | oui | oui |
| Catalogue | oui | oui |
| Catégories | oui | oui |
| Mes prêts | oui | non |
| Gestion des prêts | non | oui |
| Profil / déconnexion | oui | oui |

---

## 4. À valider
- Manque-t-il un écran ou une action ?
- Les 6 parcours couvrent-ils ce que tu veux montrer au prof ?
