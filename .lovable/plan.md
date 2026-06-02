## Problème

Le test du mail de relance échoue avec « Failed to send a request to the Edge Function ». Les logs de la fonction `send-candidature-reminder` sont vides → la fonction n'a jamais été appelée avec succès, donc soit :
1. elle n'a pas été déployée,
2. elle plante au boot (import cassé, secret manquant).

Le code de la fonction et l'import `_shared/email-templates.ts` existent bien.

## Plan

1. **Forcer un redéploiement** de `send-candidature-reminder` via l'outil de déploiement Supabase.
2. **Test direct via curl** vers la fonction déployée pour récupérer l'erreur exacte (boot, 401, 500…).
3. **Lecture des logs** de la fonction après l'appel pour voir la stack précise.
4. **Correctif selon le diagnostic** :
   - Si erreur d'import → corriger le chemin / la version.
   - Si erreur Resend (domaine non vérifié) → ajuster le `from` (ex. `onboarding@resend.dev` en fallback) ou pointer vers la clé API du bon domaine.
   - Si erreur RLS sur `update contacts` (colonnes `candidature_reminder_*`) → vérifier que la migration a bien été appliquée en prod.
5. **Re-tester** depuis l'UI CRM > Priorité Parcoursup pour confirmer.

Aucun changement fonctionnel UI prévu : on ne touche qu'à la fonction edge et, si besoin, à une petite migration corrective.
