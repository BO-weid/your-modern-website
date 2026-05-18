## Objectif

Mettre en avant le fait que la candidature WeiD (étude de dossier + entretien 45 min–1h) est **gratuite depuis la création**, sur la page Candidature et sur toutes les pages d'admission, dans le ton orange du thème, en composants animés réutilisables.

## 1. Nouveaux composants partagés

### `src/components/admission/CandidatureGratuiteBanner.tsx`

Bandeau orange (bg `primary/15` + bordure `primary/40` + accent `primary`), animé (fade + slide framer-motion), icône `Sparkles`/`HandHeart`.

- Prop `variant`: `"full"` (sur Candidature) ou `"compact"` (sur pages admission).
- `"full"` : titre "Candidature 100% gratuite" + paragraphe long (texte du brief : "Chez WeiD, depuis notre création, l'étude de votre dossier et un entretien de 45 min à 1h n'ont jamais été payants. Ce moment ne doit pas être lucratif : il est autant pour nous l'occasion d'évaluer un candidat que pour vous de voir si vous partagez nos valeurs et nos ambitions.").
- `"compact"` : une seule phrase ("Candidature gratuite — parce que la rencontre d'un candidat n'a pas à être lucrative.").

### `src/components/admission/PourquoiGratuitCard.tsx`

Encart explicite (uniquement sur Candidature, sous les 4 étapes) : titre "Pourquoi la candidature est gratuite chez WeiD Prépa ?", 3 points (philosophie / réciprocité de l'évaluation / engagement depuis l'origine). Carte glass-card, accent orange.

### `src/components/admission/ProcessusCandidatureGrid.tsx`

4 carrés du processus extraits de `PrepaECGAdmission` (Dossier → Analyse → Test/Échange → Entretien → Décision) — version condensée à 4 étapes pour la page Candidature, animée au scroll.

## 2. Page Candidature (`src/pages/Candidature.tsx`)

Ajouter, **avant** le formulaire multi-étapes (juste après le hero, avant les Progress Steps), une section "intro" affichée uniquement quand `step === 0` (sélection du programme) :

1. `<CandidatureGratuiteBanner variant="full" />`
2. `<ProcessusCandidatureGrid />` (les 4 carrés)
3. `<PourquoiGratuitCard />`

Aucune modification au formulaire ni à la logique métier.

## 3. Pages d'admission

Sur chacune des pages suivantes, insérer `<CandidatureGratuiteBanner variant="compact" />` **juste avant** la section "Les 5 étapes / Processus" (après le hero et la bande HORS PARCOURSUP s'il y en a une) :

- `src/pages/formations/PrepaECGAdmission.tsx`
- `src/pages/formations/PrepaMPSIAdmission.tsx`
- `src/pages/formations/SchoolTalentsAdmission.tsx`

Pour PCSI (`PrepaPCSI.tsx`) : insérer le même bandeau compact dans la section admission de la page si présente, sinon ignorer.

## 4. Détails design

- Couleur : `bg-primary/10` à `bg-primary/15`, bordure `border-primary/30`, texte titre `text-primary`, corps `text-foreground`. Pas de couleurs en dur — uniquement tokens HSL.
- Icône : `Sparkles` ou `HandHeart` (lucide), wrapper rond `bg-primary/20`.
- Animation : `motion.div` avec `initial={{ opacity: 0, y: 20 }}`, `whileInView={{ opacity: 1, y: 0 }}`, `viewport={{ once: true }}`.
- Responsive : padding réduit en mobile, texte centré.

## Hors scope

- Pas de changement de logique candidature, ni de DB, ni de tarifs.
- Pas de refonte des 5 étapes existantes sur PrepaECGAdmission — uniquement ajout du bandeau au-dessus.