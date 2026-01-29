

## Plan d'amelioration de la visibilite des candidatures partielles

### Probleme identifie

Les candidatures partielles existent dans la base de donnees mais peuvent ne pas etre visibles dans le portail admin pour deux raisons :

1. **Colonnes masquees** : Les preferences de colonnes sont stockees dans le navigateur (`localStorage`). Si la colonne "En cours" a ete masquee, les candidatures partielles n'apparaissent pas.

2. **Interface Kanban inadaptee** : Le tableau Kanban est optimise pour le suivi des candidatures completes, pas pour identifier les abandons.

### Donnees actuelles

| Candidat | Programme | Etape | Date | Statut |
|----------|-----------|-------|------|--------|
| Francois Libert | School Talents | 2/4 | 28 jan | Partielle |
| Francois Libert | School Talents | 2/4 | 26 jan | Partielle |
| Jacques Test | Prepa MPSI | 2/4 | 26 jan | Partielle |
| Simon Chaussende | Prepa ECG | 2/4 | 26 jan | Partielle |

### Solution proposee

Ajouter un **nouvel onglet "Candidatures partielles"** avec une vue tableau dediee qui affiche :

```text
+------------------------------------------------------------------+
| CANDIDATURES PARTIELLES (4)                                      |
+------------------------------------------------------------------+
| Nom          | Email              | Programme    | Etape | Date   |
|--------------|--------------------|--------------| ------|--------|
| F. Libert    | francois@...       | School Tal.  | 2/4   | 28 jan |
| J. Test      | simon@...          | Prepa MPSI   | 2/4   | 26 jan |
+------------------------------------------------------------------+
```

### Modifications techniques

**Fichier** : `src/pages/admin/AdminCandidatures.tsx`

1. **Ameliorer le filtre "Partielles"** :
   - Quand le filtre "Partielles" est actif, afficher une vue tableau au lieu du Kanban
   - Inclure : nom, email, telephone, programme, etape actuelle, date de creation
   - Ajouter un bouton "Relancer" pour contacter le candidat

2. **Ajouter des informations sur l'etape** :
   - Afficher "Etape X/4" pour indiquer ou le candidat s'est arrete
   - Afficher le temps ecoule depuis le debut de la candidature

3. **Forcer la visibilite** :
   - Quand on clique sur "Partielles", la colonne "En cours" devient automatiquement visible

### Details d'implementation

La vue tableau pour les candidatures partielles affichera :
- Informations de contact (nom, email, telephone)
- Programme concerne
- Progression (etape actuelle sur 4)
- Date de creation et temps ecoule
- Actions rapides (voir details, envoyer un email de relance)

### Impact attendu

- Visibilite immediate de toutes les candidatures partielles
- Identification rapide des candidats a relancer
- Interface adaptee au suivi des abandons

