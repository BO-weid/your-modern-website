// src/hooks/useMathTest.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  MathTestConfig,
  MathTestReponse,
  MathTestScore,
  MathTestQuestionResult,
  MathReponse,
  normalizeProgram,
  getQuestionsCount,
} from '@/types/mathTest';
import { toast } from 'sonner';

// ─── Fetch config (barème + bonnes réponses) pour un programme ───────────────
export const useMathTestConfig = (program: string) => {
  const normalizedProgram = normalizeProgram(program);
  return useQuery({
    queryKey: ['math_test_config', normalizedProgram],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_config' as any)
        .select('*')
        .eq('program', normalizedProgram)
        .order('question_number') as any);
      if (error) throw error;
      return data as MathTestConfig[];
    },
    enabled: !!program,
  });
};

// ─── Upsert config (barème + bonne réponse) pour une question ────────────────
export const useUpsertMathTestConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (config: Partial<MathTestConfig> & { program: string; question_number: number }) => {
      const { data, error } = await (supabase
        .from('math_test_config' as any)
        .upsert(
          { ...config, program: normalizeProgram(config.program) } as any,
          { onConflict: 'program,question_number' }
        )
        .select()
        .single() as any);
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['math_test_config', normalizeProgram(variables.program)] });
    },
    onError: () => toast.error('Erreur lors de la sauvegarde du barème'),
  });
};

// ─── Sauvegarde en masse du barème (toutes les questions d'un programme) ──────
export const useSaveFullBareme = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (configs: Array<Partial<MathTestConfig> & { program: string; question_number: number }>) => {
      const normalized = configs.map(c => ({ ...c, program: normalizeProgram(c.program) }));
      const { error } = await (supabase
        .from('math_test_config' as any)
        .upsert(normalized as any, { onConflict: 'program,question_number' }) as any);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      if (variables.length > 0) {
        queryClient.invalidateQueries({ queryKey: ['math_test_config', normalizeProgram(variables[0].program)] });
      }
      toast.success('Barème sauvegardé avec succès');
    },
    onError: () => toast.error('Erreur lors de la sauvegarde du barème'),
  });
};

// ─── Fetch réponses d'un candidat ────────────────────────────────────────────
export const useMathTestReponses = (candidatureId: string) => {
  return useQuery({
    queryKey: ['math_test_reponses', candidatureId],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_reponses' as any)
        .select('*')
        .eq('candidature_id', candidatureId)
        .order('question_number') as any);
      if (error) throw error;
      return data as MathTestReponse[];
    },
    enabled: !!candidatureId,
  });
};

// ─── Upsert réponse unique ────────────────────────────────────────────────────
export const useUpsertReponse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      candidature_id,
      question_number,
      reponse,
    }: {
      candidature_id: string;
      question_number: number;
      reponse: MathReponse;
    }) => {
      const { error } = await (supabase
        .from('math_test_reponses' as any)
        .upsert({ candidature_id, question_number, reponse } as any, { onConflict: 'candidature_id,question_number' }) as any);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['math_test_reponses', variables.candidature_id] });
    },
  });
};

// ─── Sauvegarde en masse des réponses ─────────────────────────────────────────
export const useSaveAllReponses = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      candidature_id,
      reponses,
    }: {
      candidature_id: string;
      reponses: Array<{ question_number: number; reponse: MathReponse }>;
    }) => {
      const rows = reponses.map(r => ({ candidature_id, ...r }));
      const { error } = await (supabase
        .from('math_test_reponses' as any)
        .upsert(rows as any, { onConflict: 'candidature_id,question_number' }) as any);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['math_test_reponses', variables.candidature_id] });
      toast.success('Réponses enregistrées');
    },
    onError: () => toast.error('Erreur lors de l\'enregistrement des réponses'),
  });
};

// ─── Calcul du score (côté client, à partir des deux datasets) ───────────────
export const computeMathScore = (
  config: MathTestConfig[],
  reponses: MathTestReponse[],
  program: string
): MathTestScore => {
  const nbQuestions = getQuestionsCount(program);
  const reponsesMap = new Map(reponses.map(r => [r.question_number, r.reponse]));
  const configMap = new Map(config.map(c => [c.question_number, c]));

  const questions: MathTestQuestionResult[] = [];
  let score_total = 0;
  let score_max = 0;
  let nb_correct = 0;
  let nb_incorrect = 0;
  let nb_vide = 0;
  let nb_non_saisi = 0;

  for (let q = 1; q <= nbQuestions; q++) {
    const cfg = configMap.get(q);
    const reponse_candidat = reponsesMap.get(q) ?? null;
    const reponse_correcte = cfg?.reponse_correcte ?? null;

    if (!cfg || !reponse_correcte) {
      questions.push({
        question_number: q,
        reponse_candidat,
        reponse_correcte: null,
        statut: 'non_configure',
        points: 0,
        pts_correct: cfg?.pts_correct ?? 3,
        pts_incorrect: cfg?.pts_incorrect ?? -1,
        pts_vide: cfg?.pts_vide ?? 0,
      });
      if (reponse_candidat === undefined) nb_non_saisi++;
      continue;
    }

    score_max += cfg.pts_correct;
    let statut: MathTestQuestionResult['statut'];
    let points: number;

    if (reponse_candidat === null || reponse_candidat === undefined) {
      statut = 'vide';
      points = cfg.pts_vide;
      nb_vide++;
    } else if (reponse_candidat === reponse_correcte) {
      statut = 'correct';
      points = cfg.pts_correct;
      nb_correct++;
    } else {
      statut = 'incorrect';
      points = cfg.pts_incorrect;
      nb_incorrect++;
    }

    score_total += points;
    questions.push({
      question_number: q,
      reponse_candidat,
      reponse_correcte,
      statut,
      points,
      pts_correct: cfg.pts_correct,
      pts_incorrect: cfg.pts_incorrect,
      pts_vide: cfg.pts_vide,
    });
  }

  return { score_total, score_max, nb_correct, nb_incorrect, nb_vide, nb_non_saisi, questions };
};
