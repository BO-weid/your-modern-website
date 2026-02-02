
## Intégration des 6 questions motivationnelles dans la section "Profil Sportif"

### Objectif

Déplacer les 6 questions du "Double Projet" directement dans la section "Profil Sportif/Artistique" au lieu de les afficher dans une section séparée.

---

### Modification à effectuer

#### Fichier : `src/pages/admin/AdminCandidatures.tsx`

**1. Supprimer la section séparée "Double Projet" (lignes 806-868)**

Cette section sera supprimée car son contenu sera intégré dans la section "Profil Sportif".

**2. Intégrer les 6 questions dans la section "Profil Sportif/Artistique" (lignes 767-804)**

Ajouter les 6 champs motivationnels après les champs existants (discipline, niveau, heures, objectifs professionnels) :

```typescript
{/* School Talents specific info */}
{selectedCandidature.profil_type && (
  <div className="space-y-3">
    <h4 className="font-medium text-foreground flex items-center gap-2">
      {selectedCandidature.profil_type === 'artistique' ? (
        <><Palette className="w-4 h-4" /> Profil Artistique</>
      ) : (
        <><Trophy className="w-4 h-4" /> Profil Sportif</>
      )}
    </h4>
    <div className="space-y-4 bg-[hsl(220,20%,16%)] p-4 rounded-lg">
      {/* Grille pour les infos de base */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Discipline, Niveau, Heures, Objectifs pro - existants */}
      </div>
      
      {/* Séparateur visuel */}
      <div className="border-t border-white/10 pt-4 mt-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
          Questions Double Projet
        </p>
        <div className="space-y-4">
          {/* Les 6 questions motivationnelles */}
          <div>
            <p className="text-xs text-muted-foreground mb-1">Pourquoi WeiD ?</p>
            <p className="text-foreground text-sm whitespace-pre-wrap">
              {selectedCandidature.motivation_weid || "Non renseigné"}
            </p>
          </div>
          {/* ... les 5 autres questions ... */}
        </div>
      </div>
    </div>
  </div>
)}
```

---

### Structure finale de la section "Profil Sportif"

| Élément | Contenu |
|---------|---------|
| **En-tête** | Icône + "Profil Sportif" ou "Profil Artistique" |
| **Infos de base** | Discipline, Niveau de pratique, Heures/semaine, Objectifs professionnels |
| **Séparateur** | Ligne horizontale + titre "Questions Double Projet" |
| **Question 1** | Pourquoi WeiD ? |
| **Question 2** | Équilibre études/pratique |
| **Question 3** | Enseignement débutant |
| **Question 4** | Objectifs dans la discipline |
| **Question 5** | Objectifs académiques |
| **Question 6** | Qualité / Atout principal |

---

### Points techniques

- Les questions seront toujours affichées (avec "Non renseigné" si vide) puisqu'elles sont obligatoires
- Un séparateur visuel distingue les infos de base des questions motivationnelles
- Le tout reste dans un seul bloc cohérent pour la section "Profil Sportif"

---

### Fichier à modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/admin/AdminCandidatures.tsx` | Intégrer les 6 questions dans la section Profil Sportif et supprimer la section séparée |
