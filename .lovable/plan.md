## Problème

Timéo a JPO future (10 juin 2026) **et** candidature soumise. Notre logique court-circuite « Événement » à cause de `hasCandidature`, donc il retombe en « À rappeler ». Or « Candidat » est à la fois un statut **et une action** (comme dans l'onglet Brochure, cf. `brochureLeadStatus.ts` où `candidate` est en tête de cascade).

## Règle cible

Ajouter une action **« Candidat »** en haut de la cascade `priorityAction`, qui gagne sur tout :

```
candidate > event_registered > follow_up > no_answer > to_watch > call_today
```

Affichage : badge vert émeraude, icône `GraduationCap` (cohérent avec BrochureLeadsTable).

| Cas                              | Action                  |
| -------------------------------- | ----------------------- |
| Candidat (peu importe le reste)  | **Candidat** (nouveau)  |
| JPO future, non candidat         | Événement               |
| JPO passée, non candidat         | call_today / call_status|

## Changements

**`src/lib/priorityAction.ts`**
- Ajouter `'candidate'` au type `PriorityAction`.
- En tête de `getPriorityAction` : `if (input.hasCandidature) return 'candidate';`
- Ajouter l'entrée correspondante dans `PRIORITY_ACTION_CONFIG` (label « Candidat », short « Candidat », color `bg-emerald-500`).

**`src/components/admin/PriorityLeadsTable.tsx`**
- Étendre la logique d'override « Événement » : si `candidateContactIds.has(contact.id)` ET `callStatus === 'pending'` → afficher badge **Candidat** vert (icône `GraduationCap`) à la place du Select. Le Select reste accessible pour override manuel.
- Ajouter une entrée `candidate` dans `callStatusConfig` (alias visuel) ou un objet `candidateActionConfig` parallèle à `eventActionConfig`.
- Cascade : `candidate` > `event` > statut brut.

**`src/components/admin/PriorityKanbanView.tsx`**
- La colonne « Candidat » apparaîtra automatiquement via `getPriorityAction` (qui retourne désormais `'candidate'`), une fois la config ajoutée. Vérifier que `candidateContactIds` est bien passé au `getPriorityAction` via `hasCandidature`.

## Vérification

Timéo doit afficher le badge vert **Candidat** dans la colonne « Statut appel » de l'onglet Tous, et apparaître dans la colonne « Candidat » du Kanban Action. Un candidat sans JPO future affiche aussi « Candidat ».
