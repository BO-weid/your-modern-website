

## Plan: Brochures partielles dans le portail admin

### Concept
Pour le formulaire School Talents (2 etapes), sauvegarder le contact et une interaction "partielle" (submitted_at=null) des que l'utilisateur valide l'etape 1 et passe a l'etape 2. Si l'utilisateur complete l'etape 2, l'interaction existante est mise a jour avec submitted_at. Si abandon, elle reste partielle et visible en admin.

### Modifications

**1. `src/components/BrochureRequestForm.tsx`**
- A la validation de l'etape 1 (pour School Talents uniquement), appeler une nouvelle edge function ou directement inserer dans Supabase :
  - Creer/trouver le contact (upsert par email)
  - Creer une interaction `brochure` avec `submitted_at = null` et `current_step = 1`
  - Stocker l'`interaction_id` et `contact_id` dans le state local
- A la soumission finale (etape 2), passer l'`interaction_id` a `send-brochure` pour qu'il mette a jour l'interaction existante au lieu d'en creer une nouvelle

**2. `supabase/functions/send-brochure/index.ts`**
- Accepter un parametre optionnel `interaction_id`
- Si fourni, faire un UPDATE de l'interaction existante (ajouter `submitted_at`, `comments`, donnees WST) au lieu d'un INSERT
- Si non fourni, comportement inchange (INSERT comme actuellement)

**3. Nouvelle edge function `save-partial-brochure/index.ts`**
- Recoit les donnees de l'etape 1 (nom, prenom, email, tel, programme)
- Upsert le contact
- Cree une interaction `brochure` avec `submitted_at = null`
- Retourne `contact_id` et `interaction_id`

**4. `src/pages/admin/AdminBrochures.tsx`**
- Ajouter un filtre "Completes / Partielles" (comme dans AdminCandidatures)
- Ajouter des stats : total completes, total partielles
- Quand filtre = "partielles", afficher un composant `PartialBrochuresTable` similaire a `PartialCandidaturesTable` avec filtres de date, infos contact, boutons email/telephone, etape atteinte, et date

**5. Nouveau composant `src/components/admin/PartialBrochuresTable.tsx`**
- Meme structure que `PartialCandidaturesTable` : tableau avec colonnes Candidat, Contact (mail/tel), Programme, Etape (1/2 ou 2/2), Date, Actions
- Filtres de date (presets 7j/30j/mois/tout + date picker)
- Bouton email pre-rempli pour relancer le lead
- Bouton details pour ouvrir le profil du contact

### Schema de donnees
Pas de migration necessaire. L'interactions table a deja `submitted_at` (nullable). Les interactions avec `submitted_at = null` et `interaction_type = 'brochure'` seront les brochures partielles.

### Fichiers modifies
- `src/components/BrochureRequestForm.tsx`
- `supabase/functions/send-brochure/index.ts`
- Nouveau : `supabase/functions/save-partial-brochure/index.ts`
- `src/pages/admin/AdminBrochures.tsx`
- Nouveau : `src/components/admin/PartialBrochuresTable.tsx`

