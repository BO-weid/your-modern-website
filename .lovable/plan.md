## Objectif

Changer le critère qui sépare l'onglet **Tous** de l'onglet **Année précédente** dans `AdminCRM.tsx` : aujourd'hui on regarde la date de création / première interaction du contact ; on veut désormais regarder sa **dernière interaction** (toutes interactions confondues, déjà calculée dans `contactSignals.lastInteraction`).

Tout contact dont la dernière interaction est **< 1er septembre de l'année académique courante** (calculé en dynamique via `getSchoolYearStartDate()`, déjà utilisé) bascule dans **Année précédente**. Les autres restent dans **Tous**. Si un contact n'a aucune interaction (lastInteraction null), on retombe sur sa date de création comme aujourd'hui pour ne perdre personne. Cette date est utilisée pour décider si on est en Tous ou en Année précédente (date de création **< 1er septembre de l'année académique courante**).

L'onglet **Année précédente** garde sa vue actuelle, **plus** la même UI que **Tous** (vue Liste `PriorityLeadsTable` + vue Kanban `CRMKanbanView` avec le sélecteur de groupement, toggle "⭐ Prioritaires uniquement", filtres recherche/statut/univers, etc.).

---

## 1. Nouveau split (`AdminCRM.tsx`, ~ligne 290)

Déplacer le calcul de `currentYearContacts` / `previousYearContacts` **après** `contactSignals` (qui contient déjà `lastInteraction`). Nouvelle règle :

```
const ref = signals.lastInteraction ?? contact.created_at
si ref >= schoolYearStart → current
sinon → previous
```

Conséquence : un lead créé en juin 2025 mais recontacté en octobre 2025 remonte dans **Tous**. Un lead créé en octobre 2025 sans aucune interaction depuis reste dans **Tous** via le fallback `created_at`.

## 2. Onglet "Année précédente" — même UI que "Tous"

Refactor : extraire le contenu de `<TabsContent value="tous">` (barre de filtres + toggle Prioritaires + switch Liste/Kanban + `PriorityLeadsTable` + `CRMKanbanView` + sélecteur de groupement) dans un composant local `AllContactsView` qui prend en props :

- `contacts` (la liste à afficher)
- `signals`, `priorityMap` (déjà calculés au niveau page)
- `bannerSlot?` (pour insérer le bandeau ambre "contacts antérieurs au 1er sept…" dans Année précédente)
- les états de filtres : on garde **un seul jeu** (`searchTerm`, `filterStatus`, `filterUniverse`, `priorityOnly`, `viewMode`, `groupBy`) partagés entre les deux onglets pour éviter de doubler la machinerie. Les sélections persistent quand on change d'onglet.

Utiliser ce composant dans :

- `<TabsContent value="tous">` avec `contacts={currentYearContacts}`
- `<TabsContent value="annee_precedente">` avec `contacts={previousYearContacts}` + bannerSlot

Supprimer l'ancien rendu spécifique d'année précédente (recherche/select/date range/`ContactRow`) — remplacé par la vue unifiée. Le filtre date range `dateFrom`/`dateTo` n'était utilisé que là ; on peut soit le réintégrer dans `AllContactsView` (utile pour les deux), soit le retirer. **À confirmer.**

## 3. Compteurs d'onglets

`stats.total` et `stats.previousYear` continuent de refléter respectivement `currentYearContacts.length` et `previousYearContacts.length` ; ils se mettent à jour automatiquement grâce au nouveau split.

---

## Détails techniques

- Fichier modifié : `src/pages/admin/AdminCRM.tsx` uniquement (logique purement front, déjà en cache React Query).
- `contactSignals.lastInteraction` agrège déjà : `last_interaction_at`, `first_interaction_at`, candidatures, stages, JPO. C'est la même source utilisée par la colonne "Dernière interaction" → cohérence garantie.
- Le `useMemo` du split devra dépendre de `[contacts, contactSignals]`.
- Pas de migration DB.

## Points à confirmer

1. **Contacts sans aucune interaction** (lastInteraction null) : on garde le fallback `created_at` (proposé ci-dessus) ou on les bascule systématiquement dans "Année précédente" ? fallback gardé
2. **Filtre date range** (`dateFrom`/`dateTo`) actuel d'Année précédente : on le porte dans la nouvelle `AllContactsView` partagée (dispo dans les 2 onglets), ou on le retire ? on les garde