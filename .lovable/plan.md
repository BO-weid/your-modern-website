## Contexte

La page concernée est `src/pages/landing/WeidPrepa.tsx` (route `/lp/weid-prepa`). C'est une page React indépendante (pas une landing dynamique en BDD), donc toutes les modifications se font dans ce fichier.

## Modifications à apporter

### 1. Bandeau de statistiques (section STATS)

Remplacer les 4 chiffres actuels par :

| Avant | Après |
|---|---|
| 28 — Élèves par classe | 28 — Élèves par classe (inchangé) |
| 100 % — Taux de réussite | **65 % — Intégrés au top 5** |
| 35 h — De cours / semaine | **100 % — D'étudiants inscrits sous un même nom** |
| 3 h — De langues / semaine | **Supprimer** (passer à 3 colonnes) |

Le grid passe de `grid-cols-2 md:grid-cols-4` à `grid-cols-1 md:grid-cols-3`.

### 2. Cartes "Deux filières d'excellence" — ajouter des images

Reprendre les visuels de la page d'accueil (`src/components/FormationsSection.tsx`) :
- **Prépa Scientifique** → `src/assets/campus-blackboard-2.jpg`
- **Prépa ECG** → `src/assets/campus-working-2.jpg`

Ajouter une zone image en haut de chaque carte (h-48, rounded-2xl overflow-hidden, object-cover) avant l'icône, dans le même style que les cartes de la home.

### 3. Section "La méthode WeiD" — réécrire le texte

S'inspirer de `src/components/RaisonsEtreSection.tsx` (Nos raisons d'être). Garder 3 cartes mais nouveaux contenus :

1. **Concourir pour grandir** — La prépa, bastion de l'exigence. Des professeurs qui ne confondent pas émulation et humiliation, et qui savent rendre clair ce qui peut sembler complexe.
2. **Classes bien faites, non bien pleines** — 28 élèves maximum par classe. Un suivi individualisé impossible ailleurs, des colles quasi-quotidiennes, une attention réelle portée à chaque étudiant.
3. **Le privé défendant l'esprit du service public** — WeiD Prépa est la seule prépa privée hors contrat à n'avoir jamais eu qu'un seul nom et aucun candidat non déclaré au concours pour fausser les résultats. Une transparence totale.

Sous-titre de la section : remplacer par « Une exigence ancienne, défendue avec une méthode nouvelle. »

### 4. Témoignages — utiliser les vrais témoignages

Remplacer les 3 témoignages fictifs (Lucas M., Emma D., Antoine R.) par les vrais étudiants déjà présents en BDD :

- **Adrien Hajeri** — Maths Appro / ESH → HEC
- **Carla Filippi** — Maths Appli / ESH → ESCP
- **Benjamin Mephon** — Maths Appli / HGG → ESSEC

Deux options possibles :
- **Option A (recommandée)** : récupérer dynamiquement via le hook `useFeaturedTestimonials` (déjà utilisé dans `LandingSections.tsx`) en filtrant par nom, avec photos via `getTestimonialPhoto`. Reste à jour automatiquement.
- **Option B** : injecter les 3 quotes en dur dans le tableau `TESTIMONIALS` du fichier.

Je pars sur **Option A** pour rester cohérent avec le reste du site et bénéficier des photos.

## Détails techniques

- Fichier modifié : `src/pages/landing/WeidPrepa.tsx`
- Imports ajoutés : `campusBlackboard2`, `campusWorking2` depuis `@/assets/`, `useFeaturedTestimonials` depuis `@/hooks/useTestimonials`, `getTestimonialPhoto` depuis `@/lib/testimonialPhotos`.
- Constante `STATS` réduite à 3 entrées, icônes `Trophy` (top 5) et `Users` (un seul nom).
- Constante `TESTIMONIALS` supprimée ; remplacée par un filtre des 3 noms depuis le hook.
- Aucun changement BDD ni autre page.
