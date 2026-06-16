// Types Graph / Marketing API (sous-ensemble utilisé par la régie).
export interface MetaConfig {
  ad_account_id: string | null;
  business_id: string | null;
  page_id: string | null;
  ig_user_id: string | null;
  currency: string;
  budget_threshold_eur: number;
}

export interface MetaCampaign {
  id: string;
  name: string;
  status: string;
  objective?: string;
  daily_budget?: string;
  lifetime_budget?: string;
  created_time?: string;
}

export interface MetaAdset {
  id: string;
  campaign_id?: string;
  name: string;
  status: string;
  daily_budget?: string;
  lifetime_budget?: string;
  optimization_goal?: string;
}

export interface MetaAd {
  id: string;
  adset_id?: string;
  campaign_id?: string;
  name: string;
  status: string;
  creative?: { id?: string };
}

export interface MetaInsight {
  impressions?: string;
  clicks?: string;
  spend?: string;
  cpm?: string;
  cpc?: string;
  ctr?: string;
  reach?: string;
  actions?: { action_type: string; value: string }[];
  date_start?: string;
  date_stop?: string;
}

/** Résultat d'une écriture (réelle ou simulée en dry-run). */
export interface WriteResult {
  dry_run: boolean;
  endpoint: string;
  method: string;
  payload: Record<string, unknown>;
  response?: unknown;
  error?: string;
}
