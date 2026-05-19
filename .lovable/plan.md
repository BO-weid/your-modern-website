## Diagnostic

L'erreur "Edge Function returned a non-2xx status code" sur la relance JPO vient de la fonction `send-jpo-reminder`. Cause identifiée :

- La fonction utilise `userClient.auth.getClaims(token)` pour vérifier l'admin
- **`getClaims` n'existe pas** dans `supabase-js@2.39.3` (la version utilisée par cette edge function) — la méthode a été ajoutée dans une version plus récente
- L'appel retourne `claimsError` → la fonction renvoie `401 Unauthorized` silencieusement
- Aucune trace dans les logs car le `console.error` n'est dans le `catch`, pas dans la branche 401

De plus, `admin.rpc("is_admin")` est appelé avec le client service-role, donc `auth.uid()` y est `null` → la RPC retournerait `false` même pour un vrai admin.

## Correction

Remplacer dans `supabase/functions/send-jpo-reminder/index.ts` la vérification d'auth par :

1. `auth.getUser(token)` (méthode stable en v2.39.3) pour récupérer le `user_id`
2. Vérification du rôle admin via une `select` directe sur `public.user_roles` (filtrée par `user_id`) au lieu de `rpc("is_admin")` — car la RPC s'appuie sur `auth.uid()` qui est `null` côté service-role
3. Ajouter des `console.error` aux branches 401/403 pour faciliter le debug futur

Aucun changement de base de données, aucun changement de config, aucun changement frontend.

### Fichier modifié

- `supabase/functions/send-jpo-reminder/index.ts` (lignes 52-71 environ)

Je passe en build mode pour appliquer ?