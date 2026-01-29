

## Améliorer la visibilité des candidatures partielles avec filtre par date

### Constat rassurant

Les données des candidatures partielles ne sont **pas perdues**. Le système de sauvegarde partielle a correctement enregistré :
- Les informations de contact (nom, email, téléphone)
- Le programme choisi
- Le niveau d'études
- L'étape à laquelle le candidat s'est arrêté

### Ce qui manque dans l'interface actuelle

La vue "Candidatures partielles" existe mais ne permet pas de filtrer par période. Pour retrouver facilement les candidatures de la semaine dernière, nous allons ajouter un sélecteur de dates.

### Interface proposée

```text
+------------------------------------------------------------------+
| CANDIDATURES PARTIELLES (6)                                      |
|------------------------------------------------------------------|
| Période: [7 derniers jours ▼]  Du: [22 jan] Au: [29 jan]  [Reset]|
|------------------------------------------------------------------|
| Candidat       | Contact          | Programme      | Étape | Date |
|----------------|------------------|-----------------| -----|------|
| François Libert| 0677...          | School Talents | 2/4  | 28 jan|
| Jacques Test   | 0652...          | Prépa MPSI     | 2/4  | 26 jan|
| Simon Chaussende| 0652...         | Prépa ECG      | 2/4  | 26 jan|
+------------------------------------------------------------------+
```

### Modifications techniques

**Fichier 1** : `src/pages/admin/AdminCandidatures.tsx`
- Ajouter les états pour le filtrage par date : `dateFrom`, `dateTo`, `datePreset`
- Modifier la logique de filtrage pour inclure la plage de dates
- Passer les props de filtre au composant `PartialCandidaturesTable`

**Fichier 2** : `src/components/admin/PartialCandidaturesTable.tsx`
- Ajouter une barre de filtres dans le header avec :
  - Un dropdown de raccourcis (7 jours, 30 jours, ce mois, toutes)
  - Deux sélecteurs de date (début/fin)
  - Un bouton réinitialiser
- Utiliser les composants `Popover` + `Calendar` existants avec `pointer-events-auto`

### Raccourcis de période disponibles

| Raccourci | Description |
|-----------|-------------|
| 7 derniers jours | Par défaut, répond à votre besoin actuel |
| 30 derniers jours | Pour une vue plus large |
| Ce mois-ci | Mois en cours |
| Toutes les dates | Sans restriction |

### Fichiers concernés

| Fichier | Modification |
|---------|--------------|
| `src/pages/admin/AdminCandidatures.tsx` | États de dates, logique de filtrage |
| `src/components/admin/PartialCandidaturesTable.tsx` | Interface de sélection de dates |

