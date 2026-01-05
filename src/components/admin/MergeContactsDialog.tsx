import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DuplicateGroup {
  key: string;
  type: 'email' | 'phone';
  value: string;
  contacts: any[];
}

interface MergeContactsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  duplicateGroup: DuplicateGroup | null;
}

const MergeContactsDialog = ({ open, onOpenChange, duplicateGroup }: MergeContactsDialogProps) => {
  const [primaryContactId, setPrimaryContactId] = useState<string>('');
  const queryClient = useQueryClient();

  // Set default to oldest contact when dialog opens
  useState(() => {
    if (duplicateGroup?.contacts.length) {
      setPrimaryContactId(duplicateGroup.contacts[0].id);
    }
  });

  const mergeMutation = useMutation({
    mutationFn: async () => {
      if (!duplicateGroup || !primaryContactId) {
        throw new Error('Sélectionnez le contact principal');
      }

      const primaryContact = duplicateGroup.contacts.find(c => c.id === primaryContactId);
      const secondaryContacts = duplicateGroup.contacts.filter(c => c.id !== primaryContactId);

      if (!primaryContact || secondaryContacts.length === 0) {
        throw new Error('Configuration invalide');
      }

      // Merge data from secondary contacts into primary
      const mergedData: Record<string, any> = {};

      // For each field, keep primary value if exists, otherwise take from secondary
      const fieldsToMerge = [
        'phone', 'civilite', 'classe', 'ville', 'code_postal', 
        'lycee_origine', 'date_naissance', 'lv1', 'lv2', 
        'discipline_artistique', 'profil', 'company'
      ];

      fieldsToMerge.forEach(field => {
        if (!primaryContact[field]) {
          for (const secondary of secondaryContacts) {
            if (secondary[field]) {
              mergedData[field] = secondary[field];
              break;
            }
          }
        }
      });

      // Merge arrays (programs_interested, specialites, tags)
      const arrayFields = ['programs_interested', 'specialites', 'tags'];
      arrayFields.forEach(field => {
        const allValues = new Set<string>();
        duplicateGroup.contacts.forEach(c => {
          if (c[field] && Array.isArray(c[field])) {
            c[field].forEach((v: string) => allValues.add(v));
          }
        });
        if (allValues.size > 0) {
          mergedData[field] = Array.from(allValues);
        }
      });

      // Merge notes
      const allNotes = duplicateGroup.contacts
        .map(c => c.notes)
        .filter(Boolean);
      if (allNotes.length > 1) {
        mergedData.notes = allNotes.join('\n---\n');
      }

      // Use earliest first_interaction_at
      const dates = duplicateGroup.contacts
        .map(c => c.first_interaction_at || c.created_at)
        .filter(Boolean)
        .sort();
      if (dates.length > 0) {
        mergedData.first_interaction_at = dates[0];
      }

      // Step 1: Update primary contact with merged data
      if (Object.keys(mergedData).length > 0) {
        const { error: updateError } = await supabase
          .from('contacts')
          .update(mergedData)
          .eq('id', primaryContactId);

        if (updateError) throw updateError;
      }

      // Step 2: Transfer all relations from secondary contacts to primary
      for (const secondary of secondaryContacts) {
        // Transfer interactions
        await supabase
          .from('interactions')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer candidatures
        await supabase
          .from('candidatures')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer parents
        await supabase
          .from('parents')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer email_events
        await supabase
          .from('email_events')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer stage_enrollments
        await supabase
          .from('stage_enrollments')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer contact_stage_interests
        await supabase
          .from('contact_stage_interests')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer brochure_follow_ups
        await supabase
          .from('brochure_follow_ups')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer contact_activity_logs
        await supabase
          .from('contact_activity_logs')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Transfer email_reminders
        await supabase
          .from('email_reminders')
          .update({ contact_id: primaryContactId })
          .eq('contact_id', secondary.id);

        // Log the merge
        await supabase.from('contact_activity_logs').insert({
          contact_id: primaryContactId,
          action_type: 'merge',
          old_value: secondary.email,
          new_value: `Fusionné depuis ${secondary.first_name} ${secondary.last_name}`,
          notes: `Contact ${secondary.id} fusionné`,
        });
      }

      // Step 3: Delete secondary contacts
      for (const secondary of secondaryContacts) {
        const { error: deleteError } = await supabase
          .from('contacts')
          .delete()
          .eq('id', secondary.id);

        if (deleteError) {
          console.error('Error deleting contact:', deleteError);
          // Continue anyway - data has been transferred
        }
      }

      return { primary: primaryContact, merged: secondaryContacts.length };
    },
    onSuccess: (data) => {
      toast.success(`${data.merged} contact(s) fusionné(s) avec succès`);
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['crm-contacts-duplicates'] });
      queryClient.invalidateQueries({ queryKey: ['contact-interactions'] });
      queryClient.invalidateQueries({ queryKey: ['contact-activity-logs'] });
      onOpenChange(false);
    },
    onError: (error) => {
      console.error('Merge error:', error);
      toast.error(`Erreur lors de la fusion : ${error.message}`);
    },
  });

  if (!duplicateGroup) return null;

  const primaryContact = duplicateGroup.contacts.find(c => c.id === primaryContactId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Fusionner les contacts
          </DialogTitle>
          <DialogDescription>
            Sélectionnez le contact principal. Les données des autres contacts seront transférées et les doublons supprimés.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Warning */}
          <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-200">
              <strong>Attention :</strong> Cette action est irréversible. Les contacts secondaires seront supprimés après le transfert de leurs données.
            </div>
          </div>

          {/* Contact selection */}
          <div>
            <Label className="text-sm font-medium mb-3 block">
              Choisir le contact principal :
            </Label>
            <RadioGroup
              value={primaryContactId}
              onValueChange={setPrimaryContactId}
              className="space-y-2"
            >
              <ScrollArea className="max-h-[300px]">
                {duplicateGroup.contacts.map((contact, idx) => (
                  <div
                    key={contact.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      primaryContactId === contact.id
                        ? 'border-primary bg-primary/10'
                        : 'border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,15%)]'
                    }`}
                    onClick={() => setPrimaryContactId(contact.id)}
                  >
                    <RadioGroupItem value={contact.id} id={contact.id} className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Label htmlFor={contact.id} className="font-medium cursor-pointer">
                          {contact.first_name} {contact.last_name}
                        </Label>
                        {idx === 0 && (
                          <Badge className="text-[10px] bg-green-500/20 text-green-400 border-green-500/30">
                            Plus ancien
                          </Badge>
                        )}
                        {primaryContactId === contact.id && (
                          <Badge className="text-[10px] bg-primary/20 text-primary border-primary/30">
                            Principal
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {contact.email}
                        {contact.phone && ` • ${contact.phone}`}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-2">
                        <span>Créé: {format(new Date(contact.created_at), 'dd/MM/yyyy', { locale: fr })}</span>
                        {contact.source && <span>• Source: {contact.source}</span>}
                        {contact.status && <span>• Statut: {contact.status}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </ScrollArea>
            </RadioGroup>
          </div>

          {/* Preview */}
          {primaryContact && (
            <div className="p-3 bg-[hsl(220,20%,14%)] rounded-lg">
              <div className="flex items-center gap-2 text-sm font-medium mb-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                Résultat de la fusion :
              </div>
              <div className="text-sm text-muted-foreground">
                <p>
                  <strong>{primaryContact.first_name} {primaryContact.last_name}</strong> sera conservé avec :
                </p>
                <ul className="mt-1 space-y-1 ml-4">
                  <li className="flex items-center gap-2">
                    <ArrowRight className="h-3 w-3" />
                    Toutes les interactions des {duplicateGroup.contacts.length} contacts
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="h-3 w-3" />
                    Candidatures, inscriptions stages, emails fusionnés
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="h-3 w-3" />
                    Données manquantes complétées par les autres contacts
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            onClick={() => mergeMutation.mutate()}
            disabled={!primaryContactId || mergeMutation.isPending}
            className="bg-primary hover:bg-primary/90"
          >
            {mergeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Fusion en cours...
              </>
            ) : (
              `Fusionner ${duplicateGroup.contacts.length} contacts`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MergeContactsDialog;
