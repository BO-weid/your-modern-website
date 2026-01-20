import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Testimonial {
  id: string;
  author_first_name: string;
  author_last_name: string;
  photo_url: string | null;
  quote: string;
  role: string | null;
  school_integrated: string | null;
  year: string | null;
  category: string;
  program: string | null;
  professor_id: string | null;
  featured: boolean;
  sort_order: number;
  status: string;
  created_at: string;
  updated_at: string;
  // Joined data
  professor?: {
    id: string;
    name: string;
    photo_url: string | null;
    subject?: string | null;
  } | null;
}

export interface TestimonialFilters {
  category?: string;
  program?: string;
  hasProfessor?: boolean;
  featured?: boolean;
  status?: string;
}

export interface CreateTestimonialData {
  author_first_name: string;
  author_last_name: string;
  photo_url?: string | null;
  quote: string;
  role?: string | null;
  school_integrated?: string | null;
  year?: string | null;
  category: string;
  program?: string | null;
  professor_id?: string | null;
  featured?: boolean;
  sort_order?: number;
  status?: string;
}

export interface UpdateTestimonialData extends Partial<CreateTestimonialData> {
  id: string;
}

export const useTestimonials = (filters?: TestimonialFilters) => {
  return useQuery({
    queryKey: ['testimonials', filters],
    queryFn: async () => {
      let query = supabase
        .from('testimonials')
        .select(`
          *,
          professor:professors(id, name, photo_url, subject)
        `)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (filters?.category) {
        query = query.eq('category', filters.category);
      }
      if (filters?.program) {
        query = query.eq('program', filters.program);
      }
      if (filters?.hasProfessor === true) {
        query = query.not('professor_id', 'is', null);
      } else if (filters?.hasProfessor === false) {
        query = query.is('professor_id', null);
      }
      if (filters?.featured !== undefined) {
        query = query.eq('featured', filters.featured);
      }
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching testimonials:', error);
        throw error;
      }

      return data as Testimonial[];
    },
  });
};

export const useTestimonialById = (id: string) => {
  return useQuery({
    queryKey: ['testimonial', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('testimonials')
        .select(`
          *,
          professor:professors(id, name, photo_url)
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching testimonial:', error);
        throw error;
      }

      return data as Testimonial | null;
    },
    enabled: !!id,
  });
};

export const useCreateTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTestimonialData) => {
      const { data: result, error } = await supabase
        .from('testimonials')
        .insert(data)
        .select()
        .single();

      if (error) {
        console.error('Error creating testimonial:', error);
        throw error;
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast.success('Témoignage créé avec succès');
    },
    onError: (error) => {
      console.error('Error creating testimonial:', error);
      toast.error('Erreur lors de la création du témoignage');
    },
  });
};

export const useUpdateTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateTestimonialData) => {
      const { data: result, error } = await supabase
        .from('testimonials')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating testimonial:', error);
        throw error;
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast.success('Témoignage mis à jour avec succès');
    },
    onError: (error) => {
      console.error('Error updating testimonial:', error);
      toast.error('Erreur lors de la mise à jour du témoignage');
    },
  });
};

export const useDeleteTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('testimonials')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting testimonial:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast.success('Témoignage supprimé avec succès');
    },
    onError: (error) => {
      console.error('Error deleting testimonial:', error);
      toast.error('Erreur lors de la suppression du témoignage');
    },
  });
};

export const useUploadTestimonialPhoto = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `photos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('testimonials-photos')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Error uploading photo:', uploadError);
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from('testimonials-photos')
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    },
    onError: (error) => {
      console.error('Error uploading photo:', error);
      toast.error('Erreur lors de l\'upload de la photo');
    },
  });
};

// Hook for public testimonials (used in frontend)
export const usePublicTestimonials = (filters?: Omit<TestimonialFilters, 'status'>) => {
  return useTestimonials({ ...filters, status: 'active' });
};

export const useFeaturedTestimonials = (excludeTalents: boolean = false) => {
  return useQuery({
    queryKey: ['testimonials', 'featured', excludeTalents],
    queryFn: async () => {
      let query = supabase
        .from('testimonials')
        .select(`
          *,
          professor:professors(id, name, photo_url, subject)
        `)
        .eq('featured', true)
        .eq('status', 'active')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (excludeTalents) {
        query = query.neq('program', 'talents');
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching featured testimonials:', error);
        throw error;
      }

      // Reorder to put Adrien Hajeri first
      const testimonials = data as Testimonial[];
      const adrienIndex = testimonials.findIndex(
        t => t.author_first_name === 'Adrien' && t.author_last_name === 'Hajeri'
      );
      
      if (adrienIndex > 0) {
        const [adrien] = testimonials.splice(adrienIndex, 1);
        testimonials.unshift(adrien);
      }

      return testimonials;
    },
  });
};
