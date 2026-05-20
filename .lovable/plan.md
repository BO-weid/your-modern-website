# Templates email : wrapping auto + pièces jointes PDF

Deux chantiers indépendants livrés ensemble, sans casser l'existant.

---

## 1. Wrapping automatique (intro + signature + footer)

### Principe

Tu ne rédiges que **le corps** du mail. L'en-tête WeiD (charte beige #f8f7f4 / bleu nuit #0d2138 / orange #e67e22 / Georgia), l'intro ("Bonjour {{prenom}},"), la signature ("L'équipe WeiD School Talents") et le footer (adresse + désabonnement) sont ajoutés automatiquement.

### Réglages globaux (une seule édition)

Nouvelle table `email_template_settings` (singleton) :
- `greeting_template` — défaut `Bonjour {{prenom}},` (fallback intelligent si prénom vide → `Bonjour,`)
- `signature_html` — défaut `<p>À très bientôt,<br><strong>L'équipe WeiD School Talents</strong></p>`
- `footer_address` — défaut `67 avenue Raymond Poincaré, 75016 Paris`

Page **Réglages > Emails** dans l'admin pour les éditer une seule fois.

### Éditeur de template

Nouveau champ `body_html` (corps uniquement). Le champ legacy `html_content` reste en DB et est utilisé en fallback (templates anciens = pas de wrapping, comportement inchangé).

Toggle "Habillage WeiD automatique" :
- **ON** (défaut nouveaux templates) → on sauvegarde dans `body_html`, l'aperçu et l'envoi appliquent le wrapper
- **OFF** → comportement actuel sur `html_content`

Aperçu temps réel = rendu final habillé (en-tête + intro + corps + signature + footer + bouton désabonnement).

### Logique d'envoi (workflows + campagnes)

Helper partagé `supabase/functions/_shared/template-renderer.ts` :
- Charge le template + settings
- Si `body_html` présent → enveloppe avec `getEmailWrapper` enrichi (greeting, signature, footer dynamiques)
- Sinon → renvoie `html_content` brut (legacy)

Utilisé par : `execute-workflow-step`, `process-campaign-batch`, `send-campaign-test`.

---

## 2. Pièces jointes PDF

### Bibliothèque réutilisable

- Nouveau bucket Storage **`email-attachments`** (privé, admin only)
- Nouvelle table `email_attachments` : `name`, `storage_path`, `size_bytes`, `mime_type` (figé `application/pdf`), `uploaded_by`, `created_at`
- Table de jointure `email_template_attachments` (`template_id`, `attachment_id`)

RLS : admin uniquement (lecture + écriture). Suppression hard delete.

### UI éditeur de template

Section "Pièces jointes" :
- Drag & drop / parcourir → upload PDF dans la bibliothèque
- Liste des PDF déjà uploadés (réutilisables) avec recherche
- Cocher / décocher pour attacher à ce template
- Affiche **poids total** des PJ sélectionnées
- Validation client :
  - Format = PDF uniquement
  - Taille max par fichier = **10 Mo**
  - Avertissement orange si total > **3 Mo** ("Peut réduire la délivrabilité")
  - Blocage si total > **40 Mo** (limite Resend)

### Envoi via Resend

Quand un template a des PJ :
1. Edge function télécharge chaque PDF depuis Storage (`createSignedUrl` ou download direct)
2. Encode en base64
3. Passe au payload Resend : `attachments: [{ filename, content }]`

Appliqué dans `execute-workflow-step` (envois workflow) et `process-campaign-batch` (envois campagne).

### Garde-fous

- Validation poids côté serveur aussi (refus si > 40 Mo total)
- Log `attachment_bytes_total` dans `email_send_logs` (ou équivalent) pour suivi délivrabilité

---

## Détails techniques

**Migrations SQL :**
```sql
-- 1. Settings singleton
CREATE TABLE email_template_settings (
  id uuid PK default gen_random_uuid(),
  greeting_template text NOT NULL DEFAULT 'Bonjour {{prenom}},',
  signature_html text NOT NULL DEFAULT '...',
  footer_address text NOT NULL DEFAULT '67 avenue Raymond Poincaré, 75016 Paris',
  updated_at timestamptz
);
-- ligne unique seedée

-- 2. Wrapping toggle + corps
ALTER TABLE email_templates
  ADD COLUMN body_html text,
  ADD COLUMN use_auto_wrapper boolean NOT NULL DEFAULT false;

-- 3. Bibliothèque PDF
CREATE TABLE email_attachments (
  id uuid PK, name text, storage_path text UNIQUE,
  size_bytes int, mime_type text DEFAULT 'application/pdf',
  uploaded_by uuid, created_at timestamptz
);
CREATE TABLE email_template_attachments (
  template_id uuid REFERENCES email_templates ON DELETE CASCADE,
  attachment_id uuid REFERENCES email_attachments ON DELETE CASCADE,
  PRIMARY KEY (template_id, attachment_id)
);

-- 4. Bucket
INSERT INTO storage.buckets (id,name,public) VALUES ('email-attachments','email-attachments',false);
-- + RLS admin sur tout
```

**Fichiers touchés :**
- Nouveau `supabase/functions/_shared/template-renderer.ts`
- Édité `_shared/email-templates.ts` (greeting/signature/footer dynamiques)
- Édité `execute-workflow-step/index.ts` + `process-campaign-batch/index.ts` + `send-campaign-test/index.ts`
- Édité `src/pages/admin/AdminEmailTemplates.tsx` (toggle wrapping, aperçu, PJ)
- Nouveau composant `src/components/admin/email-templates/AttachmentsManager.tsx`
- Nouveau composant `src/components/admin/settings/EmailWrapperSettings.tsx` + entrée dans AdminSettings

**Compat :** templates existants gardent `use_auto_wrapper=false` → zéro régression workflows / campagnes en production.

---

## Hors scope (volontairement)

- Édition WYSIWYG de l'intro / signature par template individuel (uniquement global, comme demandé)
- Autres formats que PDF (image, docx) — phase 2
- Tracking d'ouverture des PJ
