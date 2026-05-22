## Objectif

Refondre l'onglet CRM **Tous** pour qu'il intègre toutes les fonctionnalités de l'onglet **À prioriser** (qui disparaît). Le statut dérivé d'un lead devient `Nouveau → Brochure → Qualifié → JPO → Candidat` (+ `Perdu`), et l'étoile prioritaire devient un filtre auto-calculé selon des règles métier.

---

## 1. Nouveau statut dérivé (`src/lib/contactDerivedStatus.ts`)

Remplacer les statuts actuels par la cascade suivante (priorité décroissante) :

```
lost > converted (Candidat) > jpo > qualified > brochure > new
```

- **Candidat** : une candidature existe → `converted`
- **Perdu** : statut manuel `lost` ou `call_status = lost`
- **JPO** : inscription à une JPO (passée ou future)
- **Qualifié** : qualification manuelle (statut manuel `qualified`/`contacted`, brochure `qualification` = hot/warm, ou `call_status ∈ {follow_up, called, no_response, voicemail, to_follow}`) — fusionne l'ancien "Contacté" + "Qualifié"
- **Brochure** : un signal brochure existe (interaction brochure ou follow-up), sans qualification manuelle
- **Nouveau** : aucun signal — la sous-colonne "À contacter" disparaît

attention : le "Brochure" doit inclure aussi les sans réponses et assimilés (tous ceux contactés sans qu'on puisse avoir assez d'information pour les qualifier, et ceux qu'on a pas pu contacter... no response et messagerie) --> le "qualifié" ne garde que ceux qui sont vraiment qualifiés

La carte kanban garde `dbStatus` pour pouvoir drag-and-dropper, mais on supprime totalement la colonne `contacted` / `to_contact`.

## 2. Étoile prioritaire automatique (`src/lib/contactPriority.ts` — nouveau fichier)

Fonction `isPriorityLead(contact, signals)` qui renvoie `true` si **au moins une** des conditions :

1. `contact.is_priority === true` (étoile manuelle, comme aujourd'hui)
2. **JPO passée sans suite** : inscrit à une JPO dont `event_date < today` ET pas candidat ET pas perdu
3. **Qualifié & chaud sans JPO future** : `brochure.qualification === 'hot'` ET pas d'inscription JPO future ET pas candidat
4. **Brochure "à suivre"** : règle déjà calculée dans `BrochureLeadsTable` (`derivedStatus === 'to_follow'` ou `manual_to_follow === true`)

L'étoile reste cliquable pour toggle manuel (`is_priority`). En affichage, on combine l'étoile manuelle ET les conditions auto (icône remplie dès qu'une condition est vraie ; tooltip indique la raison).

## 3. Onglet "Tous" — nouvelle structure

Suppression de l'onglet "À prioriser" et de ses TabsContent. L'onglet "Tous" devient :

**Barre de filtres** (au-dessus) :

- Recherche, Statut, Univers (existants)
- **Nouveau** : bouton/toggle "⭐ Prioritaires uniquement" (filtre sur `isPriorityLead`)
- Toggle vue Liste / Kanban

**Vue Liste** : remplacée par `PriorityLeadsTable` (colonnes riches : Univers, Date demande, Niveau d'études, Email, 1er appel, 2e appel, Dernier appel, Statut appel, Qualification), mais affichant **tous les contacts filtrés** (pas seulement prioritaires). L'étoile en début de ligne reflète `isPriorityLead`.

**Vue Kanban** : `CRMKanbanView` mis à jour avec les nouvelles colonnes (Nouveau / Brochure / Qualifié / JPO / Candidat / Perdu). On ajoute par-dessus le même switch "Grouper par : Source | Niveau | Action" que `PriorityKanbanView` (extraire ce switch dans un composant partagé `KanbanGroupToggle`).

## 4. Synchronisation Brochure ↔ Tous

Aujourd'hui les deux vues lisent déjà `brochure_follow_ups` et `contacts` via React Query → cohérent en lecture.
À garantir en écriture :

- Quand on change un `call_status` / `qualification` / `manual_to_follow` dans l'une ou l'autre vue, invalider **les deux** queries (`crm-contacts`, `crm-brochure-followups-full`, `brochure-leads`).
- `PriorityLeadsTable` (réutilisé en vue Liste de "Tous") expose déjà ces mutations ; vérifier que `BrochureLeadsTable` invalide aussi `crm-contacts` (ajouter si manquant).

## 5. Suppressions / nettoyage

- Retirer `TabsTrigger` + `TabsContent` `prioriser` dans `AdminCRM.tsx`
- Retirer l'état `priorityView`, le calcul `priorityContacts` reste mais devient `priorityFiltered` (sous forme de prédicat appliqué à `filteredContacts` quand le toggle est actif)
- Conserver `PriorityKanbanView` et `PriorityLeadsTable` comme briques réutilisées dans l'onglet Tous
- Supprimer dans `contactDerivedStatus.ts` les entrées `to_contact` et `contacted`

## Détails techniques

- **Fichiers modifiés** : `src/lib/contactDerivedStatus.ts`, `src/components/admin/CRMKanbanView.tsx`, `src/components/admin/PriorityKanbanView.tsx` (extraire toggle), `src/components/admin/PriorityLeadsTable.tsx` (accepter un prop `mode='all'|'priority'` pour ne pas dépendre de `is_priority`), `src/pages/admin/AdminCRM.tsx`, `src/components/admin/BrochureLeadsTable.tsx` (invalidations).
- **Fichier créé** : `src/lib/contactPriority.ts` (logique étoile auto).
- **Pas de migration DB** : tout est dérivé côté front à partir des tables existantes (`contacts`, `candidatures`, `interactions`, `brochure_follow_ups`).
- **Drag & drop kanban "Tous"** : drop dans "Qualifié" écrit `status='qualified'` ; drop dans "Perdu" écrit `status='lost'`. Les colonnes Brochure/JPO/Candidat sont **dérivées** (pas de drop écriture) — on désactive le drop sur ces colonnes via `isDropDisabled`.

## Points à confirmer

1. Pour la colonne **Candidat** dans le nouveau kanban : drop autorisé (= écrit `status='converted'` même sans candidature réelle), ou en lecture seule ? --> autorisé
2. Lorsqu'un lead JPO est inscrit à une JPO **passée** mais qu'il devient candidat ensuite, il sort de "JPO" pour aller dans "Candidat" — OK ? (déjà géré par la cascade) --> oui
3. Le filtre "Statut" du select reste sur les statuts DB (`new`, `qualified`, etc.) ou doit-il refléter les nouveaux statuts dérivés (Brochure, JPO, Candidat) ? --> les nouveaux statuts dérivés