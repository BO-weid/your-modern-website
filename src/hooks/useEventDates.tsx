import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface EventDate {
  id: string;
  date_evenement: string;
  event_type: 'jpo' | 'reunion_info';
  description: string | null;
  heure_debut: string | null;
  heure_fin: string | null;
  lieu: string | null;
  program: string | null;
  is_active: boolean | null;
  max_participants: number | null;
  // Computed properties
  label: string;
  typeLabel: string;
}

// Fallback hardcoded dates if database is empty
const fallbackJPODates: EventDate[] = [
  { id: 'jpo-1', date_evenement: '2025-11-29', event_type: 'jpo', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '29 novembre 2025', typeLabel: 'JPO' },
  { id: 'jpo-2', date_evenement: '2026-01-10', event_type: 'jpo', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '10 janvier 2026', typeLabel: 'JPO' },
  { id: 'jpo-3', date_evenement: '2026-03-14', event_type: 'jpo', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '14 mars 2026', typeLabel: 'JPO' },
  { id: 'jpo-4', date_evenement: '2026-05-30', event_type: 'jpo', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '30 mai 2026', typeLabel: 'JPO' },
];

const fallbackReunionDates: EventDate[] = [
  { id: 'reunion-1', date_evenement: '2025-10-14', event_type: 'reunion_info', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '14 octobre 2025', typeLabel: 'Réunion info' },
  { id: 'reunion-2', date_evenement: '2025-12-03', event_type: 'reunion_info', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '3 décembre 2025', typeLabel: 'Réunion info' },
  { id: 'reunion-3', date_evenement: '2026-02-12', event_type: 'reunion_info', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '12 février 2026', typeLabel: 'Réunion info' },
  { id: 'reunion-4', date_evenement: '2026-04-23', event_type: 'reunion_info', description: null, heure_debut: null, heure_fin: null, lieu: null, program: null, is_active: true, max_participants: null, label: '23 avril 2026', typeLabel: 'Réunion info' },
];

const formatDateLabel = (dateStr: string): string => {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  return date.toLocaleDateString('fr-FR', options);
};

const getTypeLabel = (eventType: string): string => {
  switch (eventType) {
    case 'jpo':
      return 'JPO';
    case 'reunion_info':
      return 'Réunion info';
    default:
      return eventType;
  }
};

export const useEventDates = () => {
  return useQuery({
    queryKey: ['event-dates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jpo_dates')
        .select('*')
        .eq('is_active', true)
        .order('date_evenement', { ascending: true });
      
      if (error) {
        console.error('Error fetching event dates:', error);
        // Return fallback data on error
        return {
          all: [...fallbackJPODates, ...fallbackReunionDates].sort((a, b) => 
            a.date_evenement.localeCompare(b.date_evenement)
          ),
          jpo: fallbackJPODates,
          reunions: fallbackReunionDates,
        };
      }

      if (!data || data.length === 0) {
        // Return fallback data if empty
        return {
          all: [...fallbackJPODates, ...fallbackReunionDates].sort((a, b) => 
            a.date_evenement.localeCompare(b.date_evenement)
          ),
          jpo: fallbackJPODates,
          reunions: fallbackReunionDates,
        };
      }

      const events: EventDate[] = data.map(event => ({
        ...event,
        event_type: event.event_type as 'jpo' | 'reunion_info',
        label: formatDateLabel(event.date_evenement),
        typeLabel: getTypeLabel(event.event_type),
      }));

      const jpo = events.filter(e => e.event_type === 'jpo');
      const reunions = events.filter(e => e.event_type === 'reunion_info');

      return {
        all: events,
        jpo,
        reunions,
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export default useEventDates;
