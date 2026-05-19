// src/lib/mathTestEffectiveProgram.ts
//
// Helper partagé : la "filière effective" pour le test de maths est celle de
// l'inscription au test (math_test_inscriptions) si elle existe, sinon celle
// de la candidature. Une inscription est rattachée par candidature_id, ou à
// défaut par email (lowercased).

import { normalizeProgram } from '@/types/mathTest';

export interface MathTestInscriptionLite {
  program: string;
  candidature_id?: string | null;
  email?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

export interface InscriptionsIndex {
  byCandidatureId: Map<string, MathTestInscriptionLite[]>;
  byEmail: Map<string, MathTestInscriptionLite[]>;
}

export const buildInscriptionsIndex = (
  inscriptions: MathTestInscriptionLite[] | null | undefined,
): InscriptionsIndex => {
  const byCandidatureId = new Map<string, MathTestInscriptionLite[]>();
  const byEmail = new Map<string, MathTestInscriptionLite[]>();
  for (const i of inscriptions ?? []) {
    if (i.candidature_id) {
      const arr = byCandidatureId.get(i.candidature_id) || [];
      arr.push(i);
      byCandidatureId.set(i.candidature_id, arr);
    }
    if (i.email) {
      const key = i.email.trim().toLowerCase();
      if (key) {
        const arr = byEmail.get(key) || [];
        arr.push(i);
        byEmail.set(key, arr);
      }
    }
  }
  return { byCandidatureId, byEmail };
};

const pickLatest = (rows: MathTestInscriptionLite[]): MathTestInscriptionLite | null => {
  if (!rows.length) return null;
  return [...rows].sort((a, b) => {
    const at = new Date(a.updated_at ?? a.created_at ?? 0).getTime();
    const bt = new Date(b.updated_at ?? b.created_at ?? 0).getTime();
    return bt - at;
  })[0];
};

/**
 * Renvoie la filière effective pour le test de maths d'une candidature.
 * - Si une inscription liée existe (par id ou email) avec une filière test
 *   (prepa-ecg / prepa-mpsi) différente de la candidature, on bascule.
 * - Sinon, on renvoie la filière de la candidature.
 */
export const resolveEffectiveProgram = (
  candidate: { id: string; program: string; email?: string | null },
  index: InscriptionsIndex,
): string => {
  const candidateProgram = candidate.program;
  const candidateNormalized = normalizeProgram(candidateProgram);

  const matches: MathTestInscriptionLite[] = [
    ...(index.byCandidatureId.get(candidate.id) ?? []),
  ];
  const emailKey = candidate.email?.trim().toLowerCase();
  if (emailKey) {
    matches.push(...(index.byEmail.get(emailKey) ?? []));
  }

  const testCandidates = matches.filter(m => {
    const n = normalizeProgram(m.program);
    return n === 'prepa-ecg' || n === 'prepa-mpsi';
  });

  const latest = pickLatest(testCandidates);
  if (!latest) return candidateProgram;

  const inscriptionNormalized = normalizeProgram(latest.program);

  if (
    (candidateNormalized === 'prepa-ecg' || candidateNormalized === 'prepa-mpsi') &&
    inscriptionNormalized !== candidateNormalized
  ) {
    return latest.program;
  }

  return candidateProgram;
};
