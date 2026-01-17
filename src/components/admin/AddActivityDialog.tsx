import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  Phone, PhoneIncoming, PhoneOutgoing, Users, 
  MessageSquare, StickyNote, Calendar, Video
} from 'lucide-react';

interface AddActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
}

const activityTypes = [
  { id: 'appel_entrant', label: 'Appel entrant', icon: PhoneIncoming, color: 'bg-green-500' },
  { id: 'appel_sortant', label: 'Appel sortant', icon: PhoneOutgoing, color: 'bg-blue-500' },
  { id: 'reunion', label: 'Réunion', icon: Users, color: 'bg-purple-500' },
  { id: 'visio', label: 'Visioconférence', icon: Video, color: 'bg-indigo-500' },
  { id: 'note', label: 'Note', icon: StickyNote, color: 'bg-amber-500' },
  { id: 'rdv', label: 'Rendez-vous', icon: Calendar, color: 'bg-teal-500' },
  { id: 'message', label: 'Message', icon: MessageSquare, color: 'bg-gray-500' },
];

const AddActivityDialog = ({ open, onOpenChange, contactId }: AddActivityDialogProps) => {
  const [activityType, setActivityType] = useState('');
  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState('');
  const queryClient = useQueryClient();

  const createActivityMutation = useMutation({
    mutationFn: async () => {
      // Create an activity log entry
      const { error: logError } = await supabase
        .from('contact_activity_logs')
        .insert({
          contact_id: contactId,
          action_type: activityType,
          notes: notes || null,
          new_value: outcome || null,
        });
      
      if (logError) throw logError;

      // Also create an interaction record for better tracking
      const { error: interactionError } = await supabase
        .from('interactions')
        .insert({
          contact_id: contactId,
          interaction_type: activityType,
          comments: notes || null,
          needs_expressed: outcome || null,
        });
      
      if (interactionError) throw interactionError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeline-interactions', contactId] });
      queryClient.invalidateQueries({ queryKey: ['timeline-activity-logs', contactId] });
      queryClient.invalidateQueries({ queryKey: ['contact-interactions', contactId] });
      toast.success('Activité ajoutée');
      onOpenChange(false);
      resetForm();
    },
    onError: () => {
      toast.error("Erreur lors de l'ajout de l'activité");
    },
  });

  const resetForm = () => {
    setActivityType('');
    setNotes('');
    setOutcome('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityType) {
      toast.error("Veuillez sélectionner un type d'activité");
      return;
    }
    createActivityMutation.mutate();
  };

  const selectedType = activityTypes.find(t => t.id === activityType);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Nouvelle activité</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Activity Type Selection */}
          <div className="space-y-2">
            <Label>Type d'activité</Label>
            <div className="grid grid-cols-4 gap-2">
              {activityTypes.map((type) => {
                const Icon = type.icon;
                const isSelected = activityType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setActivityType(type.id)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg border transition-all ${
                      isSelected 
                        ? 'border-primary bg-primary/10' 
                        : 'border-border hover:border-primary/50 hover:bg-muted/50'
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-full ${type.color} flex items-center justify-center`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-[10px] text-center font-medium">
                      {type.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Outcome / Result */}
          {activityType && (
            <div className="space-y-2">
              <Label htmlFor="outcome">
                {activityType.includes('appel') ? 'Résultat de l\'appel' : 
                 activityType === 'reunion' || activityType === 'visio' ? 'Compte-rendu' :
                 activityType === 'rdv' ? 'Objet du RDV' : 'Résumé'}
              </Label>
              <Select value={outcome} onValueChange={setOutcome}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  {activityType.includes('appel') && (
                    <>
                      <SelectItem value="repondu">Répondu</SelectItem>
                      <SelectItem value="messagerie">Messagerie</SelectItem>
                      <SelectItem value="pas_de_reponse">Pas de réponse</SelectItem>
                      <SelectItem value="rappeler">À rappeler</SelectItem>
                      <SelectItem value="interesse">Intéressé</SelectItem>
                      <SelectItem value="pas_interesse">Pas intéressé</SelectItem>
                    </>
                  )}
                  {(activityType === 'reunion' || activityType === 'visio' || activityType === 'rdv') && (
                    <>
                      <SelectItem value="planifie">Planifié</SelectItem>
                      <SelectItem value="effectue">Effectué</SelectItem>
                      <SelectItem value="annule">Annulé</SelectItem>
                      <SelectItem value="reporte">Reporté</SelectItem>
                    </>
                  )}
                  {(activityType === 'note' || activityType === 'message') && (
                    <>
                      <SelectItem value="info">Information</SelectItem>
                      <SelectItem value="suivi">Suivi</SelectItem>
                      <SelectItem value="important">Important</SelectItem>
                      <SelectItem value="action_requise">Action requise</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Détails de l'activité..."
              className="min-h-[100px]"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              disabled={!activityType || createActivityMutation.isPending}
            >
              {createActivityMutation.isPending ? 'Ajout...' : 'Ajouter'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddActivityDialog;
