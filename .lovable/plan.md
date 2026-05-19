## 1. Formule de politesse — centralisée et dynamique pour TOUS les mails

Modification unique dans `supabase/functions/_shared/email-templates.ts` (fonction `getEmailWrapper`). Elle s'applique automatiquement à toutes les edge functions qui passent par ce wrapper.

**Nouvelle signature** : `getEmailWrapper(content, firstName, civilite?, lastName?)`

**Règle de salutation appliquée dans cet ordre** :

1. `civilite` + `lastName` → "Bonjour **Madame Dupont**," / "Bonjour **Monsieur Dupont**," (civilité écrite en toutes lettres)
2. `firstName` + `lastName` → "Bonjour **Prénom Nom**,"
3. `firstName` seul → "Bonjour **Prénom**,"
4. Rien → "Bonjour,"

**Mapping civilité → toutes lettres** (insensible casse/espaces) : `M.` / `M` / `Mr` / `Mister` → "Monsieur" ; `Mme` / `Mrs` → "Madame" ; `Mlle` / `Miss` → "Mademoiselle".

**Propagation** : 4ᵉ argument optionnel donc rétro-compatible. Pour que la règle nº1 s'active vraiment, ajout de `last_name` dans le `select` des contacts et dans l'appel `getEmailWrapper(...)` pour chaque function repérée via `rg "getEmailWrapper" supabase/functions` (notamment `send-recap-email`, `send-brochure-reminder`, `send-jpo-reminder`, `send-jpo-confirmation`, `send-brochure`, et toute autre).

→ Résout définitivement les "Bonjour Mme Bénédicte" sur l'ensemble des envois.

## 2. Mail de Réactivation — nouvelle formulation d'introduction

Cible **uniquement** le ton `cold` ("Réactivation — sans mention d'échange précédent") du modal `SendRecapEmailDialog`. Le ton `warm` ("Suite à notre échange") reste inchangé.

Fichier : `supabase/functions/send-recap-email/index.ts`, ligne 211.

**Remplacer** :

> "Nous souhaitions partager avec vous nos prochaines dates de Journées Portes Ouvertes ainsi que nos brochures, au cas où notre école correspondrait à votre projet."

**Par** (ton WeiD, chaleureux et incitatif, sans présupposé d'historique) :

> "Nous souhaitions partager avec vous nos prochaines dates de Journées Portes Ouvertes ainsi que nos brochures : c'est l'occasion de découvrir concrètement comment WeiD pourrait accompagner votre projet."

## 3. Confirmation JPO — fix du HTML brut affiché à la place de la page

Sur la confirmation de présence en JPO (`confirm-jpo-attendance`), la page de remerciement s'affiche actuellement en HTML brut chez certains utilisateurs au lieu d'être rendue — ce qui inquiète les personnes qui viennent juste de confirmer.

Fichier : `supabase/functions/confirm-jpo-attendance/index.ts`.

**Corrections** :

- Forcer les headers de réponse : `Content-Type: text/html; charset=utf-8`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store` (empêche les proxies/sandbox de strip ou recasser le content-type)
- Vérifier qu'aucun caractère invisible (BOM, espace, newline) ne précède `<!DOCTYPE html>` dans la string renvoyée
- S'assurer que la réponse est bien `new Response(html, { headers, status: 200 })` et non un JSON wrappé

### Fichiers touchés

- `supabase/functions/_shared/email-templates.ts` (logique salutation)
- `supabase/functions/send-recap-email/index.ts` (intro ton Réactivation + `last_name`)
- `supabase/functions/confirm-jpo-attendance/index.ts` (headers + nettoyage HTML)
- Autres edge functions appelant `getEmailWrapper` : ajout `last_name` au select + au call (modification mécanique)