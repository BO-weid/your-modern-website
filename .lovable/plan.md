
## Renommer "Webinaire" en "Reunion d'information en ligne" pour WeiD School Talents

### Objectif

Remplacer le terme "webinaire" par "reunion d'information en ligne" dans l'interface utilisateur et ajouter un texte descriptif expliquant le contenu de ces reunions.

---

### Modifications a effectuer

#### 1. Page Portes Ouvertes (`src/pages/PortesOuvertes.tsx`)

**Section Webinaires (lignes 457-521)** - Modifier les textes affichés :

| Element | Avant | Apres |
|---------|-------|-------|
| Titre h2 (ligne 468) | "Webinaires en ligne" | "Reunions d'information en ligne" |
| Description (ligne 470-472) | "Format 100% en ligne (~1h) — Presentation du cursus WeiD School Talents" | Nouveau paragraphe descriptif detaille |
| Message "aucune date" (ligne 516) | "Les prochaines dates de webinaires seront bientot annoncees." | "Les prochaines dates de reunions d'information seront bientot annoncees." |

**Nouveau texte descriptif a ajouter** :
```text
Au cours de ces reunions d'information, le directeur de l'ecole, accompagne d'un etudiant, presente les fondamentaux du Bachelor : philosophie de l'ecole, methode pedagogique, contenus des cours, modalites d'admission, debouches professionnels, etc.

La presentation est suivie d'un temps d'echange dedie aux questions, afin de repondre precisement a vos interrogations sur le programme.
```

#### 2. Hook useEventDates (`src/hooks/useEventDates.tsx`)

**Fonction `getTypeLabel`** (lignes 70-81) - Modifier le label affiche :

| Type | Avant | Apres |
|------|-------|-------|
| `webinaire` | "Webinaire" | "Reunion info en ligne" |

**Fallback data** (lignes 36-39) - Mettre a jour le `typeLabel` :

| Champ | Avant | Apres |
|-------|-------|-------|
| `typeLabel` | "Webinaire" | "Reunion info en ligne" |

---

### Fichiers a modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/PortesOuvertes.tsx` | Titre de section, description, message vide |
| `src/hooks/useEventDates.tsx` | `getTypeLabel()` et fallback data |

---

### Resultat attendu

La section pour WeiD School Talents affichera :

```text
REUNIONS D'INFORMATION EN LIGNE

Au cours de ces reunions d'information, le directeur de l'ecole, 
accompagne d'un etudiant, presente les fondamentaux du Bachelor : 
philosophie de l'ecole, methode pedagogique, contenus des cours, 
modalites d'admission, debouches professionnels, etc.

La presentation est suivie d'un temps d'echange dedie aux questions, 
afin de repondre precisement a vos interrogations sur le programme.

[Cartes de dates]
```

Note : Les identifiants techniques (`event_type: 'webinaire'`) restent inchanges dans la base de donnees et le code pour ne pas casser la logique existante. Seuls les labels affiches a l'utilisateur sont modifies.
