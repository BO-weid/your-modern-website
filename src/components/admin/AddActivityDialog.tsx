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
import { Checkbox } from '@/components/ui/checkbox';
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
  MessageSquare, StickyNote, Calendar, Video, Mail, Loader2
} from 'lucide-react';

interface AddActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  contactEmail?: string;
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

const programOptions = [
  { value: 'prepa-ecg', label: 'Prépa ECG' },
  { value: 'prepa-scientifique', label: 'Prépa Scientifique' },
  { value: 'school-talents', label: 'WeiD School Talents' },
];

const AddActivityDialog = ({ open, onOpenChange, contactId, contactEmail }: AddActivityDialogProps) => {
  const [activityType, setActivityType] = useState('');
  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState('');
  const [sendFollowUp, setSendFollowUp] = useState(false);
  const [followUpProgram, setFollowUpProgram] = useState('prepa-ecg');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const queryClient = useQueryClient();

  const isCallType = activityType.includes('appel');
  const isAnswered = outcome === 'repondu' || outcome === 'interesse';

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

      // Send follow-up email if requested
      if (sendFollowUp && isCallType && isAnswered) {
        setIsSendingEmail(true);
        try {
          const { error: emailError } = await supabase.functions.invoke('send-post-call-email', {
            body: {
              contactId,
              program: followUpProgram,
            },
          });
          if (emailError) {
            console.error('Error sending follow-up email:', emailError);
            toast.error("L'activité a été ajoutée mais l'email n'a pas pu être envoyé");
          } else {
            toast.success('Activité ajoutée et email récapitulatif envoyé');
          }
        } catch (err) {
          console.error('Error sending follow-up email:', err);
          toast.error("L'activité a été ajoutée mais l'email n'a pas pu être envoyé");
        } finally {
          setIsSendingEmail(false);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeline-interactions'] });
      queryClient.invalidateQueries({ queryKey: ['timeline-activity-logs', contactId] });
      queryClient.invalidateQueries({ queryKey: ['contact-interactions', contactId] });
      queryClient.invalidateQueries({ queryKey: ['contact-email-events', contactId] });
      // La fiche candidat agrège les interactions de tous les contacts partageant
      // l'email — invalidation large pour qu'elle se rafraîchisse aussi.
      queryClient.invalidateQueries({ queryKey: ['candidature-interactions'] });
      if (!sendFollowUp || !isCallType || !isAnswered) {
        toast.success('Activité ajoutée');
      }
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
    setSendFollowUp(false);
    setFollowUpProgram('prepa-ecg');
    setIsSendingEmail(false);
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
                    onClick={() => {
                      setActivityType(type.id);
                      if (!type.id.includes('appel')) {
                        setSendFollowUp(false);
                      }
                    }}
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

          {/* Follow-up email option — shown only for calls with "repondu" or "interesse" */}
          {isCallType && isAnswered && contactEmail && (
            <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="sendFollowUp"
                  checked={sendFollowUp}
                  onCheckedChange={(checked) => setSendFollowUp(checked === true)}
                />
                <div className="space-y-1">
                  <label htmlFor="sendFollowUp" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                    <Mail className="h-4 w-4 text-blue-500" />
                    Envoyer un email récapitulatif
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Brochure + prise de RDV + lien candidature → {contactEmail}
                  </p>
                </div>
              </div>
              {sendFollowUp && (
                <div className="pl-7">
                  <Label className="text-xs text-muted-foreground">Programme concerné</Label>
                  <Select value={followUpProgram} onValueChange={setFollowUpProgram}>
                    <SelectTrigger className="mt-1 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {programOptions.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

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
              disabled={!activityType || createActivityMutation.isPending || isSendingEmail}
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Envoi de l'email...
                </>
              ) : createActivityMutation.isPending ? (
                'Ajout...'
              ) : sendFollowUp ? (
                'Ajouter et envoyer l\'email'
              ) : (
                'Ajouter'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddActivityDialog;
