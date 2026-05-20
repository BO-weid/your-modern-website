Le problème restant vient de la vue liste, pas de la fiche : dans `BrochureLeadsTable`, la colonne “Niveau d'études” affiche `interactions.student_level`, alors que la fiche modifie `contacts.classe`. Donc la fiche est à jour, mais la ligne revient à “—” ou à une ancienne valeur parce qu’elle ne lit pas le bon champ.

Plan d’implémentation :

1. **Synchroniser la source de vérité**
   - Dans la requête `brochure-leads`, inclure `contacts.classe` et `contacts.notes` dans le `select` imbriqué.
   - Garder `contacts.classe` comme source principale du niveau partout où on veut suivre réellement la classe du contact.

2. **Afficher le vrai badge dans la liste brochures**
   - Remplacer l’affichage actuel de `lead.student_level` par `NiveauBadge` alimenté par `contact.classe`.
   - Résultat attendu : après fermeture de la fiche, la ligne affiche directement `Terminale`, `Première`, `Seconde-`, etc., au lieu de “—” ou d’une valeur déconnectée.

3. **Adapter le filtre “Niveau d’études”**
   - Faire filtrer la table sur `contacts.classe` normalisé avec `normalizeNiveau`, plutôt que sur `lead.student_level`.
   - Conserver le libellé du filtre, mais le rendre cohérent avec la fiche contact.

4. **Solidifier le rafraîchissement visuel**
   - Garder l’invalidation globale déjà ajoutée.
   - Ajouter si nécessaire une mise à jour optimiste du cache `brochure-leads` lors d’un changement de niveau, pour éviter tout retour temporaire à l’ancienne valeur pendant le refetch.

Fichiers concernés :
- `src/components/admin/BrochureLeadsTable.tsx`
- éventuellement `src/components/admin/NiveauBadge.tsx` si on ajoute l’optimistic update centralisé

Aucun changement de base de données n’est nécessaire.