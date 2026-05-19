## Objectif

Ajouter les deux brochures **Summer Camp** (Tennis et Aventure) aux options de renvoi de brochures depuis la fiche contact CRM (dialogue "Renvoi brochure — prévisualisation").

## Contexte

- L'envoi initial (`send-brochure`) gère déjà `summer-camp-tennis` et `summer-camp-aventure` (en mode lien de téléchargement).
- Le **renvoi** (`send-brochure-reminder` + `SendBrochureReminderButton`) ne les connaît pas → elles n'apparaissent pas dans le dropdown.
- Les PDFs joints doivent être déposés au bon endroit pour pouvoir être servis.

## Modifications

### 1. Déposer les PDFs

Copier les deux fichiers uploadés vers `public/brochures/` avec les noms attendus :
- `public/brochures/brochure-summer-camp-tennis.pdf`
- `public/brochures/brochure-summer-camp-aventure.pdf`

(Ces noms correspondent à ceux déjà déclarés dans `send-brochure/index.ts`, donc la cohérence est garantie côté envoi initial **et** renvoi.)

### 2. `src/components/admin/SendBrochureReminderButton.tsx`

Ajouter dans `PROGRAM_LABELS` :
```
'summer-camp-tennis': 'Brochure Summer Camp — Formule Tennis',
'summer-camp-aventure': 'Brochure Summer Camp — Formule Aventure',
```

### 3. `supabase/functions/send-brochure-reminder/index.ts`

a) Ajouter au `BROCHURE_MAP` :
```
"summer-camp-tennis":   { filename: "brochure-summer-camp-tennis.pdf",   displayName: "Summer Camp — Formule Tennis",   filiere: "Summer Camp", emailType: "summer-camp" },
"summer-camp-aventure": { filename: "brochure-summer-camp-aventure.pdf", displayName: "Summer Camp — Formule Aventure", filiere: "Summer Camp", emailType: "summer-camp" },
```

b) Dans `buildBrochureEmail`, ajouter la branche Summer Camp :
- `templateName = "Téléchargement brochure Summer Camp"` (même template DB que l'envoi initial, si présent)
- Fallback subject : `Votre brochure WeiD — {{programDisplayName}}`
- Fallback content court mentionnant la formule, avec CTA vers `https://weid.education/formations/prepa-ecg/stages/summer-camp` et RDV Calendly.
- La pièce jointe PDF reste attachée (même mécanisme que les autres brochures : storage Supabase `brochures` → fallback `https://weid.education/brochures/{filename}`).

Aucun changement nécessaire sur la logique de sélection (`availablePrograms`) : si le contact n'a aucun historique, le dropdown affiche déjà tout `BROCHURE_MAP`, donc les deux nouvelles entrées seront proposées par défaut.

## Hors scope

- Ne pas toucher à `send-brochure` (déjà fonctionnel pour Summer Camp).
- Pas de migration DB ni de nouveau template email (le template DB sera utilisé s'il existe, sinon fallback intégré).
- Pas d'upload des PDFs vers le bucket Supabase Storage (le fallback HTTP via `public/brochures/` suffit) — à faire manuellement plus tard si souhaité.
