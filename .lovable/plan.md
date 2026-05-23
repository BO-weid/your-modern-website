## Objectif

Deux ajustements liés aux JPO dans le CRM :

1. **Nouvelle action « Événement »** pour les leads inscrits à une JPO **à venir** : remplace dynamiquement « À rappeler » dans la vue Liste et la vue Kanban (groupement Action) de l'onglet **Tous (et logiquement, de l'onglet Brochure comme les deux fonctionnent ensemble)**. Quand la JPO est passée — et que le lead n'est pas candidat (candidature soumise) — il retombe sur l'action standard (« À rappeler » par défaut, sauf call_status manuel).
2. **Badge dynamique Présent / Absent / Inconnu** sur la fiche contact (section JPO), calculé à partir des cases cochées dans l'onglet **Événements** du CRM.

Aucun changement de schéma DB. Tous les champs utilisés existent déjà (`interactions.event_date`, `call_confirmed`, `attended`, `no_response`, `candidatures.*`).

---

## 1. Action « Événement » dans l'onglet Tous

### Constat actuel

- `priorityAction.ts` définit déjà `event_registered` (label « Inscrits événement »).
- `AdminCRM.tsx` calcule déjà `upcomingEventContactIds` (Set des contacts avec une JPO future).
- `PriorityKanbanView` utilise déjà `getPriorityAction()` quand `groupBy = 'action'` → la colonne « Événement » existe déjà dans le Kanban Action.
- **MAIS** :
  - dans la **vue Liste** (`PriorityLeadsTable`), la colonne « Statut appel » affiche `followUp.call_status` brut (= « À rappeler ») sans tenir compte de la JPO à venir ;
  - rien ne distingue « JPO future » de « JPO passée » dans la dérivation (les deux populent `hasUpcomingEvent` si on ne filtre pas — à vérifier).

### Changements

`**src/lib/priorityAction.ts**`

- Renommer le label de `event_registered` en « Événement » (label + short), pour coller à la terminologie demandée.
- Ajouter `hasCandidature?: boolean` à `PriorityActionInput`. Si vrai → ne pas retourner `event_registered` même si JPO future (les candidats sortent du CRM).
- La cascade devient : `hasCandidature` court-circuite vers la suite normale (call_today / no_answer / follow_up / to_watch), donc le candidat est géré ailleurs (onglet Candidatures) et n'a plus l'étiquette Événement.

`**src/pages/admin/AdminCRM.tsx**`

- Vérifier que `upcomingEventContactIds` ne contient que les inscriptions JPO dont `event_date >= today` (filtrer si nécessaire ; cf. lignes 457-467).
- Créer un Set `candidateContactIds` à partir de `candidatures` (déjà chargé).
- Passer `upcomingEventContactIds` et `candidateContactIds` à `PriorityLeadsTable` (en plus de `PriorityKanbanView` qui les reçoit déjà).

`**src/components/admin/PriorityLeadsTable.tsx**`

- Nouvelles props : `upcomingEventContactIds?: Set<string>`, `candidateContactIds?: Set<string>`.
- Dans la cellule « Statut appel », calculer l'action dérivée via `getPriorityAction(...)` (même appel que le Kanban). Si l'action dérivée est `event_registered` ET que l'utilisateur n'a pas explicitement saisi un `call_status` autre que `pending` → afficher un badge **Événement** (vert émeraude, icône `CalendarCheck`) à la place du `Select`. Le `Select` reste accessible (popover ou clic) pour permettre l'override manuel.
- Ajouter `event_registered` à `callStatusConfig` (alias visuel uniquement, pas écrit en DB).

`**src/components/admin/PriorityKanbanView.tsx**`

- Passer `hasCandidature` à `getPriorityAction()` (nécessite un nouveau prop `candidateContactIds?: Set<string>`).

### Résultat utilisateur

- Lead inscrit JPO future + pas candidat → colonne Kanban « Événement » + cellule « Événement » verte en liste.
- JPO passée → retombe sur « À rappeler » (ou statut manuel s'il a été défini).
- Candidat → l'action est calculée comme avant (n'apparaît plus comme « Événement »).

---

## 2. Badge Présent / Absent / Inconnu sur la fiche contact

### Constat actuel

- Dans `ContactProfileSheet.tsx` (l. 545), le badge « Présent » s'affiche dès que `jpo.attended === true`.
- **Bug** : dans l'onglet Événements (`JPOConfirmationTable`), la case rouge `attended` correspond en réalité à « ne participera pas » (cf. compteurs ligne 251 : `neParticipePas: filter(r => r.attended)`). Donc actuellement, marquer un lead « Ne participe pas » affiche « Présent » sur sa fiche.

### Sémantique cible (3 états dérivés de l'interaction JPO)


| Champ DB coché                    | Badge fiche | Couleur                                 |
| --------------------------------- | ----------- | --------------------------------------- |
| `call_confirmed`                  | **Présent** | vert (`bg-green-500/10 text-green-400`) |
| `attended` (= ne participera pas) | **Absent**  | rouge (`bg-red-500/10 text-red-400`)    |
| `no_response`                     | **Inconnu** | gris (`bg-gray-500/10 text-gray-400`)   |
| aucun coché                       | **Inconnu** | gris (idem)                             |


Calcul dynamique, sans migration. La cascade applique le premier match dans l'ordre Présent > Absent > Inconnu (un seul des trois booléens est censé être vrai à la fois — cf. logique de `updateConfirmationMutation` qui en exclut les autres à chaque set).

### Changements

`**src/components/admin/ContactProfileSheet.tsx**` (≈ l. 538-555)

- Remplacer le badge unique conditionnel `jpo.attended` par une petite fonction `getJpoStatus(jpo)` qui retourne `{ label, className }` selon la cascade ci-dessus.
- Rendre `<Badge className={status.className}>{status.label}</Badge>` toujours présent.

Aucun changement nécessaire dans `JPOConfirmationTable` : les écritures actuelles (`call_confirmed`, `attended`, `no_response` mutuellement exclusifs) alimentent déjà directement le badge.

---

## Fichiers touchés

```text
src/lib/priorityAction.ts                       — label + champ hasCandidature
src/pages/admin/AdminCRM.tsx                    — Set candidates, props vers Liste/Kanban
src/components/admin/PriorityLeadsTable.tsx     — colonne Statut appel dynamique
src/components/admin/PriorityKanbanView.tsx     — passer hasCandidature
src/components/admin/ContactProfileSheet.tsx    — badge Présent/Absent/Inconnu
```

## Hors scope

- Pas de migration DB (le nom trompeur `attended` reste en place — on documentera juste son sens dans un commentaire).
- Pas de modification de la vue Événements elle-même (les libellés des cases sont déjà clairs).
- Pas de changement sur la définition "candidat" (toujours = candidature soumise via `candidatures`).