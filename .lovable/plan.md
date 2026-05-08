Constat : la correction précédente a bien supprimé les appels cross-programmes, mais `call_date` reste insuffisant car il est rempli dès qu’un statut global non-`pending` est choisi. Résultat : une fiche peut afficher “il y a X jours” même si aucun 1er ou 2e appel n’est renseigné.

Plan de correction :

1. Dans `BrochureLeadsTable.tsx`, créer une règle explicite `hasActualCallAttempt` basée sur les vrais champs d’appel :
   - `first_call_status` renseigné, ou
   - `second_call_status` renseigné.

2. Modifier `lastCallDate` pour n’utiliser `followUp.call_date` que si `hasActualCallAttempt` est vrai.
   - Si aucun 1er/2e appel n’est renseigné, afficher `—`, même si `call_date` existe.
   - Cela correspond aux lignes de la capture où les appels sont vides mais où “il y a 3 jours” apparaît quand même.

3. Adapter la logique “À rappeler aujourd’hui” pour ne plus considérer `call_date` comme preuve d’appel si aucun vrai statut d’appel n’existe.
   - Une demande ancienne non appelée peut toujours remonter en “À rappeler”.
   - Mais elle ne sera plus traitée comme “déjà appelée” à cause d’un `call_date` pollué.

4. Empêcher de polluer de nouvelles fiches : dans la mutation de mise à jour, ne remplir `call_date` que lorsqu’on modifie `first_call_status` ou `second_call_status`, pas lorsqu’on change seulement le statut global (`À relancer`, `Qualifié`, `Perdu`, etc.).

5. Garder les données existantes intactes : pas de migration destructive. La correction se fait côté logique d’affichage/calcul pour éviter d’effacer d’éventuels historiques utiles.