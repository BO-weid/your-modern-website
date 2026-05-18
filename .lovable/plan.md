## 1. Marine Salque — résultat du diagnostic

**Aucune trace de "Salque" en base, sous aucune forme :**
- `contacts` : 0 résultat sur first_name/last_name/email contenant "salque"
- `crm_talents` : 0 résultat
- `contact_activity_logs` (notes + metadata JSONB) : 0 résultat
- `backfill_talents_log` : 0 résultat

Les seules "Marine" trouvées sont Marine Gabriel/Longo, Marine Jugie, Marine Piel-Doucen, Marine Watelle — aucune n'a le nom Salque.

**Conclusion** : Marine Salque n'a jamais été insérée dans Supabase. Soit le webhook a planté silencieusement côté source (Tally ou Meta), soit le lead a été créé directement dans Notion (saisie manuelle, autre formulaire externe non branché).

## 2. Ampleur — leads du week-end (ven 9 mai 18h → aujourd'hui)

**`crm_talents`** : 34 entrées sur la fenêtre, dont 8 entre vendredi 18h et lundi 8h.
Détail par jour (week-end strict) :
- Sam 10 mai : 3 (ig)
- Dim 11 mai : 6 (3 ig, 2 fb, 1 null)
- Sources : presque exclusivement `ig`/`fb` (Meta Lead Ads). Seulement **1 lead Tally** sur toute la fenêtre (le 9 mai), et **1 lead "Brochure WeiD Talents Site Web"** le 13 mai.

**`contacts` hors backfill** sur le week-end : 9 (5 brochure, 3 candidature, 1 jpo).

**Aucune erreur edge function (status ≥ 400) sur la fenêtre vendredi 18h → lundi 8h** (analytics_query a retourné 0 ligne).

**Volume Tally très faible sur tout le week-end (1 seul lead)** : c'est suspect compte tenu du volume habituel. **C'est probablement là que se trouve le trou** : soit Tally n'a pas envoyé, soit notre webhook n'a pas reçu / pas inséré. La table `webhook_events_processed` ne loggue que Resend, pas Tally ni Meta — donc on n'a aucune trace de réception côté serveur.

## 3. Cause racine probable

**Hypothèse n°1 (la plus probable)** : le webhook `tally-webhook-talents` n'a aucun log retenu sur la fenêtre (`No logs found`), donc soit (a) Tally n'a pas tiré (problème côté Tally — workspace, formulaire désactivé, mauvaise URL), soit (b) la function a échoué à booter, soit (c) elle a tourné mais sans log.

**Hypothèse n°2** : Marine Salque vient d'un canal non instrumenté (formulaire Notion direct, contact email, recommandation manuelle) → c'est juste une saisie manuelle Notion qui n'a jamais transité par Supabase.

**Hypothèse n°3 écartée** : pas de régression sur la cascade `crm_talents → contacts`, le trigger `crm_talents_auto_link_contact` fonctionne (15 contacts `crm_talents_auto` créés sur la fenêtre).

## 4. Plan d'action proposé

### Étape A — Confirmer la source attendue de Marine Salque (action user)
Avant de réparer, j'ai besoin que tu me dises :
- **D'où est censée venir Marine Salque ?** (Tally brochure ? Meta Lead Ad ? JPO ? Saisie manuelle Notion ?)
- **Quelle date / quel canal exact** dans Notion ?

Sans cette info je ne sais pas quel webhook auditer en priorité ni quoi rejouer.

### Étape B — Instrumentation immédiate (à coder)
1. **Table `webhook_events_received`** (nouvelle) : tous les webhooks Tally/Meta sont loggés AVANT toute logique métier, avec body brut + headers, statut (received/processed/failed), error_message. Permet rejeu manuel et audit.
2. **Alerting Slack** sur le canal `SLACK_WEBHOOK_GENERAL` :
   - Si `tally-webhook-talents` ou `request-meta-brochure` renvoie ≥ 400
   - Si une exception est catchée dans le handler
3. **Endpoint admin de rejeu** : fonction edge `replay-webhook-event` qui prend un `id` de `webhook_events_received` et rejoue l'insertion.

### Étape C — Audit Tally + Meta (action user / à faire ensemble)
- **Tally** : vérifier dans le dashboard Tally que (1) le webhook URL pointe bien sur `https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/tally-webhook-talents`, (2) il n'y a pas de submissions en "failed" sur le week-end, (3) exporter les submissions du 9-11 mai et les comparer à `crm_talents`.
- **Meta** : Lead Ads Manager → onglet "Leads", export CSV des leads 9-11 mai et comparaison.

### Étape D — Rejeu rétroactif
Une fois les leads manquants identifiés via les exports Tally/Meta, je crée un script ponctuel qui réinjecte chaque ligne via le trigger normal (`crm_talents` → cascade contact).

### Étape E — Test bout-en-bout
Soumettre une fausse entrée sur chaque formulaire Tally + un faux lead Meta de test pour valider que tout arrive bien et est loggé.

## Hors scope pour ce plan
- Pas de modification des règles métier `contactDerivedStatus` / Kanban en cours.
- Pas de refonte du backfill (déjà exécuté, propre : 2222 created + 58 linked + 16 sans email).

---

**Avant de coder, j'ai besoin de la réponse à l'Étape A** (source attendue de Marine Salque + date). Veux-tu que je lance directement l'Étape B (instrumentation + alerting) en parallèle, ou tu préfères qu'on confirme d'abord la source ?