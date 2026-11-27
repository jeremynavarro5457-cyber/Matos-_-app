# Design system : MATOS

Direction retenue : **bleu nuit, ludique mais professionnel**.
Inspiration : interface sombre à panneaux arrondis empilés, grosses tuiles colorées avec chiffres en relief, boutons en contour.
Maquette de référence : https://claude.ai/artifact/5MHpaCapTaqwKSbz1UKhiZ

> Règle d'or : **les couleurs vives et le relief sont réservés aux tuiles, aux statuts et au logo.** Tout le reste reste sobre. C'est ce qui garde l'interface « pro » malgré son côté ludique.

Ce document est la source de vérité pour `globals.css` (`@theme`, étape 6.3). Les noms ci-dessous deviendront des variables CSS.

---

## 1. Couleurs

### Surfaces (du plus profond au plus clair)
| Token | Valeur | Usage |
|---|---|---|
| `--bg` | `#12172F` | Fond de la page |
| `--panel` | `#1A2040` | Grands panneaux (barre latérale, colonne d'activité) |
| `--card` | `#232A52` | Cartes et lignes de liste |
| `--card2` | `#2B3361` | Élément actif, message système, survol |
| `--line` | `#38427C` | Séparateurs décoratifs uniquement (voir §7) |
| `--line-strong` | `#6E7BC0` | Bordures de champs de formulaire |

### Texte
| Token | Valeur | Usage |
|---|---|---|
| `--ink` | `#F2F4FF` | Texte principal |
| `--muted` | `#A5ADD8` | Texte secondaire, légendes |

### Accents (rôles)
| Token | Valeur | Rôle |
|---|---|---|
| `--blue` | `#4B7BFF` | Action principale, focus, bordure des boutons |
| `--blue-d` | `#3560E6` | Fond du bouton survolé, tuile bleue |
| `--violet` / `--violet-d` | `#7B4DFF` / `#6339E6` | Tuile « à traiter » (demandes) |
| `--coral` / `--coral-d` | `#F5506A` / `#D92B45` | Tuile « alerte » (retards), erreurs |
| `--green` | `#3DDC97` | Succès, disponible |
| `--orange` | `#FF9A55` | Filtre Photo, avertissement |

### Dégradés des tuiles
Le dégradé va du ton clair (haut gauche) au ton foncé (à partir de 60 %). **Le texte se place toujours dans la partie foncée**, en bas de la tuile.
| Tuile | Dégradé | Extrusion du chiffre |
|---|---|---|
| Bleue | `#5A88FF` → `#3560E6` | `#2347C2` puis `#1B3AA3` |
| Violette | `#8D63FF` → `#6339E6` | `#4A26B8` puis `#3A1C98` |
| Corail | `#F5506A` → `#D92B45` | `#9E1730` puis `#7E0F25` |

---

## 2. Statuts

Un statut n'est **jamais** indiqué par la couleur seule : il y a toujours un texte, et un point de la même couleur. Forme : pilule à contour 2 px, fond transparent, texte et contour de la même couleur.

### Statuts de prêt
| Statut en base | Libellé affiché | Couleur | Contraste sur `--card` |
|---|---|---|---|
| `demande` | Demande envoyée | `#B49AFF` (violet clair) | 5,9:1 |
| `accepte` | Accepté · dès le … | `#86A8FF` (bleu clair) | 5,9:1 |
| `sorti` | Sorti · retour le … | `#FFB36B` (orange clair) | 7,8:1 |
| `rendu` | Rendu | `#9AA4D6` (gris-bleu) | 5,7:1 |
| `refuse` | Refusé | `#FF7B8E` (corail clair) | 5,6:1 |
| *(calculé)* | **En retard · N jours** | `#FF7B8E` + icône « ! » | 5,6:1 |

> « En retard » n'est pas un statut stocké : c'est un prêt `sorti` dont la date de retour prévue est dépassée (voir `get_prets_en_retard()`). Il remplace visuellement « Sorti ».

### États du matériel
| État en base | Libellé | Couleur |
|---|---|---|
| `neuf` | Neuf | `#3DDC97` (vert) |
| `bon` | Bon état | `#86A8FF` (bleu clair) |
| `use` | Usé | `#FFB36B` (orange clair) |
| `en_reparation` | En réparation | `#9AA4D6` (gris-bleu) + équipement non empruntable |

### Disponibilité (catalogue)
| Cas | Libellé | Couleur |
|---|---|---|
| Libre | Disponible | `#3DDC97` |
| Prêté | Prêté jusqu'au … | `#FFB36B` |
| En réparation | En réparation | `#9AA4D6` |

---

## 3. Typographie

| Rôle | Police | Poids | Usage |
|---|---|---|---|
| Titres, logo, chiffres | **Fredoka** | 500 à 700 | Arrondie et ludique, utilisée avec retenue |
| Texte, boutons, formulaires | **Nunito** | 400 à 800 | Lisible, chaleureuse |

Repli : `system-ui, sans-serif`. Polices chargées via `next/font/google` (pas de requête externe au runtime).

| Niveau | Taille | Poids | Police |
|---|---|---|---|
| Chiffre de tuile | 6,4 rem | 700 | Fredoka |
| Titre de page (h1) | 1,7 rem | 600 | Fredoka |
| Titre de section (h2) | 1,25 rem | 600 | Fredoka |
| Titre de carte (h4) | 1 rem | 800 | Nunito |
| Texte | 0,94 rem (15 px) | 400 à 600 | Nunito |
| Légende, statut | 0,78 à 0,86 rem | 700 à 800 | Nunito |

Interligne du texte : 1,45. Largeur de lecture maximale : 65 caractères.

---

## 4. Le logo MATOS en relief

Texte « MATOS » en Fredoka 700, 2,15 rem, espacement de lettres 0,03 em, couleur de face `#B9CCFF`.
Le relief est fait **en CSS pur** (net sur tous les écrans, aucune image) :

```css
.logo {
  font-family: var(--font-head);
  font-weight: 700;
  color: #B9CCFF;
  text-shadow:
    -1px -1px 0 #EAF0FF,                       /* reflet haut gauche */
    1px 1px 0 #6E8EF5, 2px 2px 0 #6384F0,
    3px 3px 0 #587AEA, 4px 4px 0 #4D70E3,
    5px 5px 0 #4366DB, 6px 6px 0 #3A5CD2,     /* extrusion en bleus de plus en plus foncés */
    8px 12px 14px rgba(5, 8, 25, .55);         /* ombre portée */
}
```
Le logo est un texte réel (`aria-label="MATOS"`), jamais une image. Il apparaît seulement dans la barre latérale et sur la page de connexion.

Chiffres en relief des tuiles : même principe, rotation de −6°, extrusion de 8 px dans les deux tons foncés de la tuile.
**Le chiffre est décoratif (`aria-hidden`) et doit être répété en texte** dans le titre de la tuile (classe `sr-only`), pour les lecteurs d'écran.

---

## 5. Espacements, arrondis, ombres

### Espacements
Échelle de base 4 px : `4, 8, 12, 16, 20, 24, 32`. Écart entre blocs : 16 px. Remplissage de panneau : 20 px.

### Arrondis (très marqués, c'est la signature du style)
| Élément | Rayon |
|---|---|
| Panneau | 28 px |
| Tuile | 30 px |
| Carte / ligne de liste | 26 px |
| Vignette d'équipement | 18 px |
| Champ de recherche, boutons, statuts | 999 px (pilule) |
| Bouton de filtre | 16 px |
| Avatar | 50 % |

### Ombres
- Tuile : `0 18px 30px -14px rgba(0,0,0,.55)`
- Ligne de liste : `0 10px 20px -14px rgba(0,0,0,.6)`
- Bouton survolé : ombre pleine de 5 px en bleu foncé `#20409B` et relèvement de 2 px (le bouton « s'enfonce » au clic).

---

## 6. Composants de base

| Composant | Description |
|---|---|
| **Bouton d'action** | Pilule, fond transparent, contour 2 px `--blue`, texte `--ink`. Survol : fond `--blue-d`, relèvement. Clic : enfoncement. Désactivé : contour `--line`, texte `--muted`. |
| **Bouton de filtre** | Contour 2 px dans sa couleur (violet, orange, bleu, vert, rose). Actif : fond plein, texte sombre `#0E1330`. |
| **Bouton d'envoi** | Rond 40 px, fond `--blue`, texte sombre, ombre pleine. |
| **Pastille de statut** | Pilule à contour, point + texte (voir §2). |
| **Tuile** | Dégradé, grand chiffre en relief, titre, phrase d'aide, flèche ronde. Survol : montée de 4 px. |
| **Ligne d'équipement** | Vignette 52 px, nom, catégorie et état, pastille de disponibilité, bouton d'action. |
| **Avatar** | Cercle 38 px, initiales en police titre, fond pastel. |
| **Message d'activité** | Avatar, nom, heure, texte. Le « message système » (retard, validation) a un fond `--card2`. |
| **Champ de saisie** | Fond `--card`, bordure 2 px `--line-strong`, rayon pilule. |
| **État vide** | Carte avec un message qui dit quoi faire (« Aucun équipement ne correspond à ce filtre »). |

Composants shadcn/ui à utiliser comme base, restylés avec ces tokens : `Button`, `Input`, `Select`, `Dialog`, `Form`, `Badge`, `Avatar`, `Skeleton`, `Sonner` (notifications).

---

## 7. Accessibilité (contrastes vérifiés, WCAG AA)

Calculés avec la formule WCAG. Seuil : **4,5:1** pour le texte, **3:1** pour le grand texte et les contours de contrôles.

| Combinaison | Ratio | Verdict |
|---|---|---|
| `--ink` sur `--bg` / `--panel` / `--card` / `--card2` | 16,1 / 14,5 / 12,6 / 11,0 | OK |
| `--muted` sur `--bg` / `--panel` / `--card` / `--card2` | 8,1 / 7,2 / 6,3 / 5,5 | OK |
| Blanc sur tuile bleue (fond foncé) | 5,3 | OK |
| Blanc sur tuile violette (fond foncé) | 6,4 | OK |
| Blanc sur tuile corail (fond foncé) | 4,8 | OK |
| Grand chiffre blanc sur le haut de la tuile (bleu / violet / corail) | 3,3 / 3,9 / 3,4 | OK (grand texte, 3:1) |
| Texte des statuts sur `--card` | 5,6 à 7,8 | OK |
| Texte sombre `#0E1330` sur filtres actifs (violet, orange, bleu, vert, rose) | 4,9 / 8,7 / 6,1 / 10,3 / 6,8 | OK |
| Contour des boutons `--blue` sur `--panel` | 4,2 | OK (3:1) |
| Bordure de champ `--line-strong` sur `--panel` / `--card` | 4,0 / 3,5 | OK (3:1) |
| `--line` sur `--panel` | 1,7 | **Décoratif seulement**, jamais pour un champ ou un bouton |

Autres règles :
- Un **focus visible** sur tout élément interactif : contour blanc de 3 px, décalé de 2 px.
- Un statut combine toujours **couleur + texte** (+ icône pour le retard).
- `prefers-reduced-motion` : on supprime les montées et les enfoncements animés.
- Cibles tactiles d'au moins 40 px de haut.
- Le thème est **sombre uniquement** (choix de design). Les couleurs sont tout de même toutes définies explicitement sur `:root`, avec `color-scheme: dark`.

## 8. Responsive
- **≥ 1100 px** : trois colonnes (navigation 220 px, contenu, activité 290 px).
- **760 à 1100 px** : deux colonnes, l'activité passe sous le contenu.
- **< 760 px** : une colonne. Navigation en rangée repliable, tuiles empilées, lignes d'équipement sur deux colonnes (vignette, puis texte, pastille et bouton en dessous).
- Aucun défilement horizontal de la page.

## 9. Voix et libellés
Langue de l'interface : français. Phrases courtes, sans jargon technique. Verbes d'action clairs : « Demander », « Valider », « Marquer rendu ». Les erreurs disent quoi corriger : « Le retour doit être après la sortie. »
