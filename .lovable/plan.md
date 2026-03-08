
Objectif: rendre l’ouverture de brochure fiable (sans dépendre d’une URL Supabase bloquée par extension) et éviter l’impression de “ça ne marche pas”.

Constat rapide (basé sur vos logs/screenshot)
- L’erreur affichée est `ERR_BLOCKED_BY_CLIENT` sur le domaine `wvzpjqdhsriwyhzizind.supabase.co` (bloqueur navigateur).
- Les 3 brochures demandées existent déjà en local dans `public/brochures/`.
- Le formulaire ouvre actuellement le PDF après un appel async (`window.open` après `await`), ce qui peut aussi être bloqué comme popup.

Plan d’implémentation
1) Fiabiliser l’ouverture PDF dans `BrochureRequestForm.tsx`
- Au clic sur “Recevoir la brochure”, ouvrir immédiatement un onglet vide (action utilisateur directe).
- Lancer ensuite `send-brochure`.
- En succès: rediriger cet onglet vers le PDF local (`/brochures/...`).
- En erreur: fermer l’onglet pré-ouvert (si possible) et afficher le toast d’erreur.

2) Ajouter un fallback manuel visible sur l’écran de succès
- Sur le bloc “Brochure envoyée !”, ajouter un bouton/lien explicite “Télécharger la brochure”.
- Ce clic utilisateur contourne les blocages popup.
- URL utilisée: locale (`/brochures/...`) en priorité.

3) Appliquer la même logique dans `ProgrammeOfficielCTA.tsx`
- Même stratégie “pré-ouverture synchronisée” + lien manuel en succès.
- Évite le même problème sur les CTAs programme officiel.

4) Garder `LandingPageThankYou.tsx` en local uniquement
- Conserver les liens `/brochures/...` (pas de retour par défaut aux URLs Supabase).
- Si vous le souhaitez, je peux ajouter un lien alternatif “Essayer le lien direct Supabase” masqué derrière un libellé secondaire, mais ce n’est pas recommandé car précisément bloqué chez vous.

5) Vérification de bout en bout
- Tester `school-talents`, `prepa-ecg`, `prepa-scientifique`.
- Vérifier:
  - envoi `send-brochure` = 200,
  - ouverture automatique fonctionne,
  - sinon le bouton manuel ouvre bien le PDF local,
  - aucun passage forcé par `supabase.co/storage` dans le parcours UI.

Détails techniques (résumé)
```text
Click submit
  -> window.open('', '_blank')  // synchro
  -> await supabase.functions.invoke('send-brochure')
     -> success: tab.location = '/brochures/xxx.pdf'
     -> fail: tab.close() + toast error
  -> Success UI: bouton "Télécharger la brochure" (href local)
```

Fichiers ciblés
- `src/components/BrochureRequestForm.tsx`
- `src/components/ProgrammeOfficielCTA.tsx`
- (validation légère) `src/pages/LandingPageThankYou.tsx`
