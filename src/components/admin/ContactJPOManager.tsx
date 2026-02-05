import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, CalendarDays } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

interface ContactJPOManagerProps {
  contactId: string;
}

const jpoEventTypes = [
  { value: 'JPO Prépa ECG', label: 'JPO Prépa ECG' },
  { value: 'JPO Prépa MPSI/MP', label: 'JPO Prépa MPSI/MP' },
  { value: 'JPO WeiD School Talents', label: 'JPO WeiD School Talents' },
  { value: 'Réunion info (hybride)', label: 'Réunion d\'information (hybride)' },
  { value: 'Assister cours', label: 'Assister cours' },
];

const ContactJPOManager = ({ contactId }: ContactJPOManagerProps) => {
  const [selectedEventType, setSelectedEventType] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch JPO interactions for this contact
  const { data: jpoInteractions, isLoading } = useQuery({
    queryKey: ['contact-jpo-interactions', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('contact_id', contactId)
        .eq('interaction_type', 'nous_rencontrer')
        .order('event_date', { ascending: false, nullsFirst: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });
  
  // Add JPO interaction
  const addMutation = useMutation({
    mutationFn: async ({ eventType, eventDate }: { eventType: string; eventDate: Date }) => {
      const { error } = await supabase
        .from('interactions')
        .insert({
          contact_id: contactId,
          interaction_type: 'nous_rencontrer',
          event_type: eventType,
          event_date: eventDate.toISOString(),
          submitted_at: new Date().toISOString(),
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-jpo-interactions', contactId] });
      queryClient.invalidateQueries({ queryKey: ['contact-interactions', contactId] });
      toast({ title: 'Inscription JPO ajoutée' });
      setSelectedEventType('');
      setSelectedDate(undefined);
    },
    onError: () => {
      toast({ title: 'Erreur', variant: 'destructive' });
    },
  });
  
  // Delete JPO interaction
  const deleteMutation = useMutation({
    mutationFn: async (interactionId: string) => {
      const { error } = await supabase
        .from('interactions')
        .delete()
        .eq('id', interactionId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-jpo-interactions', contactId] });
      queryClient.invalidateQueries({ queryKey: ['contact-interactions', contactId] });
      toast({ title: 'Inscription JPO supprimée' });
    },
    onError: () => {
      toast({ title: 'Erreur', variant: 'destructive' });
    },
  });
  
  const handleAdd = () => {
    if (!selectedEventType || !selectedDate) return;
    addMutation.mutate({ eventType: selectedEventType, eventDate: selectedDate });
  };
  
  if (isLoading) {
    return <div className="text-muted-foreground text-sm">Chargement...</div>;
  }
  
  return (
    <div className="space-y-4">
      <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
        <CalendarDays className="h-4 w-4" />
        Inscriptions JPO
      </h4>
      
      {/* Existing JPO registrations */}
      {jpoInteractions && jpoInteractions.length > 0 && (
        <div className="space-y-2">
          {jpoInteractions.map((interaction) => (
            <div 
              key={interaction.id} 
              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[hsl(220,20%,18%)]"
            >
              <div className="flex-1">
                <span className="text-sm text-foreground">
                  {interaction.event_type || 'JPO'}
                </span>
                <p className="text-xs text-muted-foreground">
                  {interaction.event_date 
                    ? format(new Date(interaction.event_date), "d MMMM yyyy", { locale: fr })
                    : 'Date non définie'}
                </p>
              </div>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                Inscrit
              </Badge>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => deleteMutation.mutate(interaction.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
      
      {(!jpoInteractions || jpoInteractions.length === 0) && (
        <p className="text-xs text-muted-foreground">Aucune inscription JPO</p>
      )}
      
      {/* Add new JPO */}
      <div className="space-y-2">
        <Select value={selectedEventType} onValueChange={setSelectedEventType}>
          <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
            <SelectValue placeholder="Type d'événement..." />
          </SelectTrigger>
          <SelectContent>
            {jpoEventTypes.map((event) => (
              <SelectItem key={event.value} value={event.value}>
                {event.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="flex-1 justify-start text-left font-normal bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
              >
                <CalendarDays className="mr-2 h-4 w-4" />
                {selectedDate 
                  ? format(selectedDate, "d MMMM yyyy", { locale: fr })
                  : "Sélectionner une date..."}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Button 
            size="icon" 
            onClick={handleAdd} 
            disabled={!selectedEventType || !selectedDate || addMutation.isPending}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ContactJPOManager;

