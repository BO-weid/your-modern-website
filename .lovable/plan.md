
## Acceder aux documents des candidatures partielles

### Probleme identifie

Le tableau des candidatures partielles affiche bien le nombre de documents deposes (ex: "2/5 bulletins, 1/2 copies"), mais ces informations sont purement textuelles. Quand on clique sur "Details", la fiche s'ouvre sur l'onglet "Infos" et non sur l'onglet "Documents". Il faut donc naviguer manuellement vers l'onglet Documents pour y acceder.

### Solution proposee

1. **Rendre les compteurs de documents cliquables dans le tableau** (`PartialCandidaturesTable.tsx`) : transformer les textes "2/5 bulletins, 1/2 copies" en liens cliquables qui ouvrent directement la fiche sur l'onglet Documents.

2. **Ajouter un bouton "Voir documents" dans la colonne Actions** quand des documents existent, en complement du bouton "Details".

3. **Permettre d'ouvrir la fiche directement sur l'onglet Documents** : modifier `openCandidatureDetail` dans `AdminCandidatures.tsx` pour accepter un parametre optionnel `defaultTab`, et l'utiliser pour piloter l'onglet actif du panneau lateral (`Tabs`).

### Details techniques

**Fichier 1 : `src/pages/admin/AdminCandidatures.tsx`**
- Ajouter un state `detailDefaultTab` (par defaut `"info"`)
- Modifier `openCandidatureDetail` pour accepter un second parametre optionnel `defaultTab?: string`
- Remplacer `defaultValue="info"` du composant `Tabs` par la valeur de ce state
- Passer la callback mise a jour au `PartialCandidaturesTable`

**Fichier 2 : `src/components/admin/PartialCandidaturesTable.tsx`**
- Ajouter une prop `onViewDocuments` pour ouvrir la fiche directement sur l'onglet Documents
- Rendre les compteurs de documents (bulletins/copies) cliquables, declenchant `onViewDocuments`
- Ajouter un petit bouton icone "documents" a cote du bouton "Details" quand des fichiers sont presents
- Utiliser `getDocumentUrl` (signed URLs) pour que les documents du bucket prive soient accessibles

Aucune modification de base de donnees n'est necessaire. Les donnees sont deja recuperees via `SELECT *` sur la table `candidatures`.
