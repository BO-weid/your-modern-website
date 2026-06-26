# SETUP — Régie marketing Meta (WeiD.Education)

> Toutes les actions **humaines** à faire côté Meta et Supabase pour activer la régie.
> Claude Code ne crée aucun compte, ne saisit aucun identifiant, ne désactive jamais `META_DRY_RUN`.
> Le code n'écrit JAMAIS vers Meta sans validation humaine, et reste en `DRY_RUN` tant que tu ne décides pas le contraire.

## Architecture (rappel)
- Front : `/admin/regie` (React, onglets Dashboard / Agent / Validation / Social / Audit / Réglages), gating par rôle marketing.
- Back : Edge Functions Supabase (`_shared/meta`, `_shared/anthropic`, `meta-sync`, `agent-chat`, `actions-execute`, `mcp-server`).
- Données : schéma `marketing` isolé (RLS partout). Token Meta dans Vault. Clés API dans les secrets d'Edge Functions.
- HITL : l'agent insère dans `marketing.pending_actions` ; seule `actions-execute` parle à Meta en écriture, pour les actions `approved`.

---

## Étape 0 — Exposer le schéma `marketing` dans l'API (1 clic, requis)
Le front lit les tables `marketing` via l'API. Par défaut Supabase n'expose que `public`.
- [ ] Dashboard Supabase → **Project Settings → API → Exposed schemas** → ajouter **`marketing`** → Save.
- (Sans ça, le tableau de bord et les rôles afficheront « aucune donnée »/accès refusé.)

## Étape 1 — Créer l'App Meta (developers.facebook.com)
1. [ ] Créer une app type **Entreprise**, rattachée au Business Manager de WeiD.
2. [ ] Ajouter : **Marketing API**, **Facebook Login for Business**, **Instagram Graph API**.
3. [ ] Noter **App ID** + **App Secret** (le secret reste secret).

## Étape 2 — Permissions (scopes)
`ads_read`, `ads_management`, `business_management`, `pages_show_list`, `pages_read_engagement`,
`pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`.
> ⚠️ Pas de Custom Audiences / upload de listes en v1 (données de mineurs — RGPD).

## Étape 3 — App Review + Business Verification
- [ ] Lancer la Business Verification (plusieurs jours).
- [ ] Soumettre l'App Review par scope (screencast + description).
- [ ] En attendant : tester en mode dev avec ton compte admin comme testeur.

## Étape 4 — Token Meta → Supabase Vault
- [ ] Générer un **System User Token** longue durée (Business Manager → Utilisateurs système), restreint au bon `ad_account_id`/`page_id`.
- [ ] Dashboard Supabase → **Vault → New secret** : nom **`META_ACCESS_TOKEN`**, valeur = le token.
  (Les Edge Functions le lisent via `marketing.get_secret('META_ACCESS_TOKEN')`, réservé à `service_role`.)

## Étape 5 — Secrets des Edge Functions (Dashboard → Edge Functions → Secrets)
| Secret | Valeur | Sensible |
|---|---|---|
| `META_DRY_RUN` | `true` (NE PAS changer sans validation) | non |
| `META_API_VERSION` | ex. `v23.0` — vérifier la dernière stable sur le changelog Graph API | non |
| `ANTHROPIC_API_KEY` | clé API Anthropic (console.anthropic.com) | **oui** |
| `ANTHROPIC_MODEL_DEFAULT` | `claude-sonnet-4-6` | non |
| `ANTHROPIC_MODEL_PLANNING` | `claude-opus-4-8` | non |
| `MCP_BEARER_TOKEN` | (Jalon 4) jeton secret long pour le connecteur MCP | **oui** |
> `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY` sont injectés automatiquement.

## Étape 6 — Déployer les Edge Functions
Lovable/Supabase déploient automatiquement après merge. Sinon, en CLI :
`supabase functions deploy meta-sync agent-chat actions-execute mcp-server`
(`mcp-server` est en `verify_jwt = false` — auth bearer custom, déjà configuré dans `config.toml`.)

## Étape 7 — Configurer la régie (onglet Réglages, en tant que marketing_admin)
- [ ] Renseigner `ad_account_id`, `page_id`, `ig_user_id`, et le **seuil budgétaire** (par défaut 0 € = tout validé par le DG).
- [ ] Cliquer « Rafraîchir depuis Meta » dans le Dashboard.

## Étape 8 — Donner les rôles à l'équipe
```sql
insert into public.user_roles (user_id, role) values ('<user_id>', 'marketing_admin'); -- le DG
insert into public.user_roles (user_id, role) values ('<user_id>', 'marketing_member'); -- équipe
```

## Étape 9 — Connecteur MCP (Jalon 4, plus tard)
- [ ] Définir `MCP_BEARER_TOKEN` (étape 5).
- [ ] URL du serveur MCP : `https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/mcp-server`.
- [ ] Claude (Team) → **Organization Settings → Connectors → Custom** → ajouter l'URL + l'en-tête `Authorization: Bearer <MCP_BEARER_TOKEN>`.
- [ ] Brancher le connecteur à un Projet Claude privé dédié.
> ⚠️ L'auth bearer est un **scaffold**. En production, remplacer par OAuth (recommandé par Meta/Anthropic pour les connecteurs custom). Les écritures restent en human-in-the-loop (`pending_actions`).

---

## Garde-fous (non négociables)
- **DRY_RUN actif par défaut** : aucune écriture réseau réelle vers Meta tant que `META_DRY_RUN ≠ false`.
- **Human-in-the-loop** : l'agent propose, un humain valide, `actions-execute` exécute (et revérifie rôle + seuil côté serveur).
- **Pas de hard delete** Meta (pause uniquement). **Pas de données de mineurs** vers Meta.
- **RLS partout** ; `service_role` confinée aux Edge Functions.
