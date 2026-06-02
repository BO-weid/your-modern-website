## Objectif

Transformer le filtre étoile « Prioritaires » de l'onglet *Tous* en un onglet à part entière **Priorité Parcoursup** (placé entre *Tous* et *Brochures*), corriger le bouton de dépriorisation, étendre les règles aux candidatures en cours/partielles, ajouter des badges et un bouton 1‑clic d'ajout depuis n'importe quel lead.

## Règles inchangées

Les règles auto-priorité existantes (`src/lib/contactPriority.ts`) sont conservées telles quelles : JPO passée sans suite, brochure chaud sans JPO future, brochure « à suivre », ⭐ manuel. **On ajoute une seule nouvelle règle** : candidature non terminée (`submitted_at IS NULL` OU `status = 'en_cours'`).

## 1. Fix dépriorisation (bug actuel)

Aujourd'hui, le bouton 👁️‍🗨️ écrit bien `contacts.priority_dismissed_at` mais `priorityMap` ne lit jamais ce champ → la personne reste affichée.

→ Dans `computeContactPriority` (ou wrapper côté `AdminCRM`), si `priority_dismissed_at` est non null **et** postérieur au dernier signal déclencheur, on force `isPriority = false`. Le champ existe déjà en DB, aucune migration nécessaire.

## 2. Nouvel onglet « Priorité Parcoursup »

Dans `src/pages/admin/AdminCRM.tsx` :

- Ajouter un `<TabsTrigger value="priorite">` entre `tous` et `brochures` avec un compteur.
- Nouveau `TabsContent` qui réutilise `PriorityLeadsTable` (déjà fait pour ça) alimenté par `currentYearContacts` filtrés sur `priorityMap.get(id)?.isPriority`.
- Retirer le bouton **Prioritaires** (étoile) de la barre de filtres de l'onglet *Tous* + supprimer `priorityOnly` du state et des deux `filteredContacts` memos.
- Ajouter dans l'onglet un **sous-filtre** « Source de priorité » : `Tous / JPO (passée) / Candidature non terminée / ⭐ manuel / Brochure chaud / Brochure à suivre`. Le filtrage utilise `priorityMap.reasons[]`.
- Ajouter un sélecteur d'**état de suivi** déjà présent dans `PriorityLeadsTable` (callStatus + qualification) — on s'en sert pour compter « rappelé / non rappelé », à la manière de l'onglet Événements. Un petit récap en haut : `Total · À rappeler · Sans réponse · Relancés · Qualifiés`. --> modifier cet élément pour ajouter un "Parti ailleurs" (rouge) là ou "qualifié" est vert, "relancé" est bleu et "sans réponse" orange. 

## 3. Inclure les candidatures non terminées

- Étendre `derivedSignalsMap` et `priorityMap` avec `hasPartialCandidature` (calculé depuis la table `candidatures` filtrée sur `submitted_at IS NULL OR status='en_cours'`).
- Ajouter dans `computeContactPriority` une raison : `'Candidature non terminée'`.
- Note : toutes les candidatures ont déjà un `contact_id` non null (vérifié en DB : 0 candidature orpheline) — donc pas besoin de créer une fiche, le lead est toujours présent dans `contacts`.

## 4. Badges visibles dans la table

Dans la colonne « Contact » de `PriorityLeadsTable`, ajouter à côté du nom :

- `🎓 JPO` (vert) si `pastEventContactIds` ou `upcomingEventContactIds` contient le contact.
- `📝 Candidature partielle` (orange) si `hasPartialCandidature`.

Les deux badges peuvent coexister.

## 5. Bouton 1-clic « Ajouter à Priorité Parcoursup »

- Dans la `ContactRow` de l'onglet *Tous* (et idéalement dans `ContactProfileSheet`), remplacer l'étoile actuelle par un bouton ⭐ avec tooltip « Ajouter à Priorité Parcoursup » → toggle `is_priority` (déjà câblé via `togglePriorityMutation`). Quand actif, il sert aussi de raccourci pour retirer.
- Le bouton 👁️‍🗨️ (`priority_dismissed_at`) reste accessible **dans** l'onglet Priorité Parcoursup pour masquer un auto-prioritaire sans toucher au statut.

## Section technique

- Fichiers modifiés : `src/pages/admin/AdminCRM.tsx`, `src/lib/contactPriority.ts`, `src/components/admin/PriorityLeadsTable.tsx`.
- Pas de migration DB (colonnes `is_priority`, `priority_dismissed_at` déjà en place).
- Filtres et compteurs calculés côté client via `useMemo` à partir des données déjà chargées (`contacts`, `candidatures`, `brochureFollowUps`, `jpoRegistrations`).
- Le bouton dismiss garde son comportement « réversible » via toast → on s'assure juste qu'il prend effet dans l'UI grâce à la prise en compte de `priority_dismissed_at` dans `priorityMap`.

## Hors-scope

- Pas de refonte du `priority_dismissed_at` → on garde le champ existant.
- Pas de modification de la table `candidatures`.
- Pas de changement des règles de priorité existantes (juste l'ajout « candidature non terminée »).