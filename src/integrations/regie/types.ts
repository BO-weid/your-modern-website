// Types des tables du schéma `marketing` (saisis à la main : le schéma est exposé
// via l'API mais on ne régénère pas le gros fichier types.ts généré).

export type ActionStatus = "proposed" | "approved" | "rejected" | "executed" | "failed";
export type SocialPlatform = "facebook" | "instagram";
export type SocialPostStatus = "draft" | "scheduled" | "published" | "failed";

export interface MetaConfig {
  id: string;
  ad_account_id: string | null;
  business_id: string | null;
  page_id: string | null;
  ig_user_id: string | null;
  currency: string;
  budget_threshold_eur: number;
  updated_at: string;
}

export interface CampaignCache {
  id: string;
  name: string | null;
  status: string | null;
  objective: string | null;
  daily_budget: number | null;
  lifetime_budget: number | null;
  created_time: string | null;
  synced_at: string;
}

export interface InsightCache {
  id: string;
  object_level: string;
  object_id: string;
  date_start: string;
  date_stop: string;
  impressions: number | null;
  clicks: number | null;
  spend: number | null;
  cpm: number | null;
  cpc: number | null;
  ctr: number | null;
  reach: number | null;
  conversions: number | null;
  fetched_at: string;
}

export interface PendingAction {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  rationale: string | null;
  estimated_budget_impact: number;
  status: ActionStatus;
  conversation_id: string | null;
  proposed_by: string | null;
  approved_by: string | null;
  created_at: string;
  decided_at: string | null;
  executed_at: string | null;
  result: Record<string, unknown> | null;
}

export interface SocialPost {
  id: string;
  platform: SocialPlatform;
  content: string | null;
  status: SocialPostStatus;
  scheduled_at: string | null;
  external_id: string | null;
  created_at: string;
}

export interface AuditEntry {
  id: string;
  actor: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
}

export interface AgentProposal {
  id: string;
  type: string;
  estimated_budget_impact: number;
  rationale: string | null;
  payload: Record<string, unknown>;
  status: ActionStatus;
}
