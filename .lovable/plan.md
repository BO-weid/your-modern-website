## Suivi des relances pour candidatures partielles

### Objectif

Permettre de marquer (et voir) si une candidature partielle a été relancée par mail, depuis la vue Tableau et la vue Kanban, en dynamique.

### Base de données (migration)

Ajouter sur `candidatures` :
- `relance_envoyee_at` (timestamptz, nullable) — date de la dernière relance
- `relance_count` (integer, default 0) — nombre de relances envoyées
- `relance_par` (uuid, nullable) — `auth.uid()` de l'admin ayant relancé (traçabilité)

Pas de nouvelle policy : les policies admin existantes sur `candidatures` couvrent déjà `UPDATE`.

### UI — Vue Tableau (`PartialCandidaturesTable.tsx`)

- Nouvelle colonne **« Relance »** :
  - Si `relance_envoyee_at` est `null` → bouton outline « Marquer relancé » (icône `Send`)
  - Sinon → badge vert « Relancé · {date relative} » + petit bouton « Relancer à nouveau » (incrémente `relance_count`, met à jour la date)
- Au clic sur l'icône Mail (envoi mailto) : on **ne change pas** automatiquement le statut de relance (le mailto ne garantit pas l'envoi). L'admin clique explicitement sur « Marquer relancé » après envoi.
- Tri/filtre possible plus tard (hors scope ici).

### UI — Vue Kanban (`PartialCandidaturesKanban.tsx`)

Sur chaque carte, sous la ligne contact :
- Si `relance_envoyee_at` est `null` → petit bouton ghost « Relancer » (icône `Send`)
- Sinon → petit badge vert « Relancé {date courte} » cliquable pour incrémenter

### Logique commune

- Hook ou handler local `markRelance(candidatureId)` :
  - `UPDATE candidatures SET relance_envoyee_at = now(), relance_count = COALESCE(relance_count,0) + 1, relance_par = auth.uid() WHERE id = ?`
  - Toast succès + refetch (réutiliser le mécanisme existant qui charge `candidatures` dans `AdminCandidatures.tsx`).
- Type local `PartialCandidature` étendu avec les 3 nouveaux champs.

### Hors périmètre

- Pas d'historique multi-relance détaillé (juste compteur + dernière date)
- Pas de modification du mail lui-même
- Pas de notification automatique
- Pas de filtre dédié dans l'UI (peut être ajouté plus tard si besoin)

### Fichiers touchés

- Migration SQL (nouvelle)
- `src/components/admin/PartialCandidaturesTable.tsx`
- `src/components/admin/PartialCandidaturesKanban.tsx`
- `src/pages/admin/AdminCandidatures.tsx` (étendre le `select` Supabase et le type)
