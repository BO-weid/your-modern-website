// src/types/mathTest.ts

export type MathTestProgram = 'prepa-ecg' | 'prepa-mpsi' | string;
export type MathReponse = 'A' | 'B' | 'C' | 'D' | 'E' | null;

export interface MathTestConfig {
  id: string;
  program: MathTestProgram;
  version: number;
  is_active: boolean;
  question_number: number;
  reponse_correcte: MathReponse;
  pts_correct: number;
  pts_incorrect: number;
  pts_vide: number;
  created_at: string;
  updated_at: string;
}

export interface MathTestReponse {
  id: string;
  candidature_id: string;
  question_number: number;
  reponse: MathReponse;
  bareme_version: number;
  created_at: string;
  updated_at: string;
}

export interface MathTestQuestionResult {
  question_number: number;
  reponse_candidat: MathReponse;
  reponse_correcte: MathReponse;
  statut: 'correct' | 'incorrect' | 'vide' | 'non_configure';
  points: number;
  pts_correct: number;
  pts_incorrect: number;
  pts_vide: number;
}

export interface MathTestScore {
  score_total: number;
  score_max: number;
  nb_correct: number;
  nb_incorrect: number;
  nb_vide: number;
  nb_non_saisi: number;
  bareme_version: number;
  questions: MathTestQuestionResult[];
}

export const QUESTIONS_PAR_PROGRAMME: Record<string, number> = {
  'prepa-ecg': 50,
  'prepa-mpsi': 55,
  'WeiD Prépa ECG': 50,
  'WeiD Prépa MPSI/MP2I': 55,
  'WeiD Prépa PCSI': 55,
  'school-talents': 50,
};

export const getQuestionsCount = (program: string): number =>
  QUESTIONS_PAR_PROGRAMME[normalizeProgram(program)] ?? QUESTIONS_PAR_PROGRAMME[program] ?? 50;

export const normalizeProgram = (program: string): string => {
  if (program.toLowerCase().includes('ecg')) return 'prepa-ecg';
  if (
    program.toLowerCase().includes('mpsi') ||
    program.toLowerCase().includes('mp2i') ||
    program.toLowerCase().includes('pcsi')
  )
    return 'prepa-mpsi';
  return program;
};
