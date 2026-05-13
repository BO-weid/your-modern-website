import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ProfessorCandidature {
  id: string;
  program: string;
  status: string | null;
  niveau: string | null;
  majeures: string[] | null;
  specialites: string[] | null;
  profil_type: string | null;
  profil_details: string | null;
  motivation: string | null;
  motivation_weid: string | null;
  bulletins_urls: string[] | null;
  copies_bac_urls: string[] | null;
  cv_url: string | null;
  lettre_motivation_url: string | null;
  test_maths_date: string | null;
  test_maths_passed: boolean | null;
  submitted_at: string | null;
  created_at: string | null;
  // Contact (anonymisé : prénom uniquement)
  contact: {
    first_name: string;
  } | null;
}

/**
 * Récupère les candidatures accessibles au professeur connecté
 * (filtrées par les filières référentes via RLS).
 * Les données de contact sont limitées au prénom uniquement.
 */
export const useProfessorCandidatures = (programFilter?: string) => {
  return useQuery({
    queryKey: ['professor-candidatures', programFilter],
    queryFn: async () => {
      let query = supabase
        .from('candidatures')
        .select(`
          id,
          program,
          status,
          niveau,
          majeures,
          specialites,
          profil_type,
          profil_details,
          motivation,
          motivation_weid,
          bulletins_urls,
          copies_bac_urls,
          cv_url,
          lettre_motivation_url,
          test_maths_date,
          test_maths_passed,
          submitted_at,
          created_at,
          contact:contacts(first_name)
        `)
        .order('created_at', { ascending: false });

      if (programFilter) {
        query = query.eq('program', programFilter);
      }

      const { data, error } = await query;
      if (error) throw new Error(error.message);

      return (data ?? []) as unknown as ProfessorCandidature[];
    },
    staleTime: 60 * 1000,
  });
};

/**
 * Récupère une candidature unique par ID (anonymisée).
 */
export const useProfessorCandidatureById = (id: string | undefined) => {
  return useQuery({
    queryKey: ['professor-candidature', id],
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          id,
          program,
          status,
          niveau,
          majeures,
          specialites,
          profil_type,
          profil_details,
          motivation,
          motivation_weid,
          bulletins_urls,
          copies_bac_urls,
          cv_url,
          lettre_motivation_url,
          test_maths_date,
          test_maths_passed,
          submitted_at,
          created_at,
          contact:contacts(first_name)
        `)
        .eq('id', id)
        .single();

      if (error) throw new Error(error.message);
      return data as unknown as ProfessorCandidature;
    },
    enabled: !!id,
    staleTime: 60 * 1000,
  });
};
