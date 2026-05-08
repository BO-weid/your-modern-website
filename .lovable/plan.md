## Objectif

Refondre la **vue Kanban des candidatures partielles** dans `/admin/candidatures` :

1. **Colonnes par statut** (et non plus par programme).
2. Afficher la **majeure / spécialité** (ESH, HGG, etc.) sur chaque carte.

## Comportement

### Colonnes dynamiques par statut

- Les colonnes du Kanban partielles utilisent désormais la **même liste de statuts** que la vue Kanban des candidatures complètes (`allStatuses` + `visibleStatuses` mémorisés dans localStorage).
- Une candidature partielle est placée dans la colonne correspondant à son champ `status` (par défaut `en_cours`).
- Le sélecteur de colonnes visibles déjà présent en haut de la page (« Colonnes visibles ») pilote aussi le Kanban partielles → tout est dynamique.
- Les colonnes vides affichent « Aucune ».

### Carte (contenu)

Inchangé sauf pour le badge programme :
- Nom + prénom
- Email tronqué
- **Badge programme** (Prépa ECG, MPSI/MP, PCSI, Talents…)
- **NOUVEAU : badge(s) majeure / spécialité** lus dans `candidature.majeures` (ex : ESH, HGG, Maths Approfondies). Si vide, on affiche les `specialites` de Terminale en fallback. Si rien, pas de badge.
- Badge étape (`current_step/4`)
- Date relative
- Raccourcis Mail / Téléphone (inchangés)

### Hors scope

- Pas de drag & drop pour changer le statut depuis le Kanban partielles (cohérent avec la version actuelle, qui ne fait pas de DnD non plus).
- Aucun changement DB ni de logique métier.
- La vue Tableau des partielles reste inchangée.

## Implémentation technique

1. **`src/components/admin/PartialCandidaturesKanban.tsx`**
   - Étendre l'interface `PartialCandidature` avec `status: string`, `majeures: string[] | null`, `specialites: string[] | null`.
   - Nouvelles props : `allStatuses` (liste avec `id`, `label`, `color`) et `visibleStatuses: string[]`.
   - Supprimer `programGroups` / `matchesProgram` / logique de regroupement par programme.
   - Construire `grouped` à partir de `allStatuses.filter(s => visibleStatuses.includes(s.id))` et regrouper les candidatures via `c.status === status.id` (fallback `en_cours` si null).
   - Sur chaque carte, après le badge programme, mapper `c.majeures` (ou fallback `c.specialites`) en `<Badge variant="outline" className="text-xs bg-primary/10">{m}</Badge>`.

2. **`src/pages/admin/AdminCandidatures.tsx`**
   - Passer les nouvelles props au composant :
     ```tsx
     <PartialCandidaturesKanban
       …existing props
       allStatuses={allStatuses}
       visibleStatuses={visibleStatuses}
     />
     ```
   - Aucune autre modification (le sélecteur de colonnes existant continue de mettre à jour `visibleStatuses`).

3. **Aucun changement** dans `PartialCandidaturesTable.tsx`, hooks, ou requête Supabase (les champs `status`, `majeures`, `specialites` sont déjà chargés sur `candidatures`).
