
## Plan : Copies spécifiques pour ECG et MPSI

### Résumé des modifications

| Programme | Documents requis (obligatoires) |
|-----------|--------------------------------|
| ECG | 1 copie de Philosophie + 1 copie de SES ou d'HGG (selon option Terminale) |
| MPSI | 1 copie de Philosophie + 1 copie de Mathématiques |
| School Talents | Aucune copie requise |

**Autres modifications :**
- Suppression du CV et de la lettre de motivation
- Ajout de "Document complémentaire" (optionnel pour tous)

---

### Fichiers à modifier

#### 1. `src/pages/Candidature.tsx`

**a) Modifier le state des fichiers**

Remplacer `cv` et `lettreMotivation` par :
- `copie1: File | null` (Philosophie pour ECG/MPSI)
- `copie2: File | null` (SES/HGG pour ECG, Maths pour MPSI)
- `documentComplementaire: File | null` (optionnel)

**b) Interface pour ECG (Step 3)**

```
┌─────────────────────────────────────────────────────────────┐
│ COPIES REQUISES                                             │
│                                                             │
│ Copie de Philosophie *                                      │
│ [Sélectionner un fichier]                                   │
│                                                             │
│ Copie de SES ou d'HGG (selon votre option de Terminale) *   │
│ [Sélectionner un fichier]                                   │
│                                                             │
│ ℹ️ Si vous n'avez pas de copie de SES ou d'HGG,             │
│    ajoutez une deuxième copie de philosophie.               │
└─────────────────────────────────────────────────────────────┘
```

**c) Interface pour MPSI (Step 3)**

```
┌─────────────────────────────────────────────────────────────┐
│ COPIES REQUISES                                             │
│                                                             │
│ Copie de Philosophie *                                      │
│ [Sélectionner un fichier]                                   │
│                                                             │
│ Copie de Mathématiques *                                    │
│ [Sélectionner un fichier]                                   │
└─────────────────────────────────────────────────────────────┘
```

**d) Logique de validation**

```typescript
const getRequiredCopies = () => {
  if (formData.program === 'prepa-ecg') {
    return [
      { key: 'copie1', label: 'Copie de Philosophie' },
      { key: 'copie2', label: "Copie de SES ou d'HGG" },
    ];
  }
  
  if (formData.program === 'prepa-mpsi') {
    return [
      { key: 'copie1', label: 'Copie de Philosophie' },
      { key: 'copie2', label: 'Copie de Mathématiques' },
    ];
  }
  
  return []; // School Talents : pas de copies
};
```

**e) Section Documents complète (Step 3)**

```
┌─────────────────────────────────────────────────────────────┐
│ BULLETINS SCOLAIRES (5 derniers) *                          │
│   [Bulletin 1-5]                                            │
├─────────────────────────────────────────────────────────────┤
│ COPIES (ECG ou MPSI uniquement)                             │
│                                                             │
│ [Affichage conditionnel selon programme]                    │
│                                                             │
│ + texte d'aide pour ECG                                     │
├─────────────────────────────────────────────────────────────┤
│ DOCUMENT COMPLÉMENTAIRE (optionnel)                         │
│   [Sélectionner un document]                                │
└─────────────────────────────────────────────────────────────┘
```

---

#### 2. `supabase/functions/submit-candidature/index.ts`

**Modifier l'interface et le mapping**

```typescript
// Interface
files?: {
  bulletinsUrls?: string[];
  copiesUrls?: string[];  // Nouveau
  documentComplementaireUrl?: string; // Optionnel
};

// Mapping base de données
copies_bac_urls: data.files?.copiesUrls || null,
cv_url: data.files?.documentComplementaireUrl || null,
lettre_motivation_url: null,
```

---

### Résumé des champs fichiers

| Avant | Après |
|-------|-------|
| `cv` (optionnel) | Supprimé |
| `lettreMotivation` (optionnel) | Supprimé |
| - | `copie1` (Philo - obligatoire ECG/MPSI) |
| - | `copie2` (SES/HGG ou Maths - obligatoire ECG/MPSI) |
| - | `documentComplementaire` (optionnel, tous) |

---

### Base de données

Réutilisation des champs existants :
- `copies_bac_urls` → URLs des copies (Philo + SES/HGG/Maths)
- `cv_url` → Document complémentaire
- `lettre_motivation_url` → null (plus utilisé)

**Aucune migration nécessaire.**
