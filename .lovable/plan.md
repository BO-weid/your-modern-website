

## Diagnostic : Pourquoi les ouvertures d'emails ne s'affichent pas

### Probleme identifie

Apres analyse, le probleme est **double** :

1. **Le webhook Resend n'est pas configure correctement** : sur 156 emails envoyes, un seul a des ouvertures enregistrees, et la fonction `resend-webhook` ne montre **aucun log recent**. Cela signifie que Resend n'envoie pas les evenements d'ouverture/clic a votre Edge Function.

2. **Le composant detaille `ContactEmailHistory` n'est utilise nulle part** : ce composant (qui affiche le nombre d'ouvertures, les dates, les clics) existe dans le code mais n'est importe dans aucune page. Seule la timeline d'activite affiche un badge simplifie "Nx ouvert".

### Plan d'implementation

#### Etape 1 : Configurer le webhook Resend (action manuelle)

Vous devez configurer un webhook dans votre dashboard Resend pour que les evenements d'ouverture arrivent :

1. Aller sur https://resend.com/webhooks
2. Creer un nouveau webhook avec l'URL :
   `https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/resend-webhook`
3. Selectionner les evenements : `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained`
4. Sauvegarder

#### Etape 2 : Integrer le composant `ContactEmailHistory` dans la fiche contact

Ajouter un 5eme onglet "Emails" dans le `ContactProfileSheet` qui affiche le composant `ContactEmailHistory`, avec :
- L'historique des emails envoyes avec leur statut (envoye, delivre, ouvert, clique, rebondi)
- Le nombre d'ouvertures et les dates (1ere ouverture, derniere ouverture)
- Le nombre de clics et les dates
- Les emails recus dans l'inbox
- Le bouton de relance

#### Etape 3 : Enrichir l'affichage des ouvertures dans la timeline

Ameliorer l'affichage dans `ContactActivityTimeline.tsx` pour montrer les details d'ouverture directement dans la timeline :
- Ajouter la date de premiere ouverture et de derniere ouverture dans le tooltip
- Afficher un sous-badge avec le nombre de clics en plus des ouvertures

### Details techniques

**Fichiers modifies :**
- `src/components/admin/ContactProfileSheet.tsx` : ajout d'un onglet "Emails" avec import de `ContactEmailHistory`, passage de la grille de 4 a 5 colonnes
- `src/components/admin/ContactActivityTimeline.tsx` : ajout des dates `opened_at` et `last_opened_at` dans les metadata et affichage enrichi dans les cartes d'email

**Aucune modification de base de donnees necessaire** -- toutes les colonnes (`open_count`, `opened_at`, `last_opened_at`, `click_count`, `clicked_at`) existent deja dans la table `email_events`. La table `email_open_history` enregistre deja l'historique detaille de chaque ouverture.

**Aucune modification de l'Edge Function** -- le code du webhook `resend-webhook` gere deja correctement les evenements `email.opened` et `email.clicked`. Il suffit de configurer le webhook cote Resend.

