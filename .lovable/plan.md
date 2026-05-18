## Objectif

Sur l'onglet **À prioriser** du CRM :

1. Aligner la vue Liste sur le format tabulaire de l'onglet **Brochures** (mêmes colonnes éditables), avec **synchronisation dynamique bidirectionnelle** entre les deux onglets.
2. Garder la colonne **"Univers"** (au lieu de "Programme") dans la vue À prioriser.
3. Permettre de **retirer manuellement** un lead de la liste, même s'il y entre automatiquement (brochure chaud/tiède, JPO).
4. Corriger un bug : **Marius Schörter** (brochure *hot*, 1er appel *done*) n'apparaît pas alors qu'il devrait.

## Synchronisation dynamique Brochures ↔ À prioriser

Les deux vues écrivent dans la même table `brochure_follow_ups` (statuts d'appels, qualification, notes) et lisent les mêmes contacts. Pour garantir une synchro temps réel :

- Toutes les mutations (1er appel, 2e appel, statut appel, qualification, notes, manual_to_follow) invalident **les mêmes query keys** : `['crm-contacts']`, `['crm-brochure-followups-full']`, `['brochure-leads']`.
- Le composant `PriorityLeadsTable` réutilise littéralement la même `updateFollowUpMutation` et les mêmes `Select` que `BrochureLeadsTable` (extraction des cellules d'appel dans un sous-composant partagé `BrochureFollowUpCells.tsx` pour éviter la duplication).
- Conséquence : une modif faite dans Brochures se reflète instantanément dans À prioriser au prochain render React Query (≤ 1s), et inversement.

Aucun changement de modèle de données n'est nécessaire pour la synchro elle-même — c'est juste un partage de mutation + d'invalidation.

## Diagnostic Marius Schörter

Vérifié en base : son contact existe, `brochure_follow_ups.qualification = 'hot'`, `first_call_status = 'done'`, `is_priority = false`, pas de candidature. Il devrait tomber dans `hotWarmSet`.

Cause probable : la requête `crm-brochure-followups-full` pagine sur 3860 lignes via `.range(from, from+999)` **sans `.order()`**. PostgREST ne garantit pas un ordre stable entre pages → certaines lignes peuvent être manquées.

Correctif : ajouter `.order('contact_id', { ascending: true })` sur la requête paginée.

## Vue Liste "À prioriser" — colonnes

Identiques à l'onglet Brochures, **sauf** :

- Colonne **Programme** → remplacée par **Univers** (badge calculé via `contactSignals.get(c.id)?.universe`, libellé via `UNIVERSE_LABELS`).

Colonnes finales :
1. Contact (nom, email, téléphone, notes)
2. **Univers** (badge coloré)
3. Date demande (`first_interaction_at` fallback `created_at`)
4. Statut contact (`user_type` de la brochure liée, fallback "—")
5. Niveau d'études (`student_level` brochure ou `classe` contact normalisé)
6. Email (badge Ouvert / Non ouvert via `email_events`)
7. 1er appel — `Select` éditable
8. 2e appel — `Select` éditable
9. Dernier appel — date relative
10. Statut appel — `Select` éditable
11. Qualification — `Select` éditable (hot/warm/cold)
12. Actions : ⭐ priorité manuelle + nouveau bouton "Retirer de la liste"

Si un contact n'a pas encore de ligne `brochure_follow_ups` (cas pur JPO ou ⭐ manuel), la première modif d'un Select fait un upsert sur `contact_id`.

## Retrait manuel d'un lead

Ajout d'une colonne `priority_dismissed_at timestamptz` sur `contacts`.

Logique de filtre dans `priorityContacts` : si `priority_dismissed_at` non null → exclu. Toggle via bouton icône `EyeOff` dans la colonne Actions (tooltip "Retirer de la liste à prioriser"), avec toast "Annuler" qui repose à `null`.

Pour la v1, simple booléen temporel : si une nouvelle brochure chaude arrive plus tard, on devra réinitialiser manuellement — comportement explicite et acceptable.

## Détails techniques

```text
src/
├── pages/admin/AdminCRM.tsx
│   ├── corriger requête brochureFollowUps : ajouter .order('contact_id')
│   ├── exclure du priorityContacts les contacts avec priority_dismissed_at non null
│   └── remplacer le bloc Liste actuel par <PriorityLeadsTable …/>
├── components/admin/PriorityLeadsTable.tsx (nouveau)
│   ├── colonnes identiques Brochures sauf "Univers" à la place de "Programme"
│   └── partage la même mutation que BrochureLeadsTable
├── components/admin/BrochureFollowUpCells.tsx (nouveau, optionnel)
│   └── extrait les Select 1er appel / 2e appel / statut / qualification
│       réutilisés par les deux tables → garantit le comportement identique
└── supabase/migrations/<ts>_add_contacts_priority_dismissed_at.sql
    └── alter table contacts add column priority_dismissed_at timestamptz null;
```

Le toggle Liste / Kanban est conservé. La vue Kanban reste inchangée (bénéficie aussi du fix de pagination).

## Hors scope

- Pas de changement sur l'onglet Brochures lui-même (seulement extraction de sous-composants si on factorise).
- Pas de modification des règles d'inclusion "à prioriser" (hot/warm + JPO + ⭐ manuel, hors candidats).
