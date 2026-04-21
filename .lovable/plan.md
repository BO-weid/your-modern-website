

## Photo d'identité obligatoire + affichage dans la vignette admin

### Objectif
1. Bloquer la soumission du formulaire d'inscription finale tant que la photo n'est pas chargée (déjà partiellement en place — à durcir).
2. Afficher correctement la photo dans l'avatar à côté du nom dans `/admin/inscriptions-finales` (actuellement cassé).

### Diagnostic du bug d'affichage
Dans `InscriptionFinale.tsx` (ligne 140), on stocke `photo_identite_url = fileName` (ex. `1700000000-Dupont-Jean.jpg`).
Dans `AdminInscriptionsFinales.tsx` (ligne 104), le regex `/inscriptions-photos\/(.+)$/` cherche le préfixe du bucket dans l'URL — qui n'existe pas → aucune signed URL générée → l'`AvatarImage` ne s'affiche jamais, on voit toujours juste les initiales.

### Changements

**1. `src/pages/InscriptionFinale.tsx` — Validation renforcée**
- Intégrer la validation photo dans le schéma Zod (via un état + `superRefine` ou en gardant la validation custom mais en l'exécutant **avant** `handleSubmit` pour qu'elle bloque visuellement).
- Renforcer le bloc visuel : bordure rouge + message d'erreur sticky tant qu'aucune photo n'est sélectionnée après une tentative de submit.
- Ajouter un astérisque rouge plus visible et un encart « Photo obligatoire » au-dessus du bouton Submit si manquante.
- Désactiver le bouton « Soumettre » tant que `photoFile` est `null` (option : avec tooltip explicatif au survol).
- Conserver le scroll automatique vers la section photo en cas de tentative de submit sans photo.

**2. `src/pages/admin/AdminInscriptionsFinales.tsx` — Fix affichage avatar**
- Corriger la logique de signed URL : ne plus chercher de préfixe `inscriptions-photos/`, utiliser directement `photo_identite_url` comme path dans le bucket :
  ```ts
  const { data: signedData } = await supabase.storage
    .from('inscriptions-photos')
    .createSignedUrl(inscription.photo_identite_url, 3600);
  ```
- Garder le fallback `AvatarFallback` (initiales) si la signed URL échoue.
- Vérifier le rendu dans la modale détail (si la photo y apparaît aussi).

### Fichiers modifiés
- `src/pages/InscriptionFinale.tsx`
- `src/pages/admin/AdminInscriptionsFinales.tsx`

### Validation
- Tester un nouveau remplissage de formulaire sans photo → submit bloqué + message visible.
- Avec photo → soumission OK, vignette s'affiche correctement dans la liste admin.

