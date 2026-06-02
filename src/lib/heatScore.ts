/**
 * Score de « chaleur » d'un contact pour la liste « Priorité Parcoursup ».
 *
 * Idée : un lead est d'autant plus chaud qu'il a interagi RÉCEMMENT et avec
 * un signal INTENSE. On combine donc :
 *   - un poids d'intensité par type de signal (HEAT_WEIGHTS) ;
 *   - une décroissance temporelle (demi-vie HEAT_HALF_LIFE_DAYS) : un signal
 *     perd la moitié de son poids tous les N jours.
 *
 * Le score total = somme des contributions décroissantes. On le mappe ensuite
 * en bandes 🔥 (Brûlant / Chaud / Tiède / Froid) pour un tri lisible.
 *
 * ⚙️ Tous les réglages « métier » (poids, demi-vie, seuils de bande) sont des
 * constantes en haut de ce fichier — ajustables en une ligne par l'équipe sales.
 */

export type HeatSignalType =
  | 'email_click'
  | 'partial_candidature'
  | 'upcoming_event'
  | 'past_jpo'
  | 'brochure'
  | 'email_open';

/** Poids d'intensité par signal (validés avec l'équipe sales). */
export const HEAT_WEIGHTS: Record<HeatSignalType, number> = {
  email_click: 15, // clic mail récent = « appelle-le maintenant »
  partial_candidature: 12, // candidature commencée non finie
  upcoming_event: 11, // RDV visio / JPO à venir
  past_jpo: 7, // JPO passée sans suite
  brochure: 6, // téléchargement de brochure
  email_open: 4, // ouverture de mail (attention passive)
};

/** Demi-vie en jours : un signal perd la moitié de son poids tous les N jours. */
export const HEAT_HALF_LIFE_DAYS = 5;

export const HEAT_SIGNAL_LABELS: Record<HeatSignalType, string> = {
  email_click: 'Clic mail',
  partial_candidature: 'Candidature commencée',
  upcoming_event: 'RDV / JPO à venir',
  past_jpo: 'JPO passée',
  brochure: 'Téléchargement brochure',
  email_open: 'Ouverture mail',
};

export interface HeatBand {
  level: 0 | 1 | 2 | 3;
  label: string;
  flames: string;
  /** Classes Tailwind pour le badge. */
  color: string;
}

const BANDS: HeatBand[] = [
  { level: 3, label: 'Brûlant', flames: '🔥🔥🔥', color: 'bg-red-500/20 text-red-400 border-red-500/40' },
  { level: 2, label: 'Chaud', flames: '🔥🔥', color: 'bg-orange-500/20 text-orange-400 border-orange-500/40' },
  { level: 1, label: 'Tiède', flames: '🔥', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { level: 0, label: 'Froid', flames: '·', color: 'bg-slate-500/10 text-slate-400 border-slate-500/30' },
];

/** Seuils de score (score >= seuil → bande). Ordre décroissant. */
const BAND_THRESHOLDS: { min: number; band: HeatBand }[] = [
  { min: 12, band: BANDS[0] }, // Brûlant
  { min: 6, band: BANDS[1] }, // Chaud
  { min: 2, band: BANDS[2] }, // Tiède
  { min: -Infinity, band: BANDS[3] }, // Froid
];

export function bandForScore(score: number): HeatBand {
  return (BAND_THRESHOLDS.find((t) => score >= t.min) ?? { band: BANDS[3] }).band;
}

export interface HeatSignalInput {
  type: HeatSignalType;
  /** Date du signal (null = ignoré). Les dates futures (événement à venir) comptent à plein poids. */
  at: Date | null;
}

export interface HeatResult {
  score: number;
  band: HeatBand;
  /** Le signal le plus récent (toutes catégories) — pour la colonne « Dernier signal ». */
  lastSignal: { type: HeatSignalType; at: Date } | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Facteur de décroissance pour un âge donné (en jours). Le futur est plafonné à plein poids. */
function decay(ageDays: number): number {
  const a = Math.max(0, ageDays);
  return Math.pow(0.5, a / HEAT_HALF_LIFE_DAYS);
}

/**
 * Calcule le score de chaleur à partir d'une liste de signaux datés.
 * @param signals signaux du contact
 * @param now date de référence (injectable pour les tests)
 */
export function computeHeatScore(signals: HeatSignalInput[], now: Date = new Date()): HeatResult {
  let score = 0;
  let lastSignal: { type: HeatSignalType; at: Date } | null = null;

  for (const s of signals) {
    if (!s.at) continue;
    const ageDays = (now.getTime() - s.at.getTime()) / DAY_MS;
    score += HEAT_WEIGHTS[s.type] * decay(ageDays);
    if (!lastSignal || s.at.getTime() > lastSignal.at.getTime()) {
      lastSignal = { type: s.type, at: s.at };
    }
  }

  const rounded = Math.round(score);
  return { score: rounded, band: bandForScore(rounded), lastSignal };
}
