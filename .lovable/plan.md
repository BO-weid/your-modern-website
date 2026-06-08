# Bug : 2 185 leads collés au 2 avril 2026

## Cause identifiée
La colonne `crm_talents.last_activity_at` (affichée comme « Date » dans le tableau et utilisée pour le tri) est définie comme `NOT NULL DEFAULT now()`. Lors d'un import en masse le **2 avril 2026** (entre 12h15 et 21h05), 2 185 talents ont été créés et leur `last_activity_at` a été initialisé à cet instant.

Vérifié en base :
- 2 185 lignes ont `last_activity_at` sur 2026-04-02
- Pour ces 2 185 lignes, `last_activity_at = created_at` exactement
- Aucune activité réelle (interaction, ouverture brochure, candidature…) ne les a « bumpées » depuis

Le tableau trie/affiche par `last_activity_at`, donc tout ce paquet apparaît à la même date — d'où l'impression que « presque tous les leads sont au 2 avril ».

## Correctif proposé

### 1. Migration SQL
- Rendre `last_activity_at` **nullable** et retirer le default `now()` (pour ne plus salir les futurs imports).
- Recalculer `last_activity_at` pour **tous les talents** à partir des vrais signaux d'activité, en prenant le `MAX` parmi :
  - `interactions.submitted_at` (sur le `contact_id`)
  - `brochure_follow_ups.updated_at`
  - `contact_activity_logs.created_at`
  - `candidatures.submitted_at` / `updated_at`
  - `email_events.created_at` (ouvertures/clics liés au contact)
- Si aucun signal réel n'existe → `last_activity_at = NULL` (le tableau bascule alors sur `date_contact`, comportement déjà en place dans `CRMTalentsTable.tsx`).

### 2. UI
Aucun changement nécessaire : `CRMTalentsTable` utilise déjà `last_activity_at || date_contact` pour l'affichage et le tri (ligne 319-320, 359). Une fois la base nettoyée, les dates redeviendront cohérentes.

### 3. Vérification post-migration
Relancer la requête de répartition par jour pour confirmer que le pic du 2 avril a disparu et que les dates sont étalées.

## Pas de risque de régression
- Les triggers `bump_talent_last_activity_*` continuent de mettre à jour `last_activity_at` à chaque vraie activité.
- L'affichage tombe naturellement sur `date_contact` quand `last_activity_at` est NULL.
- L'import futur (via `crm_talents_auto_link_contact`) ne touche pas à `last_activity_at`, donc plus de pollution.
