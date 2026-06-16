// Client Meta UNIQUE (lecture + écriture) — consommé par meta-sync, actions-execute et mcp-server.
// Respecte META_DRY_RUN : en dry-run, toute écriture est journalisée mais PAS envoyée à Meta.
import { META_API_VERSION, META_DRY_RUN } from "../regie/vault.ts";
import type { MetaAd, MetaAdset, MetaCampaign, MetaInsight, WriteResult } from "./types.ts";

const GRAPH = "https://graph.facebook.com";
// Codes d'erreur Meta indiquant un rate-limit / une indisponibilité temporaire.
const RETRYABLE = new Set([1, 2, 4, 17, 32, 341, 613, 80000, 80004]);

export class MetaClient {
  constructor(
    private token: string,
    private apiVersion: string = META_API_VERSION,
    private dryRun: boolean = META_DRY_RUN,
  ) {}

  get isDryRun() {
    return this.dryRun;
  }

  private url(path: string, params: Record<string, string | undefined> = {}) {
    const u = new URL(`${GRAPH}/${this.apiVersion}/${path.replace(/^\//, "")}`);
    u.searchParams.set("access_token", this.token);
    for (const [k, v] of Object.entries(params)) if (v !== undefined) u.searchParams.set(k, v);
    return u.toString();
  }

  // ----------------------------- LECTURE -----------------------------
  private async get<T>(path: string, params: Record<string, string | undefined> = {}): Promise<T> {
    let attempt = 0;
    // backoff exponentiel sur rate-limit / erreurs transitoires
    while (true) {
      const res = await fetch(this.url(path, params), { method: "GET" });
      const body = await res.json().catch(() => ({}));
      if (res.ok) return body as T;
      const code = body?.error?.code;
      if (attempt < 4 && (res.status === 429 || res.status >= 500 || RETRYABLE.has(code))) {
        await new Promise((r) => setTimeout(r, 2 ** attempt * 500));
        attempt++;
        continue;
      }
      throw new Error(`Meta GET ${path} failed (${res.status}): ${body?.error?.message ?? "unknown"}`);
    }
  }

  async getAccount(adAccountId: string) {
    return this.get<Record<string, unknown>>(`${adAccountId}`, {
      fields: "name,account_status,currency,amount_spent,balance,spend_cap",
    });
  }

  async listCampaigns(adAccountId: string): Promise<MetaCampaign[]> {
    const r = await this.get<{ data: MetaCampaign[] }>(`${adAccountId}/campaigns`, {
      fields: "id,name,status,objective,daily_budget,lifetime_budget,created_time",
      limit: "200",
    });
    return r.data ?? [];
  }

  async listAdsets(campaignId: string): Promise<MetaAdset[]> {
    const r = await this.get<{ data: MetaAdset[] }>(`${campaignId}/adsets`, {
      fields: "id,campaign_id,name,status,daily_budget,lifetime_budget,optimization_goal",
      limit: "200",
    });
    return r.data ?? [];
  }

  async listAds(adsetId: string): Promise<MetaAd[]> {
    const r = await this.get<{ data: MetaAd[] }>(`${adsetId}/ads`, {
      fields: "id,adset_id,campaign_id,name,status,creative",
      limit: "200",
    });
    return r.data ?? [];
  }

  async getInsights(
    objectId: string,
    datePreset = "last_30d",
  ): Promise<MetaInsight[]> {
    const r = await this.get<{ data: MetaInsight[] }>(`${objectId}/insights`, {
      fields: "impressions,clicks,spend,cpm,cpc,ctr,reach,actions",
      date_preset: datePreset,
    });
    return r.data ?? [];
  }

  // ----------------------------- ÉCRITURE -----------------------------
  // Toute écriture passe par ici. En dry-run : on journalise et on retourne sans appel réseau.
  private async write(
    method: "POST" | "DELETE",
    path: string,
    payload: Record<string, unknown>,
  ): Promise<WriteResult> {
    const endpoint = `${this.apiVersion}/${path.replace(/^\//, "")}`;
    if (this.dryRun) {
      console.log(`[DRY_RUN] ${method} ${endpoint}`, JSON.stringify(payload));
      return { dry_run: true, endpoint, method, payload };
    }
    let attempt = 0;
    while (true) {
      const form = new URLSearchParams();
      form.set("access_token", this.token);
      for (const [k, v] of Object.entries(payload)) {
        form.set(k, typeof v === "object" ? JSON.stringify(v) : String(v));
      }
      const res = await fetch(`${GRAPH}/${endpoint}`, { method, body: form });
      const body = await res.json().catch(() => ({}));
      if (res.ok) return { dry_run: false, endpoint, method, payload, response: body };
      const code = body?.error?.code;
      if (attempt < 4 && (res.status === 429 || res.status >= 500 || RETRYABLE.has(code))) {
        await new Promise((r) => setTimeout(r, 2 ** attempt * 500));
        attempt++;
        continue;
      }
      return {
        dry_run: false,
        endpoint,
        method,
        payload,
        error: body?.error?.message ?? `HTTP ${res.status}`,
      };
    }
  }

  // Pas de hard delete d'objets Meta : on met en pause (voir updateCampaignStatus).
  createCampaign(adAccountId: string, p: Record<string, unknown>) {
    return this.write("POST", `${adAccountId}/campaigns`, { status: "PAUSED", ...p });
  }
  updateCampaignStatus(campaignId: string, status: "ACTIVE" | "PAUSED") {
    return this.write("POST", `${campaignId}`, { status });
  }
  updateBudget(objectId: string, p: { daily_budget?: number; lifetime_budget?: number }) {
    return this.write("POST", `${objectId}`, p as Record<string, unknown>);
  }
  createAdset(adAccountId: string, p: Record<string, unknown>) {
    return this.write("POST", `${adAccountId}/adsets`, { status: "PAUSED", ...p });
  }
  createAd(adAccountId: string, p: Record<string, unknown>) {
    return this.write("POST", `${adAccountId}/ads`, { status: "PAUSED", ...p });
  }

  // ----------------------------- SOCIAL (Jalon 3) -----------------------------
  publishPagePost(pageId: string, p: { message: string; link?: string; scheduled_publish_time?: number }) {
    const published = p.scheduled_publish_time ? { published: false } : {};
    return this.write("POST", `${pageId}/feed`, { ...p, ...published });
  }
  // Instagram : 2 étapes (création de conteneur puis publication) — gérées par actions-execute.
  createIgMediaContainer(igUserId: string, p: { image_url?: string; video_url?: string; caption?: string }) {
    return this.write("POST", `${igUserId}/media`, p as Record<string, unknown>);
  }
  publishIgMedia(igUserId: string, creationId: string) {
    return this.write("POST", `${igUserId}/media_publish`, { creation_id: creationId });
  }
}
