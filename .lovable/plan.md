# Diagnostic Marine Salque — État d'avancement

## ✅ Étape B — Instrumentation (FAIT)
- Table `webhook_events_received` créée (body brut + headers, status received/processed/failed).
- Helper `supabase/functions/_shared/webhook-log.ts` :
  - `logWebhookReceived` / `markWebhookProcessed` / `markWebhookFailed`
  - Alerte Slack auto sur échec via `SLACK_WEBHOOK_GENERAL` (à configurer en secret).
- `tally-webhook-talents` instrumenté (log à l'entrée, mark processed/failed à la sortie).
- Edge function `replay-webhook-event` (admin-only, JWT requis) :
  - `POST { event_id }` → rejoue un évènement déjà logué.
  - `POST { provider: "tally", payload: {...} }` → rejoue un payload brut (utile pour réinjecter un export Tally/Meta).

## 🔜 Étape C — Audit Tally + Meta (action user)
À faire dans les dashboards externes :
1. **Tally** → vérifier URL webhook = `https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/tally-webhook-talents`, regarder l'onglet "Submissions failed" du 9-11 mai, exporter les submissions du week-end.
2. **Meta Lead Ads** → exporter le CSV des leads 9-11 mai.
3. Comparer aux entrées `crm_talents` correspondantes.

## 🔜 Étape D — Rejeu rétroactif (prêt côté code)
Une fois les exports en main, appel à `replay-webhook-event` pour chaque ligne manquante :
```bash
curl -X POST https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/replay-webhook-event \
  -H "Authorization: Bearer <admin_jwt>" \
  -H "Content-Type: application/json" \
  -d '{"provider":"tally","payload":{...payload Tally reconstruit...}}'
```
Je pourrai écrire un script de batch dès qu'on a l'export.

## Secret à ajouter
- `SLACK_WEBHOOK_GENERAL` : URL d'un Incoming Webhook Slack pour recevoir les alertes d'échec.

## Hors scope
- `request-meta-brochure` n'est qu'un redirect de tracking, pas un récepteur de leads.
- Autres webhooks (brochure / JPO / candidature) non instrumentés pour le moment — à ajouter si on découvre d'autres trous.
