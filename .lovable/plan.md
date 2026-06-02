## Objectif

Dans l'onglet **Priorité Parcoursup** uniquement (les onglets "Tous" et "Brochures" restent inchangés), remplacer la cellule "Statut appel" (select déroulant) par 5 mini-boutons d'état cliquables type pastille, et ajouter un bouton "Envoyer mail de relance candidature" inspiré de la page Événements.

## Changements UI — `PriorityLeadsTable.tsx`

Ajouter un prop `variant?: 'default' | 'parcoursup'` (passé à `true` uniquement depuis l'onglet Priorité Parcoursup).

Quand `variant === 'parcoursup'` :

1. **Retirer la colonne "Statut appel"** (le `<Select>` actuel).
2. **Ajouter une nouvelle colonne "Statut"** affichant 5 mini-boutons côte à côte, dans le même ordre/codes couleurs que le bandeau de résumé :
  - À rappeler (`pending`, ambre)
  - Sans réponse (`no_answer`, orange)
  - Relancé (`follow_up`, bleu)
  - Qualifié (`qualified`, vert)
  - Parti ailleurs (`lost`, rouge)
   Chaque bouton est un petit pill compact. Le bouton actif est plein (fond opaque), les autres sont en outline atténué. Un clic met à jour `call_status` directement via `updateFollowUpMutation` (même mutation qu'aujourd'hui). On garde le badge "Événement" / "Candidat" en lecture seule à gauche des pastilles si applicable (override visuel non persistant).
3. **Ajouter une colonne "Mail relance"** : un bouton icône `<Send>` qui ouvre un `AlertDialog` de confirmation puis appelle une edge function `send-candidature-reminder` avec `{ contactId }`. Affichage doré (`text-amber-400`) si une relance a déjà été envoyée (champ `candidature_reminder_sent_at` sur `contacts` — voir Backend). Désactivé si pas d'email.
4. **Garder** : colonne "Dernier appel" (déjà présente, formatDistanceToNow), colonne Qualification, colonne Actions (⭐ / Notes / Date de relance / EyeOff).

Le résumé chips en haut (`showSummary`) reste affiché et garde le même calcul.

## Changements backend

### Nouvelle colonne sur `contacts`

Migration : ajouter `candidature_reminder_sent_at TIMESTAMPTZ NULL` à `public.contacts` (pour afficher l'état "déjà relancé" sur le bouton).

### Nouvelle edge function `send-candidature-reminder`

Calquée sur `send-jpo-reminder` :

- Input : `{ contactId: string }`.
- Lit le contact + sa candidature partielle la plus récente (status `en_cours` ou `submitted_at IS NULL`).
- Récupère le lien de reprise via la logique existante `get-candidature-progress` (token / URL Candidature).
- Envoie un email Resend depuis `contact@weid.education` avec un template invitant à finir la candidature et un CTA vers le formulaire.

 Pour le template, il faut en faire deux -->   
. un s'il est venu en JPO mais n'est pas candidat, sur le mode : vous nous avez rencontrés, souhaitez-vous nous rejoindre ?   
. un autre s'il est candidat mais partiellement, sur le mode : votre candidature vous attend... qui mette aussi le lien   
il faut qu'on puisse choisir celui qui part lors de l'envoi

- Met à jour `contacts.candidature_reminder_sent_at = now()`.
- Verbose error JSON sur échec.

### Câblage dans `AdminCRM.tsx`

Passer `variant="parcoursup"` au `PriorityLeadsTable` du `TabsContent value="priorite"` uniquement.

## Hors scope

- Pas de changement aux onglets "Tous" / "Brochures" / "Candidatures".
- Pas de modification de la logique d'auto-priorité (`contactPriority.ts`).
- Le contenu HTML du mail de relance peut être itéré ensuite ; on part d'un template sobre minimal réutilisant le wrapper email standard.