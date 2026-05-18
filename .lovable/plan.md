## Modifications

### 1. `PourquoiGratuitCard.tsx`

Remplacer `"C'est un acte pédagogique, pas commercial."` par `"C'est un acte pédagogique et non commercial."`.

### 2. Page Candidature (`src/pages/Candidature.tsx`)

Déplacer `<CandidatureGratuiteBanner variant="full" />` **avant** la grille des 4 cartes de programmes (juste après le titre "Candidater à WeiD" et son sous-titre, avant `<div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">`), au sein du step 0.
Conserver `<ProcessusCandidatureGrid />` et `<PourquoiGratuitCard />` à leur position actuelle (après la section step 0, avant le Footer) — ils restent en bas comme contenu pédagogique sous les cartes.

### 3. Pages d'admission — harmoniser "HORS PARCOURSUP" avec le style "Candidature gratuite"

Remplacer le bloc rouge `bg-destructive/10` + `AlertCircle` rouge par une carte au même design que le `CandidatureGratuiteBanner` (bordure `primary/40`, fond `primary/10`, pastille ronde `primary/20`, icône orange, titre `text-primary`, paragraphe `foreground/80`). Icône : `ShieldCheck` ou `Compass` pour signifier "voie directe".

Pour mutualiser le style, créer un petit composant `**InfoBannerCompact**` générique dans `src/components/admission/InfoBannerCompact.tsx` (props : `icon`, `title`, `description`, optional `tone` = `'primary'` par défaut). Refactorer :

- `CandidatureGratuiteBanner` (variant compact) → utilise `InfoBannerCompact` en interne.
- Bandeau "HORS PARCOURSUP" sur `PrepaECGAdmission`, `PrepaMPSIAdmission` → remplacé par `InfoBannerCompact` (titre "Admission hors Parcoursup", description courte existante, icône `ShieldCheck`).
- `SchoolTalentsAdmission` n'a pas de bandeau rouge — pas de changement de ce côté.

Résultat sur les pages admission : deux bandeaux compacts orange consécutifs, élégants et cohérents — d'abord "Hors Parcoursup", puis "Candidature 100% gratuite", puis les 5 étapes.

## Hors scope

- Pas de changement de texte hormis le point 1.
- Pas de modification du `variant="full"` ni de `PourquoiGratuitCard` (au-delà du fix texte).
- Pas de modification des pages MPSI/PCSI hors admission.