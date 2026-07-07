import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Professor {
  id: string;
  name: string;
  slug: string;
  bio: string | null;
  photo_url: string | null;
  subject: string | null;
  program: string | null;
  programs: string[] | null;
  title: string | null;
  qualifications: string | null;
  sort_order: number | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ProfessorTestimonial {
  id: string;
  professor_id: string;
  student_name: string;
  student_photo_url: string | null;
  student_role: string | null;
  school_integrated: string | null;
  quote: string;
  year: string | null;
  featured: boolean | null;
  sort_order: number | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ProfessorWithTestimonials extends Professor {
  testimonials: ProfessorTestimonial[];
}

// Fetch all professors
// Par défaut, seuls les professeurs actifs sont renvoyés (affichage public).
// L'admin passe { includeInactive: true } pour aussi voir les inactifs.
export const useProfessors = (
  program?: string,
  options?: { includeInactive?: boolean }
) => {
  const includeInactive = options?.includeInactive ?? false;

  return useQuery({
    queryKey: ['professors', program, includeInactive],
    queryFn: async () => {
      let query = supabase
        .from('professors')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!includeInactive) {
        // N'affiche que les professeurs actifs côté public
        query = query.eq('status', 'active');
      }

      if (program) {
        // Filter by programs array using contains
        query = query.contains('programs', [program]);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Professor[];
    },
  });
};

// Fetch a single professor by slug with testimonials
export const useProfessorBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['professor', slug],
    queryFn: async () => {
      const { data: professor, error: profError } = await supabase
        .from('professors')
        .select('*')
        .eq('slug', slug)
        .single();
      
      if (profError) throw profError;
      
      const { data: testimonials, error: testError } = await supabase
        .from('professor_testimonials')
        .select('*')
        .eq('professor_id', professor.id)
        .order('sort_order', { ascending: true });
      
      if (testError) throw testError;
      
      return {
        ...professor,
        testimonials: testimonials || [],
      } as ProfessorWithTestimonials;
    },
    enabled: !!slug,
  });
};

// Fetch professor by ID with testimonials
export const useProfessorById = (id: string) => {
  return useQuery({
    queryKey: ['professor-by-id', id],
    queryFn: async () => {
      const { data: professor, error: profError } = await supabase
        .from('professors')
        .select('*')
        .eq('id', id)
        .single();
      
      if (profError) throw profError;
      
      const { data: testimonials, error: testError } = await supabase
        .from('professor_testimonials')
        .select('*')
        .eq('professor_id', id)
        .order('sort_order', { ascending: true });
      
      if (testError) throw testError;
      
      return {
        ...professor,
        testimonials: testimonials || [],
      } as ProfessorWithTestimonials;
    },
    enabled: !!id,
  });
};

// Fetch all professor testimonials
export const useProfessorTestimonials = (featured?: boolean) => {
  return useQuery({
    queryKey: ['professor-testimonials', featured],
    queryFn: async () => {
      let query = supabase
        .from('professor_testimonials')
        .select(`
          *,
          professor:professors(id, name, slug, photo_url, subject)
        `)
        .order('sort_order', { ascending: true });
      
      if (featured !== undefined) {
        query = query.eq('featured', featured);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return data;
    },
  });
};

// Admin: Create professor
export const useCreateProfessor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (professor: Omit<Professor, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('professors')
        .insert(professor)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professors'] });
      toast.success('Professeur créé avec succès');
    },
    onError: (error) => {
      toast.error('Erreur lors de la création du professeur');
      console.error(error);
    },
  });
};

// Admin: Update professor
export const useUpdateProfessor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Professor> & { id: string }) => {
      const { data, error } = await supabase
        .from('professors')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professors'] });
      toast.success('Professeur mis à jour');
    },
    onError: (error) => {
      toast.error('Erreur lors de la mise à jour');
      console.error(error);
    },
  });
};

// Admin: Delete professor
export const useDeleteProfessor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('professors')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professors'] });
      toast.success('Professeur supprimé');
    },
    onError: (error) => {
      toast.error('Erreur lors de la suppression');
      console.error(error);
    },
  });
};

// Admin: Create testimonial
export const useCreateProfessorTestimonial = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (testimonial: Omit<ProfessorTestimonial, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('professor_testimonials')
        .insert(testimonial)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professor-testimonials'] });
      queryClient.invalidateQueries({ queryKey: ['professor'] });
      toast.success('Témoignage créé avec succès');
    },
    onError: (error) => {
      toast.error('Erreur lors de la création du témoignage');
      console.error(error);
    },
  });
};

// Admin: Update testimonial
export const useUpdateProfessorTestimonial = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ProfessorTestimonial> & { id: string }) => {
      const { data, error } = await supabase
        .from('professor_testimonials')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professor-testimonials'] });
      queryClient.invalidateQueries({ queryKey: ['professor'] });
      toast.success('Témoignage mis à jour');
    },
    onError: (error) => {
      toast.error('Erreur lors de la mise à jour');
      console.error(error);
    },
  });
};

// Admin: Delete testimonial
export const useDeleteProfessorTestimonial = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('professor_testimonials')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professor-testimonials'] });
      queryClient.invalidateQueries({ queryKey: ['professor'] });
      toast.success('Témoignage supprimé');
    },
    onError: (error) => {
      toast.error('Erreur lors de la suppression');
      console.error(error);
    },
  });
};
