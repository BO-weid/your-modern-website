
# Plan d'ajout de la date d'entretien

## Objectif

Ajouter un champ "date d'entretien" (`interview_date`) aux candidatures, visible :
1. Sur chaque carte du Kanban, sous le badge programme, avec le texte "Entretien fixé le [date]"
2. Dans le panneau de détail de la candidature, avec un sélecteur de date similaire au test de maths

---

## Étapes d'implémentation

### Étape 1 : Ajouter la colonne en base de données

Créer une nouvelle colonne `interview_date` dans la table `candidatures` :

```sql
ALTER TABLE candidatures 
ADD COLUMN interview_date TIMESTAMP WITH TIME ZONE;
```

---

### Étape 2 : Régénérer les types TypeScript

Mettre à jour `src/integrations/supabase/types.ts` pour inclure le nouveau champ :

```typescript
// Dans Row, Insert et Update de candidatures
interview_date: string | null
```

---

### Étape 3 : Ajouter l'affichage sur les cartes Kanban

Modifier le composant de carte dans `AdminCandidatures.tsx` pour afficher la date d'entretien si elle existe :

```text
┌─────────────────────────────────┐
│ :: Quentin Tran                 │
│    quentintran186@gmail.com     │
│                                 │
│    [Prépa ECG] [Artiste]        │
│    📅 Entretien fixé le 12 fév. │ ← NOUVEAU
│                                 │
│    📅 03 févr.              ▼   │
└─────────────────────────────────┘
```

Conditions d'affichage :
- Afficher uniquement si `interview_date` n'est pas null
- Texte : "Entretien fixé le" + date formatée (ex: "12 février")
- Icône : MessageSquare (icône d'entretien déjà utilisée ailleurs)
- Style : texte violet pour correspondre au statut "Entretien fixé"

---

### Étape 4 : Ajouter le sélecteur dans le panneau de détail

Ajouter une section "Entretien" dans le panneau latéral de détail, juste après ou avant la section "Test de Mathématiques" :

| Champ | Type | Description |
|-------|------|-------------|
| Date de l'entretien | Date Picker | Sélecteur de date avec calendrier |
| Bouton supprimer | Action | Permet de supprimer la date |

Le style sera identique au sélecteur de date du test de maths pour garder une cohérence visuelle.

---

### Étape 5 : Créer la mutation de mise à jour

Ajouter une nouvelle mutation `updateInterviewDateMutation` similaire à `updateMathTestMutation` :

```typescript
const updateInterviewDateMutation = useMutation({
  mutationFn: async ({ 
    candidatureId, 
    interviewDate 
  }: { 
    candidatureId: string; 
    interviewDate: string | null;
  }) => {
    const { error } = await supabase
      .from('candidatures')
      .update({ interview_date: interviewDate })
      .eq('id', candidatureId);
    if (error) throw error;
  },
  // ... callbacks similaires
});
```

---

## Résumé des fichiers à modifier

| Action | Fichier |
|--------|---------|
| Migration SQL | Base de données (via Cloud SQL) |
| Modifier | `src/integrations/supabase/types.ts` |
| Modifier | `src/pages/admin/AdminCandidatures.tsx` |

---

## Détails techniques

### Affichage sur la carte (lignes ~938-956 de AdminCandidatures.tsx)

Après les badges existants, ajouter :

```tsx
{candidature.interview_date && (
  <div className="flex items-center gap-1.5 mt-2 text-violet-400 text-xs">
    <MessageSquare className="w-3 h-3" />
    Entretien fixé le {format(new Date(candidature.interview_date), 'dd MMMM', { locale: fr })}
  </div>
)}
```

### Panneau de détail (après ligne ~1377)

Ajouter une nouvelle section "Entretien" avec un sélecteur de date :

```tsx
{/* Entretien */}
<div className="space-y-3">
  <h4 className="font-medium text-foreground flex items-center gap-2">
    <MessageSquare className="w-4 h-4" /> Entretien
  </h4>
  <div className="bg-[hsl(220,20%,16%)] p-4 rounded-lg">
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">Date de l'entretien</Label>
      <Popover>
        {/* ... sélecteur de date similaire au test de maths */}
      </Popover>
    </div>
  </div>
</div>
```

---

## Rendu final attendu

Sur les cartes Kanban, sous le badge "Prépa ECG", on verra :

**📝 Entretien fixé le 12 février**

en texte violet/indigo, uniquement pour les candidatures ayant une date d'entretien définie.
