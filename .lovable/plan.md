## Objectif

Quand un lead existant refait une demande de brochure :
1. Il **remonte** en haut de la liste (tri par dernière activité)
2. Aucun doublon n'est créé (la fiche existante est conservée)
3. Toutes les demandes apparaissent dans l'onglet **Activité** (chronologique)
4. Un badge **« Revient »** signale visuellement le retour

## Modifications

### 1. Base de données (migration)

Sur `crm_talents` :
- Ajouter `last_activity_at TIMESTAMPTZ` (par défaut `now()`).
- Ajouter `reactivated_at TIMESTAMPTZ` (date de la dernière réactivation).
- Ajouter `interactions_count INT DEFAULT 1`.
- Backfill : `last_activity_at = COALESCE(updated_at, date_contact, created_at)`.
- Index `idx_crm_talents_last_activity_at DESC`.

Nouvelle table légère `talent_activity_logs` (event log spécifique aux talents, indépendant de `contact_activity_logs`) :
- `talent_id`, `action_type` (`brochure_request`, `brochure_re_request`, `meta_lead`, `email_sent`…), `description`, `metadata jsonb`, `occurred_at`, `created_at`.
- RLS : admin seulement (lecture), insert public/system.

### 2. Edge function `send-brochure`

Pour `program === "school-talents"` :
- **Si le talent existe déjà** (`existingTalent` trouvé par email) :
  - `UPDATE crm_talents SET last_activity_at = now(), reactivated_at = now(), interactions_count = interactions_count + 1` (on **garde** `date_contact` d'origine).
  - INSERT dans `talent_activity_logs` (`action_type = 'brochure_re_request'`, programme, source, message éventuel).
- **Si nouveau** : insert habituel, puis log `action_type = 'brochure_request'`.

Idem pour `tally-webhook-talents` (nouvelle demande Tally d'un email déjà connu) : update + log au lieu de doublonner.

### 3. Frontend `CRMTalentsTable.tsx`

- Tri par défaut sur `last_activity_at DESC` au lieu de `date_contact`.
- Nouvelle colonne « Dernière activité » (datetime) ajoutée à `baseColumns`, masquable.
- Dans la cellule **Nom/Prénom** (ou à côté de la date), afficher un badge **« Revient »** orange quand `reactivated_at != null` ET `reactivated_at > date_contact + 24h`.
- Ajouter `last_activity_at`, `reactivated_at`, `interactions_count` au type `CRMTalent`.

### 4. Frontend `EditTalentSheet.tsx` — onglet Activité

Au-dessus de `ContactActivityTimeline` (qui reste pour les contacts liés), ajouter une **timeline talent** alimentée par `talent_activity_logs` :
- Liste chronologique inversée, format :
  - `20 mai 2026 — Nouvelle demande de brochure (School Talents)`
  - `octobre 2025 — Première demande de brochure (School Talents)`
- Visible même si aucun `contact_id` n'est lié.

### 5. Note sur les contacts existants

La timeline `contact_activity_logs` continue de fonctionner pour les talents reliés à un `contacts.id`. Pour les autres (la majorité des School Talents), on utilise la nouvelle `talent_activity_logs`.

## Hors-scope (à confirmer si tu veux que je le fasse aussi)

- Backfill rétroactif des `talent_activity_logs` à partir des doublons historiques déjà présents (créer un log par doublon détecté sur même email puis fusionner) — gros chantier, à faire séparément.
- Étendre le même mécanisme aux leads CRM **Prépa** (table `contacts`/`interactions`) qui ont déjà `first_interaction_at` mais pas de `last_activity_at` exposé.

OK pour partir là-dessus ?