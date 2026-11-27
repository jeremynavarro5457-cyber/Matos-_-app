# Brief : MATOS

## Contexte (fictif)
Le Club Média d'une école possède du matériel partagé : caméras, appareils photo, micros, ordinateurs, enceintes, outils. Aujourd'hui, les prêts se gèrent par messages et sur un carnet papier. Résultat : des doubles réservations, du matériel non rendu que personne ne retrouve, et aucune trace de l'état du matériel.

## Le problème
Personne ne sait en temps réel quel matériel est disponible, qui l'a, et quand il doit revenir.

## La solution
**MATOS** est une application web de prêt de matériel :
- les membres consultent le catalogue, voient ce qui est disponible et demandent un prêt sur des dates précises ;
- le responsable valide ou refuse les demandes, puis marque le matériel « sorti » puis « rendu » ;
- un tableau de bord montre les chiffres clés et les prêts en retard.

## Les utilisateurs
| Rôle | Qui | Ce qu'il veut |
|---|---|---|
| **Membre** | Étudiant du club | Trouver du matériel disponible et le réserver sans passer par 3 messages. |
| **Responsable (admin)** | Gestionnaire du club | Garder le contrôle : valider les demandes, suivre le matériel et relancer les retards. |

## Règles de gestion
- Un équipement = un exemplaire (une caméra = une ligne).
- Un équipement ne peut pas être prêté deux fois sur la même période.
- Un équipement « en réparation » ne peut pas être demandé.
- Un prêt suit le cycle : demande → accepté → sorti → rendu (ou refusé).
- Un prêt est « en retard » quand il est sorti et que la date de retour prévue est dépassée.

## Périmètre
**Inclus** : catalogue, demandes de prêt, validation, suivi des retards, notes sur le matériel, photos, tableau de bord.
**Exclu** (volontairement) : gestion de stock avec quantités, paiements, notifications par e-mail, application mobile native.

## Critères de réussite
- Un membre fait une demande de prêt en moins d'une minute.
- Le responsable voit les demandes en attente et les retards sur un seul écran.
- Un membre ne peut jamais modifier le matériel ni les prêts des autres (sécurité testée).
