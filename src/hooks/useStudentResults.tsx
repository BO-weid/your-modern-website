import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface StudentGrade {
  id: string;
  subject: string;
  value: string;
  is_progression: boolean;
  sort_order: number;
}

export interface StudentResult {
  id: string;
  student_name: string;
  photo_url: string | null;
  year: string;
  student_type: 'carre' | 'khube';
  school_integrated: string;
  before_description: string | null;
  after_description: string | null;
  detail: string | null;
  featured: boolean;
  sort_order: number;
  grades: StudentGrade[];
}

export const useStudentResults = (type?: 'carre' | 'khube', featuredOnly?: boolean) => {
  return useQuery({
    queryKey: ['student-results', type, featuredOnly],
    queryFn: async () => {
      let query = supabase
        .from('student_results')
        .select(`
          id,
          student_name,
          photo_url,
          year,
          student_type,
          school_integrated,
          before_description,
          after_description,
          detail,
          featured,
          sort_order,
          student_result_grades (
            id,
            subject,
            value,
            is_progression,
            sort_order
          )
        `)
        .eq('status', 'active')
        .order('sort_order', { ascending: true });

      if (type) {
        query = query.eq('student_type', type);
      }

      if (featuredOnly) {
        query = query.eq('featured', true);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Transform the data to match our interface
      return (data || []).map((student) => ({
        ...student,
        student_type: student.student_type as 'carre' | 'khube',
        grades: (student.student_result_grades || [])
          .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
          .map((grade) => ({
            id: grade.id,
            subject: grade.subject,
            value: grade.value,
            is_progression: grade.is_progression,
            sort_order: grade.sort_order || 0,
          })),
      })) as StudentResult[];
    },
  });
};

export const useCarreResults = (featuredOnly = true) => {
  return useStudentResults('carre', featuredOnly);
};

export const useKhubeResults = (featuredOnly = false) => {
  return useStudentResults('khube', featuredOnly);
};

export const useAllResults = () => {
  return useStudentResults(undefined, false);
};
