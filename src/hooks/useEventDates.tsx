import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface EventDate {
  id: string;
  date_evenement: string;
  event_type: 'jpo' | 'reunion_info' | 'webinaire';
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
  time: string;
}

// Fallback hardcoded dates if database is empty
const fallbackJPODates: EventDate[] = [
  { id: 'jpo-1', date_evenement: '2025-11-29', event_type: 'jpo', description: null, heure_debut: '14:30', heure_fin: '17:00', lieu: null, program: null, is_active: true, max_participants: null, label: '29 novembre 2025', typeLabel: 'JPO', time: '14h30 - 17h' },
  { id: 'jpo-2', date_evenement: '2026-01-10', event_type: 'jpo', description: null, heure_debut: '14:30', heure_fin: '17:00', lieu: null, program: null, is_active: true, max_participants: null, label: '10 janvier 2026', typeLabel: 'JPO', time: '14h30 - 17h' },
  { id: 'jpo-3', date_evenement: '2026-03-14', event_type: 'jpo', description: null, heure_debut: '14:30', heure_fin: '17:00', lieu: null, program: null, is_active: true, max_participants: null, label: '14 mars 2026', typeLabel: 'JPO', time: '14h30 - 17h' },
  { id: 'jpo-4', date_evenement: '2026-05-30', event_type: 'jpo', description: null, heure_debut: '14:30', heure_fin: '17:00', lieu: null, program: null, is_active: true, max_participants: null, label: '30 mai 2026', typeLabel: 'JPO', time: '14h30 - 17h' },
];

const fallbackReunionDates: EventDate[] = [
  { id: 'reunion-1', date_evenement: '2025-10-14', event_type: 'reunion_info', description: null, heure_debut: '18:30', heure_fin: '19:30', lieu: null, program: null, is_active: true, max_participants: null, label: '14 octobre 2025', typeLabel: 'Réunion info', time: '18h30 - 19h30' },
  { id: 'reunion-2', date_evenement: '2025-12-03', event_type: 'reunion_info', description: null, heure_debut: '18:30', heure_fin: '19:30', lieu: null, program: null, is_active: true, max_participants: null, label: '3 décembre 2025', typeLabel: 'Réunion info', time: '18h30 - 19h30' },
  { id: 'reunion-3', date_evenement: '2026-02-12', event_type: 'reunion_info', description: null, heure_debut: '18:30', heure_fin: '19:30', lieu: null, program: null, is_active: true, max_participants: null, label: '12 février 2026', typeLabel: 'Réunion info', time: '18h30 - 19h30' },
  { id: 'reunion-4', date_evenement: '2026-04-23', event_type: 'reunion_info', description: null, heure_debut: '18:30', heure_fin: '19:30', lieu: null, program: null, is_active: true, max_participants: null, label: '23 avril 2026', typeLabel: 'Réunion info', time: '18h30 - 19h30' },
];

const fallbackWebinaireDates: EventDate[] = [
  { id: 'webinaire-1', date_evenement: '2025-02-15', event_type: 'webinaire', description: null, heure_debut: '14:00', heure_fin: '15:00', lieu: null, program: 'school-talents', is_active: true, max_participants: null, label: '15 février 2025', typeLabel: 'Réunion info en ligne', time: '14h - 15h' },
  { id: 'webinaire-2', date_evenement: '2025-03-08', event_type: 'webinaire', description: null, heure_debut: '14:00', heure_fin: '15:00', lieu: null, program: 'school-talents', is_active: true, max_participants: null, label: '8 mars 2025', typeLabel: 'Réunion info en ligne', time: '14h - 15h' },
];

const formatDateLabel = (dateStr: string): string => {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const formatted = date.toLocaleDateString('fr-FR', options);
  // Capitalize first letter
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const formatTime = (heureDebut: string | null, heureFin: string | null): string => {
  if (!heureDebut || !heureFin) return '';
  
  const formatHeure = (h: string) => {
    if (!h) return '';
    
    // If already in "14h30" format, return as-is
    if (h.includes('h')) return h;
    
    // Convert "14:30" format to "14h30"
    if (h.includes(':')) {
      const parts = h.split(':');
      const hours = parts[0] || '0';
      const minutes = parts[1] || '00';
      return minutes === '00' ? `${parseInt(hours)}h` : `${parseInt(hours)}h${minutes}`;
    }
    
    return h;
  };
  
  return `${formatHeure(heureDebut)} - ${formatHeure(heureFin)}`;
};

const getTypeLabel = (eventType: string): string => {
  switch (eventType) {
    case 'jpo':
      return 'JPO';
    case 'reunion_info':
      return 'Réunion info';
    case 'webinaire':
      return 'Réunion info en ligne';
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
          all: [...fallbackJPODates, ...fallbackReunionDates, ...fallbackWebinaireDates].sort((a, b) => 
            a.date_evenement.localeCompare(b.date_evenement)
          ),
          jpo: fallbackJPODates,
          reunions: fallbackReunionDates,
          webinaires: fallbackWebinaireDates,
        };
      }

      if (!data || data.length === 0) {
        // Return fallback data if empty
        return {
          all: [...fallbackJPODates, ...fallbackReunionDates, ...fallbackWebinaireDates].sort((a, b) => 
            a.date_evenement.localeCompare(b.date_evenement)
          ),
          jpo: fallbackJPODates,
          reunions: fallbackReunionDates,
          webinaires: fallbackWebinaireDates,
        };
      }

      const events: EventDate[] = data.map(event => ({
        ...event,
        event_type: event.event_type as 'jpo' | 'reunion_info' | 'webinaire',
        label: formatDateLabel(event.date_evenement),
        typeLabel: getTypeLabel(event.event_type),
        time: formatTime(event.heure_debut, event.heure_fin),
      }));

      const jpo = events.filter(e => e.event_type === 'jpo');
      const reunions = events.filter(e => e.event_type === 'reunion_info');
      const webinaires = events.filter(e => e.event_type === 'webinaire');

      return {
        all: events,
        jpo,
        reunions,
        webinaires,
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export default useEventDates;
