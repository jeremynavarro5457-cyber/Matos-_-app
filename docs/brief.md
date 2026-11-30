# Brief : MATOS

## En une phrase
**MATOS** est une application web de prêt de matériel pour toute organisation (association, club, école, entreprise, atelier) qui met des équipements à disposition de ses membres.

## Le problème
Dans la plupart des organisations, le prêt de matériel se gère par messages, tableurs ou carnet papier. Résultat : des doubles réservations, du matériel non rendu que personne ne retrouve, et aucune trace de l'état des équipements.

Personne ne sait en temps réel quel matériel est disponible, qui l'a, et quand il doit revenir.

## La solution
- Les **membres** consultent le catalogue, voient ce qui est disponible et demandent un prêt sur des dates précises.
- Le **responsable** valide ou refuse les demandes, puis marque le matériel « sorti » puis « rendu ».
- Un **tableau de bord** montre les chiffres clés et les prêts en retard.

## Les utilisateurs
| Rôle | Qui | Ce qu'il veut |
|---|---|---|
| **Membre** | Toute personne autorisée à emprunter (étudiant, salarié, adhérent) | Trouver du matériel disponible et le réserver sans passer par 3 messages. |
| **Responsable (admin)** | Le gestionnaire du parc de matériel | Garder le contrôle : valider les demandes, suivre le matériel et relancer les retards. Il **gère** les prêts, il n'en demande pas. |

## Scénario de démonstration : le Club Média
Pour la démo, MATOS est utilisé par le **Club Média** d'une école. Le club possède caméras, appareils photo, micros, ordinateurs, enceintes et outils, et les prête à ses membres. Les données de démonstration (15 équipements, 4 comptes, 10 prêts) reprennent ce contexte.

Le même produit s'adapte à d'autres contextes en changeant uniquement les données :

| Organisation | Matériel prêté |
|---|---|
| Entreprise | Ordinateurs portables, téléphones, vidéoprojecteurs, véhicules de service |
| Bibliothèque | Liseuses, instruments, jeux |
| Fablab ou atelier | Outils, imprimantes 3D, machines |
| Mairie ou association | Tables, sonorisation, barnums |

## Règles de gestion
- Un équipement = un exemplaire (une caméra = une ligne).
- Un équipement ne peut pas être prêté deux fois sur la même période.
- Un équipement « en réparation » ne peut pas être demandé.
- Un prêt suit le cycle : demande → accepté → sorti → rendu (ou refusé).
- Un prêt est « en retard » quand il est sorti et que la date de retour prévue est dépassée.

## Périmètre
**Inclus** : catalogue, demandes de prêt, validation, suivi des retards, notes sur le matériel, photos, tableau de bord.

**Exclu volontairement** :
- gestion de stock avec quantités (consommables) ;
- facturation et paiements ;
- notifications par e-mail ;
- application mobile native.

## Évolutions possibles
Ces points ne sont pas codés, mais ils montrent comment le produit pourrait grandir pour une vraie entreprise :
- plusieurs organisations séparées sur la même application (multi-tenant) ;
- notifications par e-mail pour les retards et les validations ;
- historique d'audit : qui a modifié quoi, et quand ;
- réservation de plusieurs équipements dans une même demande ;
- QR code sur chaque équipement pour le retrouver en un scan.

## Critères de réussite
- Un membre fait une demande de prêt en moins d'une minute.
- Le responsable voit les demandes en attente et les retards sur un seul écran.
- Un membre ne peut jamais modifier le matériel ni les prêts des autres (sécurité testée).
