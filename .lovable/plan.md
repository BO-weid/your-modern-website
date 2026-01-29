

## Modifications de la page Portes Ouvertes

### Objectif

Apporter trois types de modifications :
1. **Corriger la description de WeiD School Talents** dans le filtre de programmes
2. **Rendre la colonne droite dynamique** selon le programme sélectionné
3. **Corriger le label du dropdown** de "School Talents" à "WeiD School Talents"

---

### 1. Correction de la description WeiD School Talents

**Fichier** : `src/pages/PortesOuvertes.tsx` (ligne 37)

| Avant | Après |
|-------|-------|
| `'École des artistes de haut niveau'` | `'Bachelor en management pour artistes et sportifs de haut niveau'` |

---

### 2. Correction du label dans le dropdown

**Fichier** : `src/pages/PortesOuvertes.tsx` (ligne 43)

| Avant | Après |
|-------|-------|
| `label: 'School Talents'` | `label: 'WeiD School Talents'` |

---

### 3. Colonne droite dynamique selon le programme

Actuellement la colonne droite affiche toujours les webinaires (School Talents). Elle doit s'adapter :

| Programme sélectionné | Contenu de la colonne droite |
|-----------------------|------------------------------|
| WeiD School Talents | Réunions d'information en ligne (style violet) |
| Prépa ECG ou MPSI | Réunions hybrides (style ambre) |
| Les deux | Afficher les deux types |

**Structure du rendu conditionnel** :

```typescript
{/* Colonne droite - Contenu dynamique */}
<div className="rounded-2xl p-6 md:p-8 border ...">
  
  {/* Webinaires pour School Talents */}
  {showWebinaires && (
    <div>
      <Video className="text-purple-600" />
      <span>EN LIGNE</span>
      <h3>Réunions d'information en ligne</h3>
      <span>Exclusif WeiD School Talents</span>
      {/* Dates webinaires */}
    </div>
  )}
  
  {/* Réunions hybrides pour Prépa */}
  {showReunionInfo && (
    <div>
      <Users className="text-amber-600" />
      <span>FORMAT HYBRIDE</span>
      <h3>Réunions d'information</h3>
      <span>Prépa ECG & MPSI</span>
      {/* Dates réunions */}
    </div>
  )}
</div>
```

---

### 4. Suppression de la section séparée

La section "Réunions d'information hybrides" actuellement affichée en dessous (lignes 477-548) sera supprimée car son contenu est intégré dans la colonne droite dynamique.

---

### Fichier à modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/PortesOuvertes.tsx` | Description, label dropdown, colonne droite dynamique, suppression section séparée |

---

### Résultat attendu

- Le filtre WeiD School Talents affiche "Bachelor en management pour artistes et sportifs de haut niveau"
- Le dropdown affiche "WeiD School Talents" au lieu de "School Talents"
- Pour Prépa ECG/MPSI : la colonne droite affiche les réunions hybrides (ambre)
- Pour School Talents : la colonne droite affiche les webinaires (violet)

