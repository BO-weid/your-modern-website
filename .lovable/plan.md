
# Plan : Reprise de candidature avec persistance par cookies

## ✅ IMPLÉMENTÉ

### Partie 1 : Persistance de l'identifiant de candidature
- Email, candidatureId et contactId sauvegardés en localStorage après chaque sauvegarde partielle

### Partie 2 : Edge function de récupération
- `supabase/functions/get-candidature-progress/index.ts` créée
- Récupère candidature partielle par email, candidatureId ou contactId
- Retourne contact, candidature, documents uploadés et parent

### Partie 3 : Modification du formulaire de candidature
- État `isRecovering` et `hasRecoveredCandidature` ajoutés
- useEffect au montage pour récupérer la candidature
- Banner "Reprise de votre candidature" avec option "Recommencer"
- Affichage des fichiers déjà uploadés dans l'étape 3
- Validation mise à jour pour accepter fichiers déjà uploadés
- localStorage effacé après soumission réussie

### Partie 4 : Amélioration du panneau admin
- `PartialCandidaturesTable.tsx` mis à jour
- Affiche "X/5 bulletins, Y/2 copies" pour chaque candidature partielle
