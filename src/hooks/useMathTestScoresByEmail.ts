// src/hooks/useMathTestScoresByEmail.ts
//
// Hook partagé : calcule le score au test de maths de chaque candidat
// (même logique que l'onglet Classement du Test de maths) et l'indexe par
// email en minuscules, pour rattachement depuis d'autres modules admin
// (Gestion des classes…). Si plusieurs candidatures partagent un email,
// on garde le meilleur score.

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { computeMathScore } from '@/hooks/useMathTest';
import { normalizeProgram } from '@/types/mathTest';
import { buildInscriptionsIndex, resolveEffectiveProgram } from '@/lib/mathTestEffectiveProgram';

export interface MathTestScoreSummary {
  score_total: number;
  score_max: number;
  percent: number;
  /** Filière normalisée du test passé */
  program: 'prepa-ecg' | 'prepa-mpsi';
}

// Pagination récursive pour dépasser la limite Supabase de 1000 lignes
const fetchAll = async <T,>(table: string, select: string): Promise<T[]> => {
  const pageSize = 1000;
  const all: T[] = [];
  let from = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const { data, error } = await supabase
      .from(table as any)
      .select(select)
      .range(from, from + pageSize - 1);
    if (error) throw error;
    const chunk = (data || []) as T[];
    all.push(...chunk);
    if (chunk.length < pageSize) break;
    from += pageSize;
  }
  return all;
};

export const useMathTestScoresByEmail = () =>
  useQuery({
    queryKey: ['math-test-scores-by-email'],
    queryFn: async () => {
      const [candidatures, reponses, inscriptions, cfgRes] = await Promise.all([
        fetchAll<any>('candidatures', 'id, program, contacts(id, email)'),
        fetchAll<any>('math_test_reponses', '*'),
        fetchAll<any>('math_test_inscriptions', 'program, candidature_id, email, updated_at, created_at'),
        supabase.from('math_test_config').select('*'),
      ]);
      if (cfgRes.error) throw cfgRes.error;
      const config = cfgRes.data || [];

      const reponsesByCand = new Map<string, any[]>();
      for (const r of reponses) {
        const arr = reponsesByCand.get(r.candidature_id) || [];
        arr.push(r);
        reponsesByCand.set(r.candidature_id, arr);
      }

      const configByProgram = new Map<string, any[]>();
      for (const c of config) {
        const arr = configByProgram.get(c.program) || [];
        arr.push(c);
        configByProgram.set(c.program, arr);
      }

      const inscriptionsIndex = buildInscriptionsIndex(inscriptions as any[]);

      const byEmail = new Map<string, MathTestScoreSummary>();
      for (const cand of candidatures) {
        const email = (cand as any).contacts?.email?.trim().toLowerCase();
        if (!email) continue;

        const effectiveProgram = resolveEffectiveProgram(
          { id: cand.id, program: cand.program, email },
          inscriptionsIndex,
        );
        const norm = normalizeProgram(effectiveProgram);
        if (norm !== 'prepa-ecg' && norm !== 'prepa-mpsi') continue;

        const reps = reponsesByCand.get(cand.id);
        if (!reps || reps.length === 0) continue;

        const cfg = configByProgram.get(norm) || [];
        if (cfg.length === 0) continue;

        const score = computeMathScore(
          cfg,
          reps.sort((a, b) => a.question_number - b.question_number),
          effectiveProgram,
        );
        if (score.score_max <= 0) continue;

        const summary: MathTestScoreSummary = {
          score_total: score.score_total,
          score_max: score.score_max,
          percent: Math.round((score.score_total / score.score_max) * 100),
          program: norm,
        };
        const existing = byEmail.get(email);
        if (!existing || summary.score_total > existing.score_total) {
          byEmail.set(email, summary);
        }
      }
      return byEmail;
    },
    staleTime: 5 * 60 * 1000,
  });

/** Rattache un score par email, tolérant casse et espaces. */
export const mathScoreForEmail = (
  scores: Map<string, MathTestScoreSummary> | undefined,
  email: string | null | undefined,
): MathTestScoreSummary | undefined => {
  const key = email?.trim().toLowerCase();
  if (!key) return undefined;
  return scores?.get(key);
};
