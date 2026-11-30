# Démonstration MATOS : déroulé pour le jury (10 minutes)

## Avant de commencer (5 minutes de préparation)
- [ ] Application ouverte sur l'adresse en ligne (ou `npm run dev`), **deux fenêtres de navigation** : une normale (membre), une privée (responsable). Évite de se déconnecter en direct.
- [ ] Connecté en `laura@matos.test` dans la première, `admin@matos.test` dans la seconde.
- [ ] Une photo PNG ou JPEG de moins de 2 Mo prête sur le bureau, et un fichier `.svg` pour la démonstration du refus.
- [ ] L'éditeur SQL Supabase ouvert sur un onglet (pour montrer la sécurité en base).
- [ ] **La démo modifie les données** (une demande sera validée, un prêt rendu). Prévoir de recréer des demandes pour une deuxième démonstration.

## 1. Le problème et la solution (1 min)
« Dans un club, le matériel se prête par messages ou sur un carnet : doubles réservations, matériel jamais retrouvé. MATOS donne à chacun la même vue : ce qui est disponible, ce qui est prêté, jusqu'à quand. »

## 2. Parcours membre : Laura (3 min)
1. **Tableau de bord** : ses prêts en cours, le prochain retour.
2. **Catalogue** : filtrer par « disponible », ouvrir une fiche (par exemple la Caméra Sony FX3). Montrer qu'on voit **jusqu'à quand** un équipement est prêté, mais **pas qui** l'a.
3. **Demander un prêt** : choisir deux dates, envoyer, arriver sur « Mes prêts » avec le statut « demande ».
4. **Cas qui ne passe pas** : redemander la même période, ou une date passée : message d'erreur clair en français.
5. **Annuler** sa demande tant qu'elle est « demande ».
6. **Note** sur un équipement : écrire, modifier.

## 3. Parcours responsable : admin (3 min)
1. **Tableau de bord** : chiffres clés, **demandes à valider**, **prêts en retard** (le Portable Dell XPS 15 de Laura est en retard dans les données de démo).
2. **Gestion des prêts** : valider la demande de Laura, puis la marquer « sorti », puis « rendu ». Montrer qu'on ne peut pas sauter une étape.
3. **Matériel** : modifier un équipement, envoyer une photo (PNG accepté, **SVG refusé**).
4. Faire remarquer : le responsable n'a **pas** de bouton « Demander ». Il gère, il n'emprunte pas.

## 4. La sécurité (2 min)
Message clé : **« cacher un bouton ne protège rien, c'est la base qui décide. »**
- Ouvrir `/admin/prets` en tant que Laura : redirigée ou « Accès réservé ».
- Montrer dans `docs/securite.md` § 7 le tableau des **37 attaques** : prêt au nom d'un autre, passage en admin, modification du matériel par un membre, saut d'étape… toutes refusées par la base.
- Citer **une faille trouvée puis corrigée** (phase 11 : un membre pouvait déplacer sa demande sur une période déjà prise ; corrigé par un déclencheur, retesté). Cela montre la démarche : attaquer, corriger, retester.

## 5. Limites et suite (1 min)
- Ce qui n'est pas dans le périmètre : stock avec quantités, paiements, e-mails, application mobile.
- Évolutions possibles : plusieurs organisations, notifications de retard, historique d'audit, QR code par équipement (`docs/brief.md`).
- Dire honnêtement ce qui reste à vérifier (voir « Ce qui a été vérifié » ci-dessous).

## Questions probables du jury
| Question | Réponse courte |
|---|---|
| Pourquoi la sécurité en base et pas dans le code ? | Un utilisateur peut appeler l'API sans passer par l'interface. Seule la base voit tous les chemins. |
| Comment évitez-vous le double prêt ? | Une contrainte d'exclusion Postgres refuse deux prêts qui se chevauchent sur un même équipement. |
| Un membre peut-il se faire admin ? | Non : le rôle n'est jamais lu depuis un formulaire, la colonne n'est pas modifiable par l'API, l'inscription donne toujours `user`. |
| Comment un membre voit-il la disponibilité sans voir les emprunteurs ? | Des fonctions Postgres ne renvoient que « prêté jusqu'au… », jamais l'identité. |
| Et si on envoie un faux fichier image ? | Le serveur lit les premiers octets (signature PNG, JPEG, WebP) et refuse tout le reste, SVG compris. |

## Ce qui a été vérifié, et ce qui ne l'a pas été
| Vérifié | Comment |
|---|---|
| Droits et règles de gestion en base | 45 cas (phase 3) + 37 attaques (phase 12), rôles `anon` / `authenticated` simulés |
| Stockage (droits, taille, type) | tests avec l'API Storage et de vrais jetons (phase 3) |
| Build et lint | `npm run build` et `npm run lint` passent (17 pages) |

| **Pas encore vérifié** | À faire avant le jury |
|---|---|
| Parcours complet dans un navigateur connecté (membre et responsable) | Le faire une fois sur l'adresse en ligne, cases de `docs/deploiement.md` § 4 |
| Envoi de photos et d'avatars via l'interface | idem |
| Inscription réelle d'un nouveau compte | idem (« Confirm email » désactivé : l'inscription doit ouvrir la session tout de suite) |
