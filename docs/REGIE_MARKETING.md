# Régie marketing Meta — module

Espace admin dédié au pilotage des campagnes publicitaires payantes **Meta** (priorité) et des
posts sociaux, piloté par un agent IA en **human-in-the-loop** : l'agent propose, un humain valide,
et seulement ensuite l'action part vers Meta.

## Principe central
`agent-chat` n'écrit **jamais** vers Meta. Il insère des lignes dans `marketing.pending_actions`.
Seule `actions-execute` parle à Meta en écriture, et uniquement pour des actions au statut `approved`,
après re-vérification du rôle et du seuil budgétaire **côté serveur**.

```
Front /admin/regie ─┬─ lecture directe (RLS) ── tables marketing.*
                    └─ invoke ── Edge Functions ── Meta API / Anthropic API
                                   meta-sync       (lecture → cache)
                                   agent-chat      (lecture live + PROPOSE → pending_actions)
                                   actions-execute (exécute les actions approved, DRY_RUN-aware)
                                   mcp-server      (mêmes outils via MCP — Jalon 4)
```

## Flux de validation
1. L'utilisateur discute avec l'agent (onglet **Agent**).
2. Pour toute action de dépense/publication, l'agent crée une **proposition** (`pending_actions`, status `proposed`) avec rationale + impact budgétaire.
3. Un valideur l'approuve/rejette dans **Actions à valider**. L'approbation appelle `actions-execute`.
4. `actions-execute` revérifie : statut `proposed`, rôle du valideur, et seuil (`> budget_threshold_eur` ⇒ `marketing_admin`/DG requis). Puis exécute (ou simule si `DRY_RUN`).
5. Tout est tracé dans **Journal d'audit** (`audit_log`).

## Rôles (RBAC)
Réutilise `public.user_roles` + l'enum `public.app_role`, étendu de :
- `marketing_member` : consulter, discuter avec l'agent, proposer.
- `marketing_admin` (le DG) : valider les dépenses, modifier les réglages. (Les `admin` globaux héritent des deux.)
Helpers : `marketing.is_marketing_member()`, `marketing.is_marketing_admin()` (calqués sur `public.is_admin()`).

## Schéma `marketing` (isolé, RLS partout)
`meta_config` · `campaigns_cache` · `adsets_cache` · `ads_cache` · `insights_cache` ·
`social_posts` · `pending_actions` · `audit_log` · `agent_conversations` · `agent_messages`.
Token Meta dans **Vault** (`marketing.get_secret`, réservé `service_role`).

## Sécurité
- `META_DRY_RUN=true` par défaut (variable d'env serveur) : écritures Meta simulées + journalisées.
- `service_role` jamais exposée au front ; clé API Anthropic et token Meta jamais dans le repo.
- Custom Audiences / upload de listes : **désactivés en v1** (données de mineurs, RGPD).
- Pas de hard delete d'objets Meta (mise en pause uniquement).

## Mise en route
Voir [`SETUP.md`](../SETUP.md) à la racine (exposer le schéma, App Meta, token Vault, secrets, rôles).
