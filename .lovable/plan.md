Je vais corriger le problème à la source : aujourd’hui, la couleur du bouton “Statut appel” est parfois calculée avec le statut dérivé, alors que le texte affiché vient du statut réel enregistré. C’est ce qui crée les incohérences visibles dans ta capture.

Plan de correction :

1. Découpler le statut utilisé pour les stats/filtres du statut affiché dans la colonne “Statut appel”
   - Garder `getDerivedStatus()` pour les cartes et les filtres.
   - Ajouter une logique dédiée au rendu visible du bouton de statut.
   - Le bouton devra utiliser la couleur du statut réellement affiché, sauf pour les vrais overrides visibles comme “À suivre”.

2. Corriger “Pas de réponse”
   - Si le bouton affiche “Pas de réponse”, il sera toujours orange foncé (`no_answer`).
   - Cas visés dans ta capture :
     - `Pas de réponse` + `Message vocal` → bouton final orange foncé.
     - `Pas de réponse` + rien → peut rester classé “À rappeler” côté logique si besoin, mais si le bouton affiche “Pas de réponse”, il sera orange foncé, pas ambre.
   - “Message vocal” garde sa couleur amber dans la colonne “2e appel”.

3. Corriger “À relancer”
   - Si le bouton affiche “À relancer”, il sera fuchsia.
   - Même si la ligne a une qualification “Tiède/Chaud/Froid”, la couleur visible du bouton ne devra plus passer au vert “Qualifié”.

4. Nettoyer les doubles icônes dans le bouton de statut
   - La capture montre des icônes doublées/mélangées car le bouton injecte une icône manuelle puis Radix affiche aussi le contenu sélectionné.
   - Je remplacerai ça par un rendu contrôlé : une seule icône + un seul libellé, avec la bonne couleur.

Fichier concerné :
- `src/components/admin/BrochureLeadsTable.tsx`

Pas de migration ni changement de données : uniquement le rendu/couleur de l’interface CRM.