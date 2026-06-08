## Objectif

Remplacer deux photos de fond de hero par les images jointes.

## Changements

### 1. Page Prépa Scientifique (`/formations/prepa-mpsi`)
- Uploader `Copie de DSC00686-5.png` (photo N&B, TP électronique) via `lovable-assets` → `src/assets/prepa-scientifique-hero.png.asset.json`
- Dans `src/pages/formations/PrepaMPSI.tsx` (ligne 21 + 325) : remplacer l'import `weidStudentsGroup` par le nouveau pointeur asset pour le `<img>` du hero (section ligne 323-327). Les autres usages éventuels de `weidStudentsGroup` sur la page restent inchangés.

### 2. Page Témoignages (`/temoignages`)
- Uploader `DSC09703-4.jpg` (groupe d'étudiants WeiD en extérieur) via `lovable-assets` → `src/assets/temoignages-hero.jpg.asset.json`
- Dans `src/pages/Temoignages.tsx` (ligne 91) : remplacer la source `campusWorking1` du `<img>` du hero par le nouveau pointeur asset. L'import `campusWorking1` reste car réutilisé ligne 261 (section parents).

Aucun autre changement (gradient overlay, mise en page, textes) — uniquement les sources d'image.
