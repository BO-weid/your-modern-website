## Objectif

Ajouter une vue **Kanban** (en plus de la vue Tableau actuelle) pour les **candidatures partielles** dans `/admin/candidatures`, avec sur chaque carte les infos contact et les raccourcis rapides mail / téléphone.

## Comportement

Sur l'onglet "Partielles", ajouter un toggle **Tableau / Kanban** (sélecteur en haut à droite, à côté du filtre de période).

- **Tableau** : vue actuelle inchangée (`PartialCandidaturesTable`).
- **Kanban** : nouvelle grille de cartes par programme (Prépa ECG, Prépa MPSI/MP, Prépa PCSI, School Talents, Autres) — colonnes scrollables comme la vue Kanban des candidatures complètes.

## Contenu de chaque carte (vue Kanban partielles)

- Nom + prénom du candidat
- Email (tronqué)
- Badge programme
- Badge étape (ex: 2/4, 3/4)
- Date de création (relative : "il y a X jours")
- **Raccourcis contact** alignés à droite :
  - Icône **Mail** → `mailto:{email}` (si email présent)
  - Icône **Téléphone** → `tel:{phone}` (si téléphone présent)
  - Les boutons doivent `stopPropagation` pour ne pas ouvrir la fiche détail au clic
- Clic sur le reste de la carte → ouvre la fiche détail (comme aujourd'hui)

## Implémentation technique

1. **`src/components/admin/PartialCandidaturesTable.tsx`**
   - Ajouter une prop `viewMode: 'table' | 'kanban'` OU créer un composant frère `PartialCandidaturesKanban.tsx` (préféré pour clarté).
2. **Nouveau fichier** `src/components/admin/PartialCandidaturesKanban.tsx`
   - Reçoit les mêmes props que la table (candidatures filtrées + handlers).
   - Regroupe les candidatures par programme via la même logique que `CandidaturesDashboard` (`matchesProgram`).
   - Réutilise les filtres date (header partagé) — soit le header est extrait dans un composant commun, soit dupliqué simplement.
   - Style cohérent avec le Kanban existant (cards `bg-[hsl(220,20%,16%)]`, badges).
3. **`src/pages/admin/AdminCandidatures.tsx`**
   - Ajouter un état `partialViewMode: 'table' | 'kanban'` (défaut : `'table'`).
   - Toggle `<Tabs>` ou deux boutons `Table / Kanban` à côté du sélecteur de période.
   - Brancher conditionnellement `PartialCandidaturesTable` ou `PartialCandidaturesKanban`.

## Hors scope

- Pas de drag & drop dans le Kanban partielles (les cartes ne changent pas de colonne — le programme est figé par candidature).
- Aucun changement de logique métier ni de schéma DB.
- Aucune modification des autres vues (Toutes / Complètes).