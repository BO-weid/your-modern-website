

## Plan: Modifications du formulaire brochure School Talents

### Modifications dans `src/components/BrochureRequestForm.tsx`

**1. Commentaires uniquement en page 2 pour School Talents**
- Masquer le champ "Commentaires" à l'étape 1 quand `isSchoolTalents` est vrai (le garder pour les autres programmes)
- Ajouter le champ commentaires à la fin de l'étape 2, avec le label "Avez-vous quelque chose à ajouter sur votre profil ? (optionnel)"

**2. Réordonner les questions de la page 2**
- Déplacer "Classe actuelle" en première position de l'étape 2, renommé "Niveau d'étude actuel"
- Rendre ce champ visible pour tous les profils (avant la sélection du profil)
- Ordre final page 2 : Niveau d'étude actuel → Profil → (si élève/parent) Sportif/Artiste → Discipline → Commentaires

**3. Émoticônes** : conservées telles quelles

### Fichier modifié
- `src/components/BrochureRequestForm.tsx`

