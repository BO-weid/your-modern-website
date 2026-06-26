# Documents allégés pour les cubes ECG

## Contexte
Aujourd'hui, le formulaire `/candidature` (src/pages/Candidature.tsx) demande aux candidats ECG :
- 5 bulletins (labels adaptés selon le niveau)
- 2 copies (Philo + SES/HGG)
- 1 document complémentaire optionnel

Pour les **cubes ECG** (program = `prepa-ecg` ET niveau = `cube`), on ne veut plus que :
- 2 derniers bulletins de classe préparatoire
- 1 relevé de notes BCE

Tout le reste (coordonnées, parents, options, motivation…) reste inchangé.

## Détection du cas
Ajout d'un helper `isEcgCube = formData.program === 'prepa-ecg' && formData.niveau === 'cube'`.

## Changements UI (Étape 3 — Documents)

1. **Bulletins** : si `isEcgCube`, n'afficher et n'exiger que **2 champs** (bulletin1, bulletin2) avec les labels :
   - « Bulletin 1 (Prépa — dernier bulletin disponible) * »
   - « Bulletin 2 (Prépa — bulletin précédent) * »
   Les autres `bulletin3..5` ne sont pas affichés ni validés.

2. **Copies (Philo + SES/HGG)** : masquées pour les cubes ECG. `getRequiredCopies()` retourne `[]` dans ce cas (en plaçant la condition avant le bloc `prepa-ecg` existant).

3. **Nouveau champ « Relevé de notes BCE »** (obligatoire, uniquement pour cubes ECG) :
   - Remplace visuellement le bloc « Document complémentaire » pour ce cas.
   - Réutilise le slot existant `files.documentComplementaire` et `documentComplementaireUrl` (déjà câblé end-to-end vers `submit-candidature` → `candidatures.cv_url`), pour éviter une migration de schéma.
   - Label : « Relevé de notes BCE * ».
   - Indicateur d'upload existant.

4. **Document complémentaire optionnel** : masqué pour les cubes ECG (puisque le slot est réutilisé par le relevé BCE).

5. **Encadré d'information** (lignes ~1351-1367) : ajouter une variante pour cubes ECG indiquant « 2 derniers bulletins de prépa + relevé de notes BCE ».

## Validation
Dans les fonctions `validateStep3` (lignes ~471 et ~511) :
- Si `isEcgCube` : exiger seulement bulletin1, bulletin2 et `documentComplementaire` (BCE). Ne pas exiger bulletin3-5 ni les copies.
- Sinon : comportement actuel inchangé.

## Upload / soumission
La logique d'upload (lignes 566-611) fonctionne déjà sur les fichiers présents — bulletin3-5 et copies seront simplement absents/null pour les cubes ECG, donc pas de modification structurelle nécessaire. `documentComplementaire` est déjà uploadé et envoyé via `documentComplementaireUrl`.

## Hors scope
- Pas de modif des fonctions edge (`submit-candidature`) ni du schéma DB.
- Pas de modif de la page admin de relecture (les bulletins manquants seront simplement absents).
- Pas de modif des autres niveaux ECG (carré, bizut) ni des autres programmes.
