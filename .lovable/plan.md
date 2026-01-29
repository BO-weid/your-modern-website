

## Audit du processus de candidature WeiD Prepa

### Resultat des tests

J'ai effectue des tests complets sur les deux programmes Prepa (ECG et MPSI). Voici les resultats :

| Test | Programme | Resultat |
|------|-----------|----------|
| Submission API | prepa-ecg | OK |
| Submission API | prepa-mpsi | OK |
| Enregistrement DB | prepa-ecg | OK |
| Enregistrement DB | prepa-mpsi | OK |
| Email confirmation | prepa-ecg | OK |
| Email confirmation | prepa-mpsi | OK |
| Notification Slack | prepa-ecg | OK |

### Conclusion pour WeiD Prepa

Le processus de candidature WeiD Prepa (ECG et MPSI) fonctionne correctement :
- Les donnees sont enregistrees dans la base de donnees
- Les emails de confirmation sont envoyes aux candidats et aux administrateurs
- Les notifications Slack sont envoyees

### Probleme identifie (School Talents uniquement)

En revanche, j'ai identifie un probleme critique pour **WeiD School Talents** :

5 champs de motivation collectes dans le formulaire ne sont **pas transmis** au backend :

| Champ frontend | Colonne DB | Statut |
|----------------|------------|--------|
| `motivationWeid` | `motivation_weid` | Non envoye |
| `equilibreEtudesPratique` | `equilibre_etudes_pratique` | Non envoye |
| `enseignementDebutant` | `enseignement_debutant` | Non envoye |
| `objectifsAcademiques` | `objectifs_academiques` | Non envoye |
| `qualiteAtout` | `qualite_atout` | Non envoye |

Cela explique pourquoi certaines candidatures School Talents restent bloquees a l'etape 2.

### Correction necessaire

Modifier `src/pages/Candidature.tsx` pour ajouter les 5 champs manquants dans :
1. `savePartialCandidature()` (lignes 215-263)
2. `handleSubmit()` (lignes 333-396)

### Details techniques

Ajouter apres la ligne `objectifsDiscipline: formData.objectifsDiscipline,` dans les deux fonctions :

```text
// School Talents motivation questions
motivationWeid: formData.motivationWeid,
equilibreEtudesPratique: formData.equilibreEtudesPratique,
enseignementDebutant: formData.enseignementDebutant,
objectifsAcademiques: formData.objectifsAcademiques,
qualiteAtout: formData.qualiteAtout,
```

### Fichiers a modifier

| Fichier | Modification |
|---------|--------------|
| `src/pages/Candidature.tsx` | Ajouter les 5 champs dans savePartialCandidature et handleSubmit |

### Tests de validation

Apres correction :
1. Soumettre une candidature School Talents complete
2. Verifier que les 6 reponses de motivation apparaissent dans la base de donnees
3. Confirmer la reception de l'email de confirmation

