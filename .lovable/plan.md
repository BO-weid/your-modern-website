

## Plan: Webinaires WeiD School Talents sur la page Actualités

### Contexte
La page Actualités (`src/pages/Actualites.tsx`) n'affiche actuellement que les événements de type `reunion_info` depuis la table `jpo_dates`, mais pas les `webinaire`. Il faut :
1. Afficher les webinaires WeiD School Talents dans la liste des événements à venir
2. Utiliser la photo fournie (`François_Libert-3.jpg`) comme image de ces encarts
3. Faire pointer le bouton "S'inscrire" vers `/portes-ouvertes` avec la date pré-sélectionnée et le programme `school-talents`

### Modifications

**1. Copier l'image dans le projet**
- Copier `user-uploads://François_Libert-3.jpg` vers `src/assets/webinaire-talents.jpg`

**2. Modifier `src/pages/Actualites.tsx`**

- Importer la nouvelle image
- Dans `upcomingAllEvents` (lignes 61-102) : ajouter les événements `webinaire` depuis `jpoDates`, de la même manière que les `reunion_info`, avec le titre "Réunion d'information en ligne" et le type `Réunion info`
- Dans le rendu des cartes d'événements (section 2, lignes 370-452) : 
  - Pour les événements de type `webinaire`, afficher l'image importée au lieu du fallback générique
  - Modifier le lien du bouton "S'inscrire" pour les webinaires : rediriger vers `/portes-ouvertes?program=school-talents&date=YYYY-MM-DD#formulaire-inscription` afin de pré-sélectionner le programme et la date
- Ajouter aussi la gestion dans les événements passés pour afficher la bonne image

**3. Modifier `src/pages/PortesOuvertes.tsx`**

- Lire les query params `program` et `date` depuis l'URL au chargement
- Si `program=school-talents` est présent : pré-cocher ce programme dans `selectedPrograms`
- Si `date=YYYY-MM-DD` est présent : pré-sélectionner cette date via `setSelectedDate` et `form.setValue('date_jpo', ...)`
- Pré-remplir aussi le champ `programme` du formulaire avec la valeur correspondante
- Déclencher un scroll automatique vers la section formulaire (`#formulaire-inscription`)

