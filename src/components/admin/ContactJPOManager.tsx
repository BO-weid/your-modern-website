import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Plus, CalendarPlus, Users } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ContactJPOManagerProps {
  contactId: string;
}

const ContactJPOManager = ({ contactId }: ContactJPOManagerProps) => {
  const [selectedJpoId, setSelectedJpoId] = useState<string>('');
  const [sendEmail, setSendEmail] = useState<boolean>(true);
  const [nbPersonnes, setNbPersonnes] = useState<number>(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: jpoDates } = useQuery({
    queryKey: ['jpo-dates-upcoming-manager'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jpo_dates')
        .select('id, date_evenement, event_type, heure_debut, heure_fin, lieu, description')
        .eq('event_type', 'jpo')
        .eq('is_active', true)
        .gte('date_evenement', new Date().toISOString().slice(0, 10))
        .order('date_evenement', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (jpoDateId: string) => {
      const jpo = jpoDates?.find((j) => j.id === jpoDateId);
      if (!jpo) throw new Error('JPO introuvable');

      // 1. Insert interaction
      const { error: intErr } = await supabase.from('interactions').insert({
        contact_id: contactId,
        interaction_type: 'jpo',
        event_type: 'portes-ouvertes',
        event_date: jpo.date_evenement,
        form_source: 'admin_manual',
        program: 'prepa-ecg',
        call_confirmed: false,
        no_response: false,
        comments: `Inscription manuelle (CRM) — ${nbPersonnes} personne${nbPersonnes > 1 ? 's' : ''}`,
        submitted_at: new Date().toISOString(),
      });
      if (intErr) throw intErr;

      const dateLabel = format(new Date(jpo.date_evenement), 'd MMMM yyyy', { locale: fr });

      // 2. Log activity
      const { error: logErr } = await supabase.from('contact_activity_logs').insert({
        contact_id: contactId,
        action_type: 'jpo_manual_registration',
        notes: `Inscrit à la JPO du ${dateLabel} manuellement${sendEmail ? ' (mail de confirmation envoyé)' : ' (sans mail)'}`,
        metadata: { jpo_date_id: jpo.id, event_date: jpo.date_evenement, email_sent: sendEmail, nb_personnes: nbPersonnes },
      });
      if (logErr) throw logErr;

      // 3. Optionally send confirmation email
      if (sendEmail) {
        const { data: contact, error: cErr } = await supabase
          .from('contacts')
          .select('first_name, last_name, email, civilite')
          .eq('id', contactId)
          .single();
        if (cErr) throw cErr;
        if (!contact?.email) {
          throw new Error("Le contact n'a pas d'email — inscription créée mais mail non envoyé.");
        }

        const { error: mailErr } = await supabase.functions.invoke('send-jpo-confirmation', {
          body: {
            civilite: contact.civilite || '',
            prenom: contact.first_name || '',
            nom: contact.last_name || '',
            email: contact.email,
            date_jpo: jpo.date_evenement,
            programme: 'prepa-ecg',
            nombre_personnes: String(nbPersonnes),
            contact_id: contactId,
          },
        });
        if (mailErr) throw new Error(`Inscription créée mais erreur envoi mail: ${mailErr.message}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-interactions', contactId] });
      queryClient.invalidateQueries({ queryKey: ['contact-activity', contactId] });
      queryClient.invalidateQueries({ queryKey: ['contact-activity-logs', contactId] });
      toast({ title: sendEmail ? 'Inscription JPO ajoutée + mail envoyé' : 'Inscription JPO ajoutée' });
      setSelectedJpoId('');
    },
    onError: (e: any) => {
      toast({ title: 'Erreur', description: e?.message || 'Impossible d\'inscrire', variant: 'destructive' });
    },
  });

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <CalendarPlus className="h-3 w-3" />
        Inscrire à une JPO à venir
      </p>
      <div className="flex items-center gap-2">
        <Select value={selectedJpoId} onValueChange={setSelectedJpoId}>
          <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] h-8 text-xs">
            <SelectValue placeholder="Choisir une JPO..." />
          </SelectTrigger>
          <SelectContent>
            {(jpoDates || []).length === 0 && (
              <SelectItem value="__none__" disabled>
                Aucune JPO à venir
              </SelectItem>
            )}
            {jpoDates?.map((j) => (
              <SelectItem key={j.id} value={j.id}>
                {format(new Date(j.date_evenement), "EEEE d MMMM yyyy", { locale: fr })}
                {j.heure_debut ? ` — ${j.heure_debut}` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => selectedJpoId && addMutation.mutate(selectedJpoId)}
          disabled={!selectedJpoId || addMutation.isPending}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Users className="h-3 w-3" />
        <span>Nombre de personnes&nbsp;:</span>
        <Input
          type="number"
          min={1}
          max={20}
          value={nbPersonnes}
          onChange={(e) => setNbPersonnes(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
          className="h-7 w-16 text-xs bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
        />
      </div>
      <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
        <Checkbox
          checked={sendEmail}
          onCheckedChange={(v) => setSendEmail(v === true)}
        />
        Envoyer le mail de confirmation au lead
      </label>
    </div>
  );
};

export default ContactJPOManager;
