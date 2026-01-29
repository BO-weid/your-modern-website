
Objectif: faire disparaître définitivement le message “Une erreur est survenue lors de l’envoi…” (School Talents + Prépa), en rendant le process robuste sur mobile (Safari iOS) et en rendant l’erreur diagnostiquable si quelque chose échoue encore.

## 1) Diagnostic (ce que je sais déjà)
- L’Edge Function `submit-candidature` fonctionne correctement côté serveur (tests directs OK en POST, retours 200).
- L’erreur arrive donc très probablement **avant** ou **au moment** de l’appel depuis le navigateur:
  1) soit pendant l’upload des bulletins (Storage),
  2) soit à cause d’un souci CORS / preflight sur l’Edge Function (fréquent sur Safari iOS),
  3) soit une erreur réseau “opaque” qui n’est pas affichée correctement dans le toast (car certaines erreurs Supabase ne sont pas des `Error` JS standards).

Contexte important: sur l’écran où l’utilisateur clique “Envoyer ma candidature” (étape 4), le code lance:
- uploads Storage (jusqu’à 5 bulletins + éventuels docs) puis
- `supabase.functions.invoke('submit-candidature', ...)`

Donc un échec d’upload suffit à provoquer exactement ce toast.

## 2) Correctif “fiabilité” côté frontend (prioritaire)
Fichier: `src/pages/Candidature.tsx`

### 2.1 Afficher enfin l’erreur réelle (au lieu du message générique)
- Ajouter un helper `getHumanError(err: unknown): string` qui:
  - récupère `err.message` si présent (même si ce n’est pas un `instanceof Error`)
  - sinon tente `JSON.stringify(err)`
  - sinon fallback sur une string générique
- Dans le `catch` de `handleSubmit`, afficher ce message.
Résultat: si l’erreur est “mime type not allowed”, “payload too large”, “failed to fetch”, etc., vous le verrez immédiatement.

### 2.2 Sécuriser l’upload: forcer le `contentType` (problème classique sur iOS)
Problème probable: sur Safari iOS, `file.type` peut être vide ou incohérent; Supabase Storage peut alors recevoir `application/octet-stream` et refuser car le bucket autorise seulement:
`application/pdf, image/jpeg, image/png, image/webp`.

Solution:
- Dans `uploadFile(file, folder)`:
  - déduire l’extension réelle (pdf/jpg/jpeg/png/webp)
  - calculer un `contentType` fiable même si `file.type` est vide
  - appeler:
    - `supabase.storage.from('candidatures-documents').upload(filePath, file, { contentType, upsert: false })`

### 2.3 Pré-validation locale “user friendly” avant upload
Avant de lancer les uploads:
- vérifier taille (ex: > 20MB => message clair “Fichier trop volumineux (max 20 Mo)”)
- vérifier extension autorisée (pdf/jpg/jpeg/png)
- (optionnel) si extension inconnue: bloquer et demander d’exporter en PDF

### 2.4 Rendre l’upload moins fragile (UX + moins d’échecs)
Actuellement tout se fait à la soumission finale (étape 4), ce qui cumule:
- temps long (5 fichiers)
- risque réseau accru
- frustration (on remplit l’étape 4 puis ça plante)

Amélioration:
- Déplacer l’upload au clic “Continuer” de l’étape 3 → étape 4
  - afficher un loader “Upload des documents (1/5)…”
  - stocker en state les chemins uploadés (`uploadedPaths = { bulletinsUrls, cvUrl, lettreUrl }`)
  - si upload OK → passer à l’étape 4
  - si upload KO → rester à l’étape 3 + afficher l’erreur claire
- À l’étape 4, `handleSubmit` ne fera plus que l’appel Edge Function avec les `uploadedPaths` (rapide, fiable).

## 3) Correctif CORS côté Edge Function (sécurisation)
Fichier: `supabase/functions/submit-candidature/index.ts`

Même si le backend “marche”, un CORS trop restrictif peut bloquer Safari iOS.
- Remplacer `corsHeaders` par la version recommandée:
  - inclure aussi `x-supabase-client-platform`, `x-supabase-client-platform-version`, `x-supabase-client-runtime`, `x-supabase-client-runtime-version`
- Ajouter `Access-Control-Allow-Methods: GET,POST,OPTIONS`
- S’assurer que **toutes** les réponses (succès + erreurs) renvoient les CORS headers (déjà le cas, mais on garde cohérent).

## 4) Tests “nécessaires” (automatisés + end-to-end)
### 4.1 Tests automatisés Edge Function (Deno)
Créer un fichier de test pour `submit-candidature` qui vérifie:
- POST partial: retourne 200 + `contactId` + `candidatureId`
- POST final: retourne 200 + status final en DB
- OPTIONS preflight: retourne 200 + présence des headers CORS attendus (le point clé pour Safari)

### 4.2 Tests manuels end-to-end (indispensables, car le bug est “client + réseau”)
Scénarios à valider:
1) Desktop Chrome: 5 PDFs (petits) + submit Prépa → OK
2) iPhone Safari: 5 PDFs (y compris ceux issus d’iCloud/Partage) + submit Prépa → OK
3) iPhone Safari: bulletins en images (jpg/png) → OK
4) Cas d’erreur volontaire:
   - fichier > 20MB → message clair “max 20 Mo”
   - extension non supportée → message clair

## 5) Option de secours (si les uploads restent instables sur mobile)
Si malgré tout Safari pose encore problème (cas extrêmes: gros fichiers, réseau mobile instable):
- Ajouter un mode “upload en parallèle limité” (concurrency 2) ou “reprise”:
  - si 3 bulletins ont uploadé et le 4e échoue, on conserve les 3 chemins et on ne ré-upload pas tout au retry.

## Fichiers concernés
- `src/pages/Candidature.tsx`
  - meilleure extraction d’erreur
  - upload avec `contentType` fiable
  - upload déplacé à l’étape 3 avec état `uploadedPaths`
- `supabase/functions/submit-candidature/index.ts`
  - CORS headers complets (compat Safari)
- `supabase/functions/submit-candidature/*_test.ts`
  - tests Deno (POST/OPTIONS)

## Critères de réussite
- Sur iPhone (capture fournie), cliquer “Envoyer ma candidature” ne montre plus d’erreur et affiche “Candidature envoyée !”.
- Si un upload échoue, vous voyez une cause explicite (taille/mime type/réseau) au lieu du message générique.
- Les logs Edge Function deviennent consultables/pertinents (car la requête n’est plus bloquée avant d’atteindre l’edge).
