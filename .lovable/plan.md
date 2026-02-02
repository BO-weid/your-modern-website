
## Affichage des 6 questions du double projet dans l'admin Candidatures

### Contexte

Dans la vue détaillée d'une candidature (onglet "Infos"), seuls quelques champs sont affichés pour les profils School Talents. Les 6 questions motivationnelles sur le double projet du candidat ne sont pas visibles actuellement.

---

### Champs manquants à afficher

| Champ base de données | Libellé à afficher |
|----------------------|-------------------|
| `motivation_weid` | Motivation WeiD |
| `equilibre_etudes_pratique` | Équilibre études/pratique |
| `enseignement_debutant` | Enseignement débutant |
| `objectifs_discipline` | Objectifs dans la discipline |
| `objectifs_academiques` | Objectifs académiques |
| `qualite_atout` | Qualité / Atout principal |

---

### Modifications

#### Fichier : `src/pages/admin/AdminCandidatures.tsx`

**1. Ajouter une nouvelle section "Double Projet" dans l'onglet Infos**

Après la section "Profil Sportif/Artistique" (ligne ~803), ajouter une section dédiée aux 6 questions motivationnelles :

```typescript
{/* Double Projet - 6 Questions (School Talents) */}
{(selectedCandidature.motivation_weid || 
  selectedCandidature.equilibre_etudes_pratique || 
  selectedCandidature.enseignement_debutant ||
  selectedCandidature.objectifs_discipline ||
  selectedCandidature.objectifs_academiques ||
  selectedCandidature.qualite_atout) && (
  <div className="space-y-3">
    <h4 className="font-medium text-foreground flex items-center gap-2">
      <MessageSquare className="w-4 h-4" /> Double Projet - Questions Motivationnelles
    </h4>
    <div className="space-y-4 bg-[hsl(220,20%,16%)] p-4 rounded-lg">
      {selectedCandidature.motivation_weid && (
        <div>
          <p className="text-xs text-muted-foreground mb-1">Pourquoi WeiD ?</p>
          <p className="text-foreground text-sm whitespace-pre-wrap">
            {selectedCandidature.motivation_weid}
          </p>
        </div>
      )}
      {selectedCandidature.equilibre_etudes_pratique && (
        <div>
          <p className="text-xs text-muted-foreground mb-1">Équilibre études/pratique</p>
          <p className="text-foreground text-sm whitespace-pre-wrap">
            {selectedCandidature.equilibre_etudes_pratique}
          </p>
        </div>
      )}
      {selectedCandidature.enseignement_debutant && (
        <div>
          <p className="text-xs text-muted-foreground mb-1">Enseignement débutant</p>
          <p className="text-foreground text-sm whitespace-pre-wrap">
            {selectedCandidature.enseignement_debutant}
          </p>
        </div>
      )}
      {selectedCandidature.objectifs_discipline && (
        <div>
          <p className="text-xs text-muted-foreground mb-1">Objectifs dans la discipline</p>
          <p className="text-foreground text-sm whitespace-pre-wrap">
            {selectedCandidature.objectifs_discipline}
          </p>
        </div>
      )}
      {selectedCandidature.objectifs_academiques && (
        <div>
          <p className="text-xs text-muted-foreground mb-1">Objectifs académiques</p>
          <p className="text-foreground text-sm whitespace-pre-wrap">
            {selectedCandidature.objectifs_academiques}
          </p>
        </div>
      )}
      {selectedCandidature.qualite_atout && (
        <div>
          <p className="text-xs text-muted-foreground mb-1">Qualité / Atout principal</p>
          <p className="text-foreground text-sm whitespace-pre-wrap">
            {selectedCandidature.qualite_atout}
          </p>
        </div>
      )}
    </div>
  </div>
)}
```

---

### Emplacement dans le code

La nouvelle section sera ajoutée après la section "Profil Sportif/Artistique" (ligne ~803) et avant la section "Parents" (ligne ~806).

Ordre des sections dans l'onglet "Infos" :
1. Statut actuel
2. Coordonnées
3. Formation
4. Profil Sportif/Artistique
5. **Double Projet - Questions Motivationnelles** (NOUVEAU)
6. Parents / Responsables légaux
7. Motivation (générale)

---

### Résultat attendu

Lorsqu'un administrateur consulte une candidature School Talents, il verra désormais une section dédiée affichant les 6 réponses aux questions motivationnelles, chacune avec son libellé explicite et le texte complet de la réponse.

---

### Fichier à modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/admin/AdminCandidatures.tsx` | Ajouter section "Double Projet" avec les 6 champs |
