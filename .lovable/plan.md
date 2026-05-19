## Objectif

Éviter que les personnes qui cliquent sur “Je confirme ma présence” dans la relance JPO voient du code HTML brut, comme sur la capture jointe.

## Diagnostic

La fonction `confirm-jpo-attendance` renvoie bien une page HTML, mais l’URL directe Supabase (`https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/...`) est servie par le gateway Supabase avec `content-type: text/plain` malgré le header HTML défini dans la function. C’est ce qui force le navigateur à afficher le HTML comme du texte.

## Plan de correction

1. **Ne plus envoyer les utilisateurs vers l’URL Supabase directe**
   - Dans `send-jpo-reminder`, remplacer les liens de confirmation/refus par des liens vers le domaine public WeiD :
     - `https://weid.education/jpo-confirmation?token=...&action=confirm`
     - `https://weid.education/jpo-confirmation?token=...&action=decline`
   - Cela évite le rendu texte imposé par le gateway Supabase.

2. **Ajouter une vraie page frontend de confirmation JPO**
   - Créer une page React `JPOConfirmation` accessible depuis `/jpo-confirmation`.
   - Elle lit `token` et `action` dans l’URL.
   - Elle appelle l’edge function `confirm-jpo-attendance` en arrière-plan via le client Supabase.
   - Elle affiche un état propre et rassurant : chargement, succès confirmation, succès refus, lien invalide/expiré, erreur.

3. **Adapter `confirm-jpo-attendance` pour fonctionner comme API**
   - Garder la logique métier existante : validation du token, expiration, mise à jour de l’interaction.
   - Retourner du JSON quand l’appel vient du frontend (`Accept: application/json` ou appel `invoke`) : `{ success, status, firstName, action }`.
   - Garder une réponse HTML de secours uniquement pour compatibilité si un ancien lien Supabase est encore ouvert.

4. **Corriger le texte dur visible dans la page de confirmation**
   - Supprimer le risque de caractères mal encodés visibles (`Présence confirmée`, `Journée Portes Ouvertes`, `Poincaré`, `Découvrir WeiD`).
   - Afficher ces textes depuis React en UTF-8 normal sur `weid.education`, plutôt que dans une page HTML servie par Supabase.

5. **Vérifier le flux de bout en bout**
   - Tester que le lien généré dans la relance JPO pointe bien vers `weid.education/jpo-confirmation`.
   - Tester que la page ne montre plus jamais de HTML brut et affiche un message rassurant après validation.
   - Contrôler que les anciens liens Supabase restent au minimum fonctionnels en secours.