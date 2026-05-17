## Contexte

Les professeurs sont stockés en base (`professors`) et affichés via `TalentsProfessorsSection.tsx` (carrousel filtré par `program = 'school-talents'`). Les photos sont importées statiquement et mappées par `slug` dans `professorPhotos`. Le fallback initiales (cercle bleu nuit + initiales blanches) existe déjà.

État actuel en base :

- **Ambroise Soubrier** existe (slug `ambroise-soubrier`, photo OK).
- **Daniel Saadoun** existe (orthographe "Saadoun" en DB, multi-programmes incl. school-talents).
- **David Colle** : deux fiches distinctes — celle `program='school-talents'` (id `3e63efe4…`) sera modifiée.
- **Bénédicte Ourbak** existe mais en `prepa-ecg` uniquement, avec un titre/bio génériques.
- **Flore Tirinzoni** : absente.
- **Aleth Mandula** : absente.

## Modifications

### 1. Ambroise Soubrier (UPDATE)

- `title` → `Professeur de mathématiques`
- `bio` → nouveau texte fourni

### 2. Daniel Saadoun (UPDATE)

- Préfixer la `bio` actuelle par : `Daniel Sadoun enseigne la philosophie à WeiD School Talents.`  (le reste inchangé)

### 3. David Colle — fiche School Talents (UPDATE de l'id `3e63efe4…` uniquement)

- Préfixer la `bio` par : `David Colle enseigne l'économie à WeiD School Talents.` 
- L'autre fiche (prepa-ecg) reste inchangée

### 4. Bénédicte Ourbak (NOUVELLE fiche dédiée School Talents)

Pour ne pas impacter la page Prépa ECG, créer une **2ᵉ fiche** (slug `benedicte-ourbak-talents`), `program='school-talents'`, `programs=['school-talents']`, avec le titre et la bio fournis. Photo : `user-uploads://1758617978623.jpeg` → copiée dans `src/assets/professors/benedicte-ourbak.png`, puis ajoutée au map `professorPhotos`.

### 5. Flore Tirinzoni (CREATE)

Nouvelle fiche `program='school-talents'`, slug `flore-tirinzoni`, titre + bio fournis. Pas de photo : le fallback initiales "FT" existant s'appliquera automatiquement (aucun ajout dans `professorPhotos`).

### 6. Aleth Mandula (CREATE)

Nouvelle fiche `program='school-talents'`, slug `aleth-mandula`, titre + bio fournis. Photo : `user-uploads://1765064486731.jpeg` → `src/assets/professors/aleth-mandula.png`, mappée par slug.

### Ordre d'affichage

Mise à jour du `sort_order` pour que les profs school-talents apparaissent par ordre alphabétique dans le carrousel.

## Fichiers techniques touchés

- **Migration SQL** (1 fichier) : UPDATE Ambroise/Daniel/David, INSERT Bénédicte-talents/Flore/Aleth, recalcul `sort_order` pour `school-talents`.
- `**src/components/TalentsProfessorsSection.tsx**` : 3 imports d'images + 3 entrées dans `professorPhotos` (aleth-mandula, benedicte-ourbak, et rien pour Flore — fallback initiales).
- **Assets** : 2 fichiers copiés dans `src/assets/professors/`.

## Hors périmètre

- Aucune modification du composant lui-même (layout, fallback déjà en place).
- Aucun changement sur les autres pages (Prépa ECG, MPSI, etc.).
- Le badge `subject` (matière) du carrousel sera renseigné cohéremment (`Mathématiques`, `Philosophie`, `Économie`, `Géopolitique`, `Anglais`, `Lettres / Écriture`).