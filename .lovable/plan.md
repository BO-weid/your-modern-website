# Phase A.4 — Envoi en masse de campagnes

## 1. Migration SQL

**Nouvelles colonnes**
- `email_campaign_recipients` : ajouter `retry_count int default 0`, `next_retry_at timestamptz`, `unsubscribe_token text`
- Index unique `(campaign_id, contact_id)` (pour ON CONFLICT DO NOTHING) + index unique `(campaign_id, email)` en filet anti-doublons par email
- Index partiel `(status, next_retry_at)` pour le batch picker

**Nouveau secret** : `UNSUBSCRIBE_HMAC_SECRET` (à ajouter après validation du plan)

**Nouvelle fonction RPC `enqueue_campaign_recipients(p_campaign_id uuid)`** (security definer) :
- Vérifie `is_admin()`
- Vérifie statut campagne ∈ {`draft`, `scheduled`} sinon raise
- Recalcule le segment via la même logique que `compute_campaign_segment` (INNER JOIN crm_talents, exclusions @weid.*, désabonnés, anti-récents)
- Si > 5000 destinataires → raise exception explicite
- INSERT ... ON CONFLICT (campaign_id, contact_id) DO NOTHING vers `email_campaign_recipients` avec `personalization_data` snapshot (prenom, nom, niveau_etudes, discipline, nature_lead, artiste_ou_sportif, civilite)
- Met `email_campaigns.status = 'sending'`, `sending_started_at = now()`, `recipient_count = COUNT`
- Retourne `{ inserted: int, total: int }`
- Idempotent : 2e appel sur campagne déjà `sending`/`sent` → raise `campaign_already_dispatched`

**Fonction `finalize_campaign_if_done(p_campaign_id)`** : passe la campagne à `sent` quand plus aucun recipient en `pending`, met `sent_at`, recalcule `recipient_count`.

## 2. Edge function `send-campaign`

Trigger manuel depuis le wizard étape 4.

Body : `{ campaign_id }`

Flow :
1. Auth admin (vérifier JWT côté code via `supabase.auth.getUser` puis `is_admin` RPC)
2. **Health checks Resend** :
   - GET `/domains` : vérifier que `weid.education` est `verified`
   - GET `/emails` ou compteur custom : vérifier quota mensuel < 3000 (best-effort, on log si l'API ne donne pas le quota)
3. Appel RPC `enqueue_campaign_recipients` → si erreur → 409/400 avec message
4. Insertion d'un log `contact_activity_logs` par recipient (type `campaign_sent`, statut initial `pending`) — fait par la même RPC dans une boucle pour atomicité
5. Retour immédiat `{ ok: true, queued: N }` (pas d'envoi inline)

## 3. Edge function `process-campaign-batch`

Tournée par cron toutes les minutes (pg_cron + pg_net).

Flow :
1. SELECT 100 recipients où `status='pending' AND (next_retry_at IS NULL OR next_retry_at <= now())` ORDER BY created_at, FOR UPDATE SKIP LOCKED
2. Pour chaque :
   - Charger campagne (en cache pour le batch)
   - Render `subject` et `body` avec `personalization_data` (variables vides → suppression silencieuse, déjà fait dans `templateUtils.ts`, à dupliquer côté Deno)
   - Wrapper via `getEmailWrapper(content, prenom, civilite)` du `_shared/email-templates.ts`
   - Générer token unsubscribe = `base64url(contact_id|campaign_id|hex_hmac_sha256)` avec `UNSUBSCRIBE_HMAC_SECRET`
   - Injecter `<a href="https://weid.education/unsubscribe?t=TOKEN">Se désabonner</a>` dans le footer
   - POST Resend `/emails`
   - **429** : break du batch, log warn, return (le prochain cron reprend dans 60s — naturellement throttlé puisque le cron tourne toutes les minutes)
   - **200** : UPDATE recipient `status='sent', sent_at=now(), resend_email_id=...`
   - **4xx (400/422)** : `status='error', error_message=code+msg`, pas de retry
   - **5xx/timeout** : `retry_count += 1`, `next_retry_at = now() + interval '5 minutes'`. Si `retry_count >= 3` → `status='error'`
3. Appel `finalize_campaign_if_done(campaign_id)` à la fin

Cron job créé via `INSERT` (pas migration) car contient l'anon key.

## 4. UI — Étape 4 confirmation

- Si `recipient_count > 5000` : bouton désactivé + alert "Limite 5000"
- Si `recipient_count > 500` : modale de double confirmation existante mutée en input texte « tapez ENVOYER »
- Au clic confirmé : `supabase.functions.invoke('send-campaign', { body: { campaign_id }})`
- Toast succès → redirection vers `/admin/campaigns/:id` (page de monitoring — déjà ou à créer minimal)
- Affichage des erreurs health-check (domaine non verified, quota dépassé)

## 5. Endpoint unsubscribe (hors scope strict mais nécessaire au token)

**Garde pour A.5**, je crée juste le **token** ici et un placeholder route `/unsubscribe` côté front qui dit "fonction en cours d'implémentation". Le token est vérifiable plus tard car déterministe via le secret.

## 6. Pause après livraison

Après deploy, je m'arrête. Tu fais ton test sur 5 destinataires. Pas d'enchaînement A.5.

## Ordre d'exécution

1. Tu approuves le plan
2. J'ajoute le secret `UNSUBSCRIBE_HMAC_SECRET`
3. Migration SQL (RPC + colonnes + index)
4. Edge function `send-campaign`
5. Edge function `process-campaign-batch`
6. Cron job (insert SQL)
7. UI étape 4 mise à jour
8. Stop pour ton test
