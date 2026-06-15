// Catalogue d'outils de l'agent (function calling) + classification lecture/écriture.
// Les outils d'écriture ne sont JAMAIS exécutés par l'agent : ils créent une ligne
// dans marketing.pending_actions (human-in-the-loop).

export type ToolKind = "read" | "write";

export interface AgentTool {
  name: string;
  kind: ToolKind;
  description: string;
  input_schema: Record<string, unknown>;
}

// ----------------------------- LECTURE (exécutables en direct) -----------------------------
const READ_TOOLS: AgentTool[] = [
  {
    name: "list_campaigns",
    kind: "read",
    description:
      "Liste les campagnes Meta (depuis le cache local). Appelle-le dès que l'utilisateur demande l'état, la liste ou les performances des campagnes.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_campaign_insights",
    kind: "read",
    description:
      "Récupère les métriques (impressions, clics, dépense, CPM, CPC, CTR, conversions) d'une campagne sur les 30 derniers jours. Appelle-le pour toute analyse chiffrée de performance.",
    input_schema: {
      type: "object",
      properties: { campaign_id: { type: "string", description: "ID de la campagne Meta" } },
      required: ["campaign_id"],
      additionalProperties: false,
    },
  },
  {
    name: "get_account_status",
    kind: "read",
    description:
      "État du compte publicitaire Meta (statut, devise, dépense cumulée, plafond). Appelle-le pour vérifier que le compte est actif et solvable.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "list_adsets",
    kind: "read",
    description: "Liste les ensembles de publicités (adsets) d'une campagne.",
    input_schema: {
      type: "object",
      properties: { campaign_id: { type: "string" } },
      required: ["campaign_id"],
      additionalProperties: false,
    },
  },
  {
    name: "list_ads",
    kind: "read",
    description: "Liste les publicités (ads) d'un ensemble de publicités.",
    input_schema: {
      type: "object",
      properties: { adset_id: { type: "string" } },
      required: ["adset_id"],
      additionalProperties: false,
    },
  },
  {
    name: "list_social_posts",
    kind: "read",
    description: "Liste les posts sociaux (brouillons et programmés) gérés par la régie.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
  },
];

// ----------------------------- ÉCRITURE (toujours via pending_actions → validation humaine) ---
const WRITE_TOOLS: AgentTool[] = [
  {
    name: "create_campaign",
    kind: "write",
    description:
      "PROPOSE la création d'une campagne (créée en PAUSE). Ne s'exécute jamais directement : crée une proposition à valider par un humain. Explique toujours le raisonnement chiffré.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        objective: { type: "string", description: "Objectif Meta, ex. OUTCOME_LEADS, OUTCOME_TRAFFIC" },
        daily_budget_eur: { type: "number", description: "Budget quotidien en euros" },
        rationale: { type: "string", description: "Justification chiffrée de la proposition" },
      },
      required: ["name", "objective", "rationale"],
      additionalProperties: false,
    },
  },
  {
    name: "update_campaign_status",
    kind: "write",
    description:
      "PROPOSE d'activer (ACTIVE) ou mettre en pause (PAUSED) une campagne. Pas de suppression possible. Crée une proposition à valider.",
    input_schema: {
      type: "object",
      properties: {
        campaign_id: { type: "string" },
        status: { type: "string", enum: ["ACTIVE", "PAUSED"] },
        rationale: { type: "string" },
      },
      required: ["campaign_id", "status", "rationale"],
      additionalProperties: false,
    },
  },
  {
    name: "update_budget",
    kind: "write",
    description:
      "PROPOSE de modifier le budget d'une campagne ou d'un adset. Crée une proposition à valider, avec l'impact budgétaire estimé.",
    input_schema: {
      type: "object",
      properties: {
        object_id: { type: "string", description: "ID campagne ou adset" },
        daily_budget_eur: { type: "number" },
        rationale: { type: "string" },
      },
      required: ["object_id", "daily_budget_eur", "rationale"],
      additionalProperties: false,
    },
  },
  {
    name: "create_adset",
    kind: "write",
    description: "PROPOSE la création d'un ensemble de publicités (en PAUSE). Proposition à valider.",
    input_schema: {
      type: "object",
      properties: {
        campaign_id: { type: "string" },
        name: { type: "string" },
        daily_budget_eur: { type: "number" },
        optimization_goal: { type: "string" },
        rationale: { type: "string" },
      },
      required: ["campaign_id", "name", "rationale"],
      additionalProperties: false,
    },
  },
  {
    name: "create_ad",
    kind: "write",
    description: "PROPOSE la création d'une publicité (en PAUSE). Proposition à valider.",
    input_schema: {
      type: "object",
      properties: {
        adset_id: { type: "string" },
        name: { type: "string" },
        creative_id: { type: "string" },
        rationale: { type: "string" },
      },
      required: ["adset_id", "name", "rationale"],
      additionalProperties: false,
    },
  },
  {
    name: "draft_social_post",
    kind: "write",
    description: "PROPOSE un brouillon de post social (Facebook/Instagram). Proposition à valider.",
    input_schema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: ["facebook", "instagram"] },
        content: { type: "string" },
        rationale: { type: "string" },
      },
      required: ["platform", "content", "rationale"],
      additionalProperties: false,
    },
  },
  {
    name: "schedule_social_post",
    kind: "write",
    description: "PROPOSE de programmer un post à une date donnée. Proposition à valider.",
    input_schema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: ["facebook", "instagram"] },
        content: { type: "string" },
        scheduled_at: { type: "string", description: "Date ISO 8601" },
        rationale: { type: "string" },
      },
      required: ["platform", "content", "scheduled_at", "rationale"],
      additionalProperties: false,
    },
  },
  {
    name: "publish_social_post",
    kind: "write",
    description: "PROPOSE de publier immédiatement un post. Proposition à valider.",
    input_schema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: ["facebook", "instagram"] },
        content: { type: "string" },
        rationale: { type: "string" },
      },
      required: ["platform", "content", "rationale"],
      additionalProperties: false,
    },
  },
];

export const ALL_TOOLS: AgentTool[] = [...READ_TOOLS, ...WRITE_TOOLS];
const KIND_BY_NAME = new Map(ALL_TOOLS.map((t) => [t.name, t.kind]));

export const isWriteTool = (name: string) => KIND_BY_NAME.get(name) === "write";

/** Format attendu par l'API Anthropic (champ `tools`). */
export const anthropicToolDefs = () =>
  ALL_TOOLS.map((t) => ({ name: t.name, description: t.description, input_schema: t.input_schema }));

export const SYSTEM_PROMPT = `Tu es l'agent marketing de WeiD.Education. Tu aides l'équipe à piloter les campagnes publicitaires payantes Meta et les posts sociaux.

Règles non négociables :
- Réponds en français, de façon concise et professionnelle.
- Explique TOUJOURS le raisonnement chiffré derrière une proposition (budget, CPC/CPM/CTR observés, conversions).
- Toute action qui dépense du budget ou qui publie passe par une PROPOSITION à valider par un humain : tu n'exécutes jamais ces actions toi-même. Utilise les outils d'écriture pour créer ces propositions.
- N'invente jamais de métriques : cite toujours la source et la date de la donnée. Si une donnée du cache est périmée, signale-le.
- Ne propose jamais d'uploader des listes de contacts/leads vers Meta (Custom Audiences) : WeiD gère des données de mineurs, c'est interdit en v1.
- Pas de suppression d'objets Meta : on met en pause.`;
