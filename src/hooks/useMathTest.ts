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

// ─── Fetch toutes les versions d'un programme ────────────────────────────────
export const useMathTestVersions = (program: string) => {
  const normalizedProgram = normalizeProgram(program);
  return useQuery({
    queryKey: ['math_test_versions', normalizedProgram],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_config')
        .select('version, is_active')
        .eq('program', normalizedProgram)
        .order('question_number')
        .limit(1000) as any);
      if (error) throw error;
      // Dédupliquer les versions
      const versions = [...new Map((data as any[]).map(r => [r.version, r])).values()];
      versions.sort((a: any, b: any) => a.version - b.version);
      return versions as { version: number; is_active: boolean }[];
    },
    enabled: !!program,
  });
};

// ─── Fetch config (barème) pour une version spécifique ───────────────────────
export const useMathTestConfig = (program: string, version?: number) => {
  const normalizedProgram = normalizeProgram(program);
  return useQuery({
    queryKey: ['math_test_config', normalizedProgram, version ?? 'active'],
    queryFn: async () => {
      let query = supabase
        .from('math_test_config')
        .select('*')
        .eq('program', normalizedProgram)
        .order('question_number') as any;

      if (version !== undefined) {
        query = query.eq('version', version);
      } else {
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as MathTestConfig[];
    },
    enabled: !!program,
  });
};

// ─── Fetch la version active pour un programme ───────────────────────────────
export const useActiveBaremeVersion = (program: string) => {
  const normalizedProgram = normalizeProgram(program);
  return useQuery({
    queryKey: ['math_test_active_version', normalizedProgram],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_config')
        .select('version')
        .eq('program', normalizedProgram)
        .eq('is_active', true)
        .limit(1)
        .single() as any);
      if (error) return 1;
      return (data as any).version as number;
    },
    enabled: !!program,
  });
};

// ─── Sauvegarde en masse du barème (toutes les questions d'une version) ───────
export const useSaveFullBareme = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      configs: Array<
        Partial<MathTestConfig> & {
          program: string;
          question_number: number;
          version: number;
        }
      >
    ) => {
      const normalized = configs.map(c => ({
        ...c,
        program: normalizeProgram(c.program),
      }));
      const { error } = await supabase
        .from('math_test_config')
        .upsert(normalized, {
          onConflict: 'program,version,question_number',
        });
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      if (variables.length > 0) {
        const prog = normalizeProgram(variables[0].program);
        queryClient.invalidateQueries({ queryKey: ['math_test_config', prog] });
        queryClient.invalidateQueries({ queryKey: ['math_test_versions', prog] });
        queryClient.invalidateQueries({ queryKey: ['math_test_active_version', prog] });
      }
      toast.success('Barème sauvegardé avec succès');
    },
    onError: () => toast.error('Erreur lors de la sauvegarde du barème'),
  });
};

// ─── Créer une nouvelle version (duplique la version active) ─────────────────
export const useCreateNewBaremeVersion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      program,
      currentVersion,
    }: {
      program: string;
      currentVersion: number;
    }) => {
      const normalizedProgram = normalizeProgram(program);
      const newVersion = currentVersion + 1;

      // 1. Récupérer la version active actuelle
      const { data: current, error: fetchError } = await supabase
        .from('math_test_config')
        .select('*')
        .eq('program', normalizedProgram)
        .eq('version', currentVersion);
      if (fetchError) throw fetchError;

      // 2. Désactiver toutes les versions existantes
      const { error: deactivateError } = await (supabase
        .from('math_test_config')
        .update({ is_active: false } as any)
        .eq('program', normalizedProgram) as any);
      if (deactivateError) throw deactivateError;

      // 3. Créer la nouvelle version (copie de l'ancienne, is_active = true)
      const newRows = current!.map(({ id, created_at, updated_at, ...rest }) => ({
        ...rest,
        version: newVersion,
        is_active: true,
        // Reset les bonnes réponses pour la nouvelle version
        reponse_correcte: null,
      }));

      const { error: insertError } = await supabase
        .from('math_test_config')
        .insert(newRows);
      if (insertError) throw insertError;

      return newVersion;
    },
    onSuccess: (newVersion, variables) => {
      const prog = normalizeProgram(variables.program);
      queryClient.invalidateQueries({ queryKey: ['math_test_config', prog] });
      queryClient.invalidateQueries({ queryKey: ['math_test_versions', prog] });
      queryClient.invalidateQueries({ queryKey: ['math_test_active_version', prog] });
      toast.success(`Nouvelle version v${newVersion} créée — les anciennes notes sont préservées`);
    },
    onError: () =>
      toast.error('Erreur lors de la création de la nouvelle version'),
  });
};

// ─── Fetch réponses d'un candidat ────────────────────────────────────────────
export const useMathTestReponses = (candidatureId: string) => {
  return useQuery({
    queryKey: ['math_test_reponses', candidatureId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('math_test_reponses')
        .select('*')
        .eq('candidature_id', candidatureId)
        .order('question_number');
      if (error) throw error;
      return data as MathTestReponse[];
    },
    enabled: !!candidatureId,
  });
};

// ─── Sauvegarde en masse des réponses (avec version active) ──────────────────
export const useSaveAllReponses = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      candidature_id,
      reponses,
      bareme_version,
    }: {
      candidature_id: string;
      reponses: Array<{ question_number: number; reponse: MathReponse }>;
      bareme_version: number;
    }) => {
      const rows = reponses.map(r => ({
        candidature_id,
        bareme_version,
        ...r,
      }));
      const { error } = await supabase
        .from('math_test_reponses')
        .upsert(rows, { onConflict: 'candidature_id,question_number' });
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['math_test_reponses', variables.candidature_id],
      });
      queryClient.invalidateQueries({ queryKey: ['math-test-classement'] });
      toast.success('Réponses enregistrées');
    },
    onError: () => toast.error("Erreur lors de l'enregistrement des réponses"),
  });
};

// ─── Calcul du score (utilise la version liée aux réponses du candidat) ───────
export const computeMathScore = (
  config: MathTestConfig[],
  reponses: MathTestReponse[],
  program: string
): MathTestScore => {
  const nbQuestions = getQuestionsCount(program);

  // Version utilisée = celle stockée dans les réponses (ou 1 par défaut)
  const baremeVersion =
    reponses.length > 0 ? (reponses[0].bareme_version ?? 1) : 1;

  // Filtrer la config sur cette version
  const configForVersion = config.filter(c => c.version === baremeVersion);
  const reponsesMap = new Map(reponses.map(r => [r.question_number, r.reponse]));
  const configMap = new Map(configForVersion.map(c => [c.question_number, c]));

  const questions: MathTestQuestionResult[] = [];
  let score_total = 0;
  let score_max = 0;
  let nb_correct = 0;
  let nb_incorrect = 0;
  let nb_vide = 0;
  let nb_non_saisi = 0;

  for (let q = 1; q <= nbQuestions; q++) {
    const cfg = configMap.get(q);
    const reponse_candidat = reponsesMap.has(q) ? reponsesMap.get(q)! : null;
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
      if (!reponsesMap.has(q)) nb_non_saisi++;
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

  return {
    score_total,
    score_max,
    nb_correct,
    nb_incorrect,
    nb_vide,
    nb_non_saisi,
    bareme_version: baremeVersion,
    questions,
  };
};
