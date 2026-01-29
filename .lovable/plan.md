

## Plan de correction du processus de candidature School Talents

### Probleme identifie

Les candidatures WeiD School Talents echouent car 6 questions motivationnelles sont collectees par le formulaire mais ne sont pas enregistrees dans la base de donnees.

**Donnees concernees :**
- Pourquoi rejoindre WeiD School Talents (`motivation_weid`)
- Equilibre etudes/pratique (`equilibre_etudes_pratique`)
- Enseignement a un debutant (`enseignement_debutant`)
- Objectifs dans la discipline (`objectifs_discipline`)
- Objectifs academiques (`objectifs_academiques`)
- Qualite atout professionnel (`qualite_atout`)

### Solution en 2 parties

#### Partie 1 : Migration base de donnees

Ajouter les 6 colonnes manquantes dans la table `candidatures` :

```text
+-----------------------------+---------+
| Nouvelle colonne            | Type    |
+-----------------------------+---------+
| motivation_weid             | text    |
| equilibre_etudes_pratique   | text    |
| enseignement_debutant       | text    |
| objectifs_discipline        | text    |
| objectifs_academiques       | text    |
| qualite_atout               | text    |
+-----------------------------+---------+
```

#### Partie 2 : Mise a jour de l'Edge Function

Modifier `supabase/functions/submit-candidature/index.ts` pour :

1. Ajouter les 6 champs dans l'interface `CandidatureRequest`
2. Inclure ces champs dans l'objet `candidatureData` envoye a la base de donnees

### Impact

Apres correction :
- Les candidats School Talents pourront completer leur candidature
- Les 6 questions de motivation seront enregistrees
- Les candidatures bloquees pourront etre resoumises

### Tests a effectuer

1. Soumettre une candidature complete School Talents
2. Verifier que les 6 reponses apparaissent dans la base de donnees
3. Confirmer la reception de l'email de confirmation

