

## Refonte du Dashboard Administration

### Vue d'ensemble

Le dashboard actuel affiche des totaux globaux (contacts, candidatures, recrutement, vues). Il sera remplace par des metriques hebdomadaires actionnables centrees sur le funnel commercial : leads par filiere, rappels effectues, inscriptions JPO, candidatures, et entretiens.

### Nouvelles metriques (cartes en haut)

4 cartes principales affichant les donnees de la **semaine en cours** avec comparaison semaine precedente :

1. **Nouveaux leads (brochures)** -- total + detail par filiere (ECG, Scientifique, School of Talents)
2. **Leads rappeles** -- nombre de brochure_follow_ups avec `call_status != 'pending'` crees cette semaine
3. **Inscriptions JPO** -- interactions de type `jpo` cette semaine
4. **Candidatures recues** -- candidatures creees cette semaine

### Detail par filiere

Sous les cartes principales, une section avec le detail des nouveaux leads par programme :
- Prepa ECG
- Prepa Scientifique (MPSI)
- School of Talents
- Autres

Chaque filiere affiche le nombre de brochures telechargees cette semaine.

### Entretiens et candidatures de la semaine

Une section dediee affichant :
- Nombre de candidatures au statut `entretien_fixe` avec `interview_date` dans la semaine
- Nombre total de nouvelles candidatures de la semaine
- Liste des prochains entretiens prevus

### Graphique d'evolution hebdomadaire

Un graphique en barres/lignes (via Recharts, deja installe) montrant l'evolution sur les **8 dernieres semaines** de :
- Brochures telechargees (leads)
- Leads rappeles
- Inscriptions JPO
- Candidatures recues

Chaque metrique sera une ligne/barre de couleur distincte.

### Elements conserves

- Pipeline Candidatures (mis a jour avec les nouveaux statuts : en_cours, entretien_fixe, a_ete_recontacte, proposition_acceptation, acompte_verse, accepte, refuse, etc.)
- Derniers contacts
- Activite recente
- Actions rapides

### Sources de donnees

| Metrique | Table | Filtre |
|----------|-------|--------|
| Leads brochure | `interactions` | `interaction_type = 'brochure'`, groupe par `program` |
| Leads rappeles | `brochure_follow_ups` | `call_status != 'pending'` |
| Inscriptions JPO | `interactions` | `interaction_type = 'jpo'` |
| Candidatures | `candidatures` | par `created_at` |
| Entretiens | `candidatures` | `status = 'entretien_fixe'` et `interview_date` dans la semaine |

### Details techniques

**Fichier modifie** : `src/pages/admin/AdminDashboard.tsx`

**Changements principaux** :
- Remplacement des 4 stat cards actuelles par les nouvelles metriques hebdomadaires
- Ajout d'une requete pour les leads par programme (`interactions` filtrees par `interaction_type = 'brochure'`, groupees par `program`, sur la semaine courante et les 8 dernieres semaines)
- Ajout d'une requete pour les brochure_follow_ups rappeles cette semaine
- Ajout d'une requete pour les inscriptions JPO de la semaine
- Ajout d'une requete pour les candidatures et entretiens de la semaine
- Ajout d'un composant graphique utilisant `recharts` (`BarChart` ou `LineChart`) avec `ChartContainer` et `ChartTooltip` deja disponibles dans le projet
- Mise a jour du pipeline candidatures pour refleter les vrais statuts en base (en_cours, entretien_fixe, a_ete_recontacte, proposition_acceptation, acompte_verse, accepte, refuse, proposition_declinee, liste_attente)
- Pour le graphique historique : une requete recuperant les interactions et candidatures des 8 dernieres semaines, puis regroupement cote client par semaine

**Aucune modification de base de donnees** -- toutes les donnees necessaires existent deja dans les tables `interactions`, `brochure_follow_ups` et `candidatures`.

