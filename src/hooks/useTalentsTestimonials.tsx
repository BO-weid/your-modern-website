import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Images locales pour les témoignages Talents (fallback si pas de photo_url en BDD)
import imadCourse from '@/assets/talents-action/imad-course.jpg';
import melvinVolley from '@/assets/talents-action/melvin-volley.jpg';
import martinKayak from '@/assets/talents-action/martin-kayak.jpg';
import margauxEquitation from '@/assets/talents-action/margaux-equitation.jpg';

// Mapping des images locales par prénom
const localImageMap: Record<string, string> = {
  'Imad': imadCourse,
  'Margaux': margauxEquitation,
  'Melvin': melvinVolley,
  'Martin': martinKayak,
};

export interface TalentsTestimonial {
  id: string;
  author: string;
  quote: string;
  role: string;
  year: string;
  sport: string;
  image: string;
}

export const useTalentsTestimonials = () => {
  return useQuery({
    queryKey: ['talents-testimonials'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('program', 'talents')
        .eq('status', 'active')
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Error fetching talents testimonials:', error);
        throw error;
      }

      // Transformer les données pour correspondre au format attendu
      return (data || []).map((t) => ({
        id: t.id,
        author: t.author_first_name,
        quote: t.quote,
        role: t.role || '',
        year: t.year || '',
        sport: t.school_integrated || '', // On utilise school_integrated pour stocker le sport
        image: t.photo_url || localImageMap[t.author_first_name] || '',
      })) as TalentsTestimonial[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
