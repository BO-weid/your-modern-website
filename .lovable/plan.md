
## Objectif

Ajouter une vue Kanban dans l'onglet "À prioriser" du CRM Admin, permettant de classer les leads par source (JPO, Brochure, Autre) **et** par niveau scolaire (Terminale, Première, Seconde et avant, Post-Bac, Inconnu). Afficher partout un badge "niveau" sur les contacts pour identifier en un coup d'œil si c'est une urgence (Terminale = rentrée cette année).

## 1. Normalisation du niveau

Le champ `contacts.classe` existe déjà mais contient ~25 variantes ("Terminale", "terminale ", "TERMINALE", "Term", "CPGE ECG…"). Plutôt qu'une migration risquée sur 3122 lignes, on ajoute un **helper côté front** `normalizeNiveau(classe)` qui mappe vers 5 buckets :

- `terminale` (urgence rentrée année courante)
- `premiere`
- `seconde_avant` (Seconde + tout ce qui est plus jeune)
- `post_bac` (Post-Bac, CPGE 1A/2A/khûbe, etc.)
- `inconnu` (null, vide, "Autre" non classable)

Chaque bucket a une couleur dédiée (rouge urgence pour Terminale, orange pour Première, etc.).

## 2. Auto-remplissage à partir des sources

Quand `contacts.classe` est vide, on tente de l'inférer dynamiquement (sans écrire en DB tant que l'admin n'a pas validé) :

- **Brochure** : lire la `interaction` liée et chercher un champ niveau dans son payload (le formulaire de brochure le demande déjà).
- **Notes de call** : chercher dans `brochure_follow_ups.call_notes` et `contact_activity_logs` les mots-clés "terminale", "première", "seconde", "post-bac", "1ère", "1ere", "term", etc. (regex insensible à la casse + accents).
- Si trouvé → afficher le badge avec une petite icône "auto-détecté", cliquable pour confirmer et écrire dans `contacts.classe`.

## 3. Badge niveau visible partout

Composant réutilisable `<NiveauBadge classe={contact.classe} contactId={contact.id} />` à insérer dans :

- `ContactRow` (toutes les listes CRM, y compris À prioriser)
- `CRMKanbanView` (cartes existantes par statut)
- `ContactProfileSheet` (header, à côté du nom)
- `BrochureLeadsTable`, `PartialCandidaturesTable`, `JPOConfirmationTable`

Badge cliquable → ouvre un petit popover Select avec les 5 buckets pour édition manuelle rapide (update `contacts.classe` directement). Si niveau auto-détecté non confirmé, badge en outline + tooltip "détecté depuis…".

## 4. Nouvelle vue Kanban "À prioriser"

Sur l'onglet `prioriser`, ajouter un toggle Liste/Kanban (comme sur l'onglet Tous).

**Layout Kanban** : 2 axes possibles via un sélecteur "Grouper par" :

- **Par source** (par défaut) : colonnes = JPO · Brochure · Événement · Autre. Sur chaque carte, le badge niveau est visible.
- **Par niveau** : colonnes = Terminale (urgence) · Première · Seconde et avant · Post-Bac · Niveau inconnu. Sur chaque carte, des tags de source.

Drag & drop **seulement** en mode "Par niveau" → met à jour `contacts.classe` au bucket cible. En mode "Par source" : pas de drag (la source dérive de données, pas modifiable).

Cartes réutilisent le style des cartes Kanban existantes (`CRMKanbanView.tsx`) avec adaptation : nom, email, badges source (JPO/Brochure), badge niveau, programmes d'intérêt, date dernier contact.

## 5. Fichiers impactés

- **Nouveau** `src/lib/niveau.ts` — `normalizeNiveau`, `NIVEAU_BUCKETS`, couleurs, helpers d'inférence depuis notes
- **Nouveau** `src/components/admin/NiveauBadge.tsx` — badge + popover édition
- **Nouveau** `src/components/admin/PriorityKanbanView.tsx` — Kanban dédié à l'onglet À prioriser
- **Modif** `src/pages/admin/AdminCRM.tsx` — toggle Liste/Kanban sur onglet `prioriser`, intégration `NiveauBadge` dans `ContactRow`
- **Modif** `src/components/admin/ContactProfileSheet.tsx` — affichage du badge dans le header
- **Modif** `src/components/admin/CRMKanbanView.tsx` — ajouter badge niveau sur les cartes existantes
- **Modif** `src/components/admin/BrochureLeadsTable.tsx`, `PartialCandidaturesTable.tsx`, `JPOConfirmationTable.tsx` — colonne ou badge niveau

## 6. Hors scope (à confirmer si nécessaire)

- Pas de migration DB ni de nouvelle colonne — on réutilise `contacts.classe` existant.
- Pas de réécriture automatique en masse des 25 variantes existantes (le helper de normalisation s'en charge en lecture).
- Pas d'extraction NLP avancée des notes — simple détection regex des mots-clés évidents.
