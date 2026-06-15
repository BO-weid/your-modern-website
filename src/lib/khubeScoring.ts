import type { Database } from '@/integrations/supabase/types';

export type KhubeCandidate = Database['public']['Tables']['khube_candidates']['Row'];
export type KhubeCoefficient = Database['public']['Tables']['khube_coefficients']['Row'];

/**
 * Les 11 épreuves du concours écrit, avec la colonne de note (table khube_candidates)
 * et la colonne de coefficient (table khube_coefficients) associées.
 * L'ordre reproduit l'onglet « Aide à la décision » de l'Excel.
 */
export interface SubjectDef {
  key: string;
  label: string;
  short: string;
  noteField: keyof KhubeCandidate;
  coefField: keyof KhubeCoefficient;
}

export const SUBJECTS: SubjectDef[] = [
  { key: 'synthese', label: 'Synthèse', short: 'Synthèse', noteField: 'note_synthese', coefField: 'coef_synthese' },
  { key: 'lva', label: 'LVA', short: 'LVA', noteField: 'note_lva', coefField: 'coef_lva' },
  { key: 'lvb', label: 'LVB', short: 'LVB', noteField: 'note_lvb', coefField: 'coef_lvb' },
  { key: 'cg_eml', label: 'CG EML', short: 'CG EML', noteField: 'note_cg_eml', coefField: 'coef_cg_eml' },
  { key: 'cg_essec', label: 'CG ESSEC', short: 'CG ESSEC', noteField: 'note_cg_essec', coefField: 'coef_cg_essec' },
  { key: 'maths1', label: 'Maths I', short: 'Maths I', noteField: 'note_maths1', coefField: 'coef_maths1' },
  { key: 'maths_em', label: 'Maths EM', short: 'Maths EM', noteField: 'note_maths_em', coefField: 'coef_maths_em' },
  { key: 'maths_edhec', label: 'Maths EDHEC', short: 'Maths EDHEC', noteField: 'note_maths_edhec', coefField: 'coef_maths_edhec' },
  { key: 'maths2', label: 'Maths II', short: 'Maths II', noteField: 'note_maths2', coefField: 'coef_maths2' },
  { key: 'esh_escp', label: 'ESH/HGG ESCP', short: 'ESH ESCP', noteField: 'note_esh_escp', coefField: 'coef_esh_escp' },
  { key: 'esh_essec', label: 'ESH/HGG ESSEC', short: 'ESH ESSEC', noteField: 'note_esh_essec', coefField: 'coef_esh_essec' },
];

/** Somme des coefficients d'une grille (sert à calculer le score maximum théorique). */
export function coefSum(coef: KhubeCoefficient): number {
  return SUBJECTS.reduce((acc, s) => acc + Number(coef[s.coefField] ?? 0), 0);
}

/** Score maximum théorique d'une grille (toutes les notes à 20). */
export function maxScore(coef: KhubeCoefficient): number {
  return coefSum(coef) * 20;
}

/**
 * Score pondéré d'un candidat pour une grille donnée.
 * Une note absente compte comme 0 (comportement identique à la fonction SUM de l'Excel).
 */
export function computeScore(candidate: KhubeCandidate, coef: KhubeCoefficient): number {
  return SUBJECTS.reduce((acc, s) => {
    const note = Number(candidate[s.noteField] ?? 0);
    const c = Number(coef[s.coefField] ?? 0);
    return acc + note * c;
  }, 0);
}

/** Un candidat est « notable » s'il a au moins une note saisie (sinon il n'entre pas dans le classement). */
export function hasNotes(candidate: KhubeCandidate): boolean {
  return SUBJECTS.some((s) => candidate[s.noteField] != null);
}

export type PropositionStatus = 'oui' | 'attente' | 'avorte' | 'non' | 'inconnu';

/** Normalise la colonne « Proposition » (offre faite par WeiD) en statut exploitable. */
export function getPropositionStatus(c: KhubeCandidate): PropositionStatus {
  const v = (c.proposition ?? '').trim().toLowerCase();
  if (!v) return 'inconnu';
  if (v.includes('attente')) return 'attente';
  if (v.includes('avort')) return 'avorte';
  if (v.startsWith('oui')) return 'oui';
  if (v.startsWith('non')) return 'non';
  return 'inconnu';
}

export type AcceptationStatus = 'oui' | 'non' | 'autre' | 'inconnu';

/** Normalise la colonne « Acceptation (candidat) ». */
export function getAcceptationStatus(c: KhubeCandidate): AcceptationStatus {
  const v = (c.acceptation ?? '').trim().toLowerCase();
  if (!v) return 'inconnu';
  if (v.startsWith('oui')) return 'oui';
  if (v.startsWith('non')) return 'non';
  return 'autre';
}

/** WeiD a fait une proposition (ferme) à ce candidat. */
export function isProposeParWeid(c: KhubeCandidate): boolean {
  return getPropositionStatus(c) === 'oui';
}

/** Le candidat a accepté et s'est inscrit. */
export function isInscrit(c: KhubeCandidate): boolean {
  return getAcceptationStatus(c) === 'oui';
}

export interface PropositionMeta {
  label: string;
  className: string;
}

export const PROPOSITION_META: Record<PropositionStatus, PropositionMeta> = {
  oui: { label: 'Proposé', className: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  attente: { label: "Liste d'attente", className: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  avorte: { label: 'Process avorté', className: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30' },
  non: { label: 'Non proposé', className: 'bg-red-500/20 text-red-300 border-red-500/30' },
  inconnu: { label: '—', className: 'bg-muted text-muted-foreground border-transparent' },
};

export const ACCEPTATION_META: Record<AcceptationStatus, PropositionMeta> = {
  oui: { label: 'Accepté', className: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  non: { label: 'Décliné', className: 'bg-red-500/20 text-red-300 border-red-500/30' },
  autre: { label: 'Autre', className: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  inconnu: { label: '—', className: 'bg-muted text-muted-foreground border-transparent' },
};

/**
 * Statistiques de comparaison d'un score par rapport à un ensemble de référence (les candidats historiques).
 */
export interface ComparisonStats {
  rang: number; // rang du candidat parmi `population` (1 = meilleur)
  total: number; // taille de la population de référence
  percentile: number; // % de la population avec un score <= au candidat
  nbProposes: number; // nombre de proposés dans la référence
  nbProposesInferieurs: number; // proposés avec un score strictement inférieur
  seuilMinPropose: number | null; // score minimum parmi les proposés
  medianePropose: number | null; // score médian parmi les proposés
  auDessusSeuilPropose: boolean | null; // le score dépasse-t-il le plus faible proposé ?
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Compare un score à une population de référence (typiquement les candidats historiques notés).
 */
export function compareScore(
  score: number,
  population: KhubeCandidate[],
  coef: KhubeCoefficient,
): ComparisonStats {
  const scored = population.filter(hasNotes).map((c) => ({ c, s: computeScore(c, coef) }));
  const total = scored.length;
  const rang = scored.filter((x) => x.s > score).length + 1;
  const nbInferieursOuEgaux = scored.filter((x) => x.s <= score).length;
  const percentile = total > 0 ? Math.round((nbInferieursOuEgaux / total) * 100) : 0;

  const proposes = scored.filter((x) => isProposeParWeid(x.c)).map((x) => x.s);
  const nbProposes = proposes.length;
  const nbProposesInferieurs = proposes.filter((s) => s < score).length;
  const seuilMinPropose = nbProposes > 0 ? Math.min(...proposes) : null;
  const medianePropose = median(proposes);
  const auDessusSeuilPropose = seuilMinPropose != null ? score >= seuilMinPropose : null;

  return {
    rang,
    total,
    percentile,
    nbProposes,
    nbProposesInferieurs,
    seuilMinPropose,
    medianePropose,
    auDessusSeuilPropose,
  };
}

export const fmt = (n: number): string =>
  n.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
