## Diagnostic

Dans `src/components/admin/ContactProfileSheet.tsx`, le dropdown « Niveau / Classe » (lignes 329-346) met à jour uniquement l'état local `formData.classe` via `setFormData(...)`. Aucune écriture Supabase n'est déclenchée à la sélection.

Le bouton **Enregistrer** qui appelle `handleSave()` (et qui inclut bien `classe` dans le payload) est rendu plus bas, mais **uniquement à l'intérieur du bloc « Show all properties »** (`showAllProperties`, ligne 411). Si l'utilisateur ne déplie pas cette section, sa sélection n'est jamais persistée — d'où le retour à « Inconnu » via le `NiveauBadge` au prochain affichage.

Le payload `handleSave` et la mutation Supabase sont corrects (`classe: formData.classe` → `.update(...)` sur `contacts`). La vue `contacts_prepa` expose bien la colonne `classe`. Aucune correction backend nécessaire.

## Correctif

Fichier : `src/components/admin/ContactProfileSheet.tsx`

1. Transformer le `Select` du « Niveau / Classe » en **auto-save** : à chaque changement de valeur, déclencher immédiatement `updateMutation.mutate({ classe: v })` (en plus de mettre à jour `formData` pour l'UI optimiste).
2. Garder la valeur affichée alignée sur l'état réel : `value={formData.classe || ''}` reste OK, le placeholder « Sélectionner… » s'affiche quand `classe` est vide/null.
3. Ajouter un toast de confirmation discret (« Niveau mis à jour ») via `updateMutation.onSuccess` existant — pas de changement supplémentaire requis car la mutation invalide déjà `crm-contacts` et `admin-contacts`, ce qui rafraîchira aussi le `NiveauBadge` affiché à côté.

Aucun changement nécessaire sur :
- la mutation `updateMutation` (elle reçoit déjà `Partial<Contact>` et inclut `classe`)
- le composant `NiveauBadge` (qui lit `contact.classe` rafraîchi via l'invalidation)
- la base/le schéma
