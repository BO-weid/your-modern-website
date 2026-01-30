
## Plan de corrections pour le module Recrutement

### Contexte

Vous avez signalé deux points :
1. **Création de profil recrutement depuis l'admin** - Cette fonctionnalité existe déjà via le bouton "Ajouter" qui ouvre le dialogue `AddHRApplicationDialog`
2. **Bug dans le formulaire de recrutement public** - Plusieurs problèmes de validation identifiés

---

### Problèmes identifiés dans le formulaire public

| Problème | Impact |
|----------|--------|
| L'attribut `required` sur l'input CV caché ne fonctionne pas | Le formulaire peut être soumis sans CV |
| Les champs Select (Civilité, Poste) ne sont pas validés | Soumission possible avec des valeurs vides |
| Aucune validation JavaScript avant soumission | Erreurs silencieuses côté serveur |

---

### Modifications à effectuer

#### Fichier : `src/pages/Recrutement.tsx`

**1. Ajouter une validation complète avant soumission** (lignes 61-125)

Créer une fonction `validateForm()` qui vérifie tous les champs requis :

```typescript
const validateForm = (): string[] => {
  const errors: string[] = [];
  
  if (!formData.civilite) errors.push('Civilité');
  if (!formData.prenom.trim()) errors.push('Prénom');
  if (!formData.nom.trim()) errors.push('Nom');
  if (!formData.email.trim()) errors.push('Email');
  if (!formData.telephone.trim()) errors.push('Téléphone');
  if (!formData.positionType) errors.push('Poste souhaité');
  if (!formData.qualifications.trim()) errors.push('Qualifications');
  if (!formData.motivation.trim()) errors.push('Motivation');
  if (!cvFile) errors.push('CV');
  
  return errors;
};
```

**2. Modifier `handleSubmit` pour valider avant l'envoi**

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  const validationErrors = validateForm();
  if (validationErrors.length > 0) {
    toast({
      title: "Champs manquants",
      description: `Veuillez remplir : ${validationErrors.join(', ')}`,
      variant: "destructive",
    });
    return;
  }
  
  setIsSubmitting(true);
  // ... reste du code
};
```

**3. Retirer l'attribut `required` des inputs**

Puisque la validation se fait maintenant en JavaScript, retirer les attributs `required` des inputs pour éviter les conflits et améliorer l'expérience utilisateur avec des messages d'erreur personnalisés.

**4. Améliorer l'affichage du bouton de sélection CV**

S'assurer que le texte du bouton est entièrement visible :

```typescript
<Button type="button" variant="outline" size="sm" className="whitespace-nowrap" asChild>
  <label htmlFor="cv" className="cursor-pointer">
    Sélectionner votre CV
  </label>
</Button>
```

---

### Concernant la création depuis l'admin

La fonctionnalité existe déjà et fonctionne :
- Bouton "Ajouter" visible dans `/admin/recrutement` (ligne 162-165)
- Dialogue complet `AddHRApplicationDialog` avec tous les champs

Si vous souhaitez des améliorations au dialogue existant, précisez les modifications souhaitées.

---

### Résumé des fichiers à modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/Recrutement.tsx` | Ajouter validation JavaScript, retirer `required`, améliorer UX |

---

### Résultat attendu

- Le formulaire affiche un message d'erreur clair listant tous les champs manquants
- Impossible de soumettre sans avoir rempli tous les champs obligatoires
- Meilleure expérience utilisateur avec feedback visuel
