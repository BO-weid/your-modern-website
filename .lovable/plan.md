

## Correction du bug de filtrage des candidatures WeiD School Talents

### Problème identifié

Les candidatures WeiD School Talents ne s'affichent pas car le filtre ne fonctionne pas correctement.

**Valeurs en base de données pour le champ `program`** :
| Valeur | Nombre |
|--------|--------|
| `prepa-ecg` | 14 |
| `WeiD Prépa ECG` | 12 |
| `prepa-mpsi` | 6 |
| `school-talents` | 6 |
| `WeiD Prépa MPSI/MP2I` | 3 |

**Problème** : Le filtre utilise la valeur `"Talents"` qui ne correspond pas a `"school-talents"` car :
- `"school-talents"` ne contient pas `"Talents"` (sensible a la casse)
- La comparaison echoue

---

### Solution

Modifier la logique de filtrage pour utiliser une comparaison insensible a la casse et matcher correctement toutes les variantes.

#### Fichier : `src/pages/admin/AdminCandidatures.tsx`

**Modification 1 : Mettre a jour la valeur du filtre Select (ligne 452)**

Changer la valeur du filtre pour matcher les variantes existantes :

```typescript
// Avant
<SelectItem value="Talents">School Talents</SelectItem>

// Apres
<SelectItem value="school-talents">School Talents</SelectItem>
```

**Modification 2 : Ameliorer la logique de filtrage (ligne 337)**

Rendre la comparaison insensible a la casse pour matcher toutes les variantes :

```typescript
// Avant
const matchesProgram = filterProgram === 'all' || 
  c.program === filterProgram || 
  c.program?.includes(filterProgram);

// Apres
const matchesProgram = filterProgram === 'all' || 
  c.program?.toLowerCase() === filterProgram.toLowerCase() || 
  c.program?.toLowerCase().includes(filterProgram.toLowerCase());
```

---

### Tableau recapitulatif des correspondances apres correction

| Filtre selectionne | Valeurs matchees en base |
|--------------------|--------------------------|
| `ecg` | `prepa-ecg`, `WeiD Prépa ECG` |
| `mpsi` | `prepa-mpsi`, `WeiD Prépa MPSI/MP2I` |
| `school-talents` | `school-talents` |

---

### Fichier a modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/admin/AdminCandidatures.tsx` | Corriger la valeur du filtre et la logique de comparaison |

