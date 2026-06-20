# Fix images manquantes dans l'email Ascension

## Diagnostic

L'email référence deux images via des URLs absolues :
- `https://weid.education/email/benedicte-ourbak.jpg` (photo ronde dans la carte RDV)
- `https://weid.education/email/email-ascension-banner.jpg` (bannière header du wrapper Ascension)

Les fichiers existent dans `public/email/` du repo, mais sur le domaine de production `weid.education` ils renvoient **HTTP 404** (la dernière version publiée ne les inclut pas). Résultat : dans Gmail/Outlook les images apparaissent cassées.

## Solution

Héberger les deux images sur le CDN Lovable Assets (toujours disponibles, indépendant de la publication du site), puis pointer l'email vers ces URLs CDN stables.

### Étapes

1. **Uploader les 2 images sur le CDN** depuis les fichiers existants `public/email/`
   - `lovable-assets create --file public/email/benedicte-ourbak.jpg --filename benedicte-ourbak.jpg > src/assets/email-benedicte-ourbak.jpg.asset.json`
   - `lovable-assets create --file public/email/email-ascension-banner.jpg --filename email-ascension-banner.jpg > src/assets/email-ascension-banner.jpg.asset.json`

2. **Remplacer les URLs** dans les emails :
   - `supabase/functions/send-brochure/index.ts` ligne 814 → URL CDN de la photo
   - `supabase/functions/_shared/email-templates.ts` ligne 151 (`bannerImg`) → URL CDN de la bannière

3. **Redéployer l'edge function** `send-brochure` via `supabase--deploy_edge_functions`.

4. **Garder** les copies dans `public/email/` (au cas où d'autres références existent) — pas de suppression.

## Test après déploiement

Renvoyer une brochure Ascension à votre adresse depuis l'admin et vérifier que la bannière et la photo s'affichent dans le client mail.
