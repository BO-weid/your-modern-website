-- ============================================================================
-- Régie marketing Meta — schéma isolé `marketing` (Jalon 1, lecture)
-- 100% additif. Ne touche à aucune table existante du schéma public/CRM.
-- RLS activée sur toutes les tables. Aucun token/secret stocké ici.
-- ============================================================================

create schema if not exists marketing;
grant usage on schema marketing to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- Helpers de rôle (calqués sur public.is_admin()) — réutilisent public.user_roles
-- ----------------------------------------------------------------------------
create or replace function marketing.is_marketing_member()
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role in ('marketing_member','marketing_admin','admin')
  );
$$;

create or replace function marketing.is_marketing_admin()
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role in ('marketing_admin','admin')
  );
$$;

grant execute on function marketing.is_marketing_member() to anon, authenticated;
grant execute on function marketing.is_marketing_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type marketing.action_type as enum (
  'create_campaign','update_campaign_status','update_budget',
  'create_adset','create_ad',
  'draft_social_post','schedule_social_post','publish_social_post'
);
create type marketing.action_status as enum ('proposed','approved','rejected','executed','failed');
create type marketing.social_platform as enum ('facebook','instagram');
create type marketing.social_post_status as enum ('draft','scheduled','published','failed');

-- ----------------------------------------------------------------------------
-- Configuration non sensible (PAS de token ici)
-- ----------------------------------------------------------------------------
create table marketing.meta_config (
  id uuid primary key default gen_random_uuid(),
  ad_account_id text,
  business_id text,
  page_id text,
  ig_user_id text,
  currency text not null default 'EUR',
  budget_threshold_eur numeric not null default 0, -- seuil au-delà duquel un marketing_admin doit valider
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Miroir local des objets Meta (rempli par l'Edge Function meta-sync)
-- ----------------------------------------------------------------------------
create table marketing.campaigns_cache (
  id text primary key,
  name text,
  status text,
  objective text,
  daily_budget numeric,
  lifetime_budget numeric,
  created_time timestamptz,
  raw jsonb,
  synced_at timestamptz not null default now()
);

create table marketing.adsets_cache (
  id text primary key,
  campaign_id text,
  name text,
  status text,
  daily_budget numeric,
  lifetime_budget numeric,
  optimization_goal text,
  raw jsonb,
  synced_at timestamptz not null default now()
);

create table marketing.ads_cache (
  id text primary key,
  adset_id text,
  campaign_id text,
  name text,
  status text,
  creative_id text,
  raw jsonb,
  synced_at timestamptz not null default now()
);

create table marketing.insights_cache (
  id uuid primary key default gen_random_uuid(),
  object_level text not null,           -- account | campaign | adset | ad
  object_id text not null,
  date_start date not null,
  date_stop date not null,
  impressions bigint,
  clicks bigint,
  spend numeric,
  cpm numeric,
  cpc numeric,
  ctr numeric,
  reach bigint,
  conversions numeric,
  raw jsonb,
  fetched_at timestamptz not null default now(),
  unique (object_level, object_id, date_start, date_stop)
);
create index insights_cache_object_idx on marketing.insights_cache (object_level, object_id, date_start);

-- ----------------------------------------------------------------------------
-- Posts sociaux (brouillons / programmation) — Jalon 3
-- ----------------------------------------------------------------------------
create table marketing.social_posts (
  id uuid primary key default gen_random_uuid(),
  platform marketing.social_platform not null,
  content text,
  media jsonb,
  status marketing.social_post_status not null default 'draft',
  scheduled_at timestamptz,
  external_id text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- File human-in-the-loop : cœur du dispositif
-- ----------------------------------------------------------------------------
create table marketing.agent_conversations (
  id uuid primary key default gen_random_uuid(),
  title text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table marketing.agent_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references marketing.agent_conversations(id) on delete cascade,
  role text not null,                   -- user | assistant | tool
  content jsonb not null,
  created_at timestamptz not null default now()
);
create index agent_messages_conversation_idx on marketing.agent_messages (conversation_id, created_at);

create table marketing.pending_actions (
  id uuid primary key default gen_random_uuid(),
  type marketing.action_type not null,
  payload jsonb not null,
  rationale text,
  estimated_budget_impact numeric not null default 0,
  status marketing.action_status not null default 'proposed',
  conversation_id uuid references marketing.agent_conversations(id) on delete set null,
  proposed_by uuid,                     -- null = proposé par l'agent
  approved_by uuid,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  executed_at timestamptz,
  result jsonb
);
create index pending_actions_status_idx on marketing.pending_actions (status, created_at desc);

create table marketing.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor uuid,
  action text not null,
  target_type text,
  target_id text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on marketing.audit_log (created_at desc);

-- ----------------------------------------------------------------------------
-- updated_at triggers (réutilise la fonction publique existante)
-- ----------------------------------------------------------------------------
create trigger meta_config_updated_at before update on marketing.meta_config
  for each row execute function public.update_updated_at_column();
create trigger social_posts_updated_at before update on marketing.social_posts
  for each row execute function public.update_updated_at_column();
create trigger agent_conversations_updated_at before update on marketing.agent_conversations
  for each row execute function public.update_updated_at_column();

-- ----------------------------------------------------------------------------
-- GRANTS (RLS gouverne l'accès réel ; service_role bypasse la RLS)
-- ----------------------------------------------------------------------------
grant select, insert, update, delete on all tables in schema marketing to authenticated;
grant select, insert, update, delete on all tables in schema marketing to service_role;

-- ----------------------------------------------------------------------------
-- RLS : activée partout. Membres lisent ; admins valident ; caches en écriture service_role.
-- ----------------------------------------------------------------------------
alter table marketing.meta_config         enable row level security;
alter table marketing.campaigns_cache      enable row level security;
alter table marketing.adsets_cache         enable row level security;
alter table marketing.ads_cache            enable row level security;
alter table marketing.insights_cache       enable row level security;
alter table marketing.social_posts         enable row level security;
alter table marketing.agent_conversations  enable row level security;
alter table marketing.agent_messages       enable row level security;
alter table marketing.pending_actions      enable row level security;
alter table marketing.audit_log            enable row level security;

-- meta_config : lecture membre, écriture admin
create policy meta_config_select on marketing.meta_config for select to authenticated
  using (marketing.is_marketing_member());
create policy meta_config_write on marketing.meta_config for all to authenticated
  using (marketing.is_marketing_admin()) with check (marketing.is_marketing_admin());

-- caches + insights : lecture membre uniquement (écriture réservée à service_role via bypass)
create policy campaigns_cache_select on marketing.campaigns_cache for select to authenticated
  using (marketing.is_marketing_member());
create policy adsets_cache_select on marketing.adsets_cache for select to authenticated
  using (marketing.is_marketing_member());
create policy ads_cache_select on marketing.ads_cache for select to authenticated
  using (marketing.is_marketing_member());
create policy insights_cache_select on marketing.insights_cache for select to authenticated
  using (marketing.is_marketing_member());

-- social_posts : membres gèrent les brouillons (la publication passe par pending_actions)
create policy social_posts_select on marketing.social_posts for select to authenticated
  using (marketing.is_marketing_member());
create policy social_posts_insert on marketing.social_posts for insert to authenticated
  with check (marketing.is_marketing_member());
create policy social_posts_update on marketing.social_posts for update to authenticated
  using (marketing.is_marketing_member()) with check (marketing.is_marketing_member());

-- conversations / messages de l'agent : le membre voit/écrit les siennes
create policy agent_conversations_rw on marketing.agent_conversations for all to authenticated
  using (marketing.is_marketing_member() and created_by = auth.uid())
  with check (marketing.is_marketing_member() and created_by = auth.uid());
create policy agent_messages_rw on marketing.agent_messages for all to authenticated
  using (marketing.is_marketing_member()
         and exists (select 1 from marketing.agent_conversations c
                     where c.id = conversation_id and c.created_by = auth.uid()))
  with check (marketing.is_marketing_member()
         and exists (select 1 from marketing.agent_conversations c
                     where c.id = conversation_id and c.created_by = auth.uid()));

-- pending_actions : lecture membre ; décision (approve/reject) réservée admin.
-- L'INSERT (proposition) est fait par l'agent en service_role → pas de policy authenticated insert.
create policy pending_actions_select on marketing.pending_actions for select to authenticated
  using (marketing.is_marketing_member());
create policy pending_actions_decide on marketing.pending_actions for update to authenticated
  using (marketing.is_marketing_admin()) with check (marketing.is_marketing_admin());

-- audit_log : lecture seule pour les membres (écriture service_role uniquement)
create policy audit_log_select on marketing.audit_log for select to authenticated
  using (marketing.is_marketing_member());
