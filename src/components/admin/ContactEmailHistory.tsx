import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Mail, Eye, MousePointer, AlertTriangle, CheckCircle, Send, Clock } from 'lucide-react';

interface ContactEmailHistoryProps {
  contactId: string;
}

const statusConfig: Record<string, { icon: any; label: string; color: string }> = {
  sent: { icon: Clock, label: 'Envoyé', color: 'text-blue-400 bg-blue-500/10' },
  delivered: { icon: CheckCircle, label: 'Délivré', color: 'text-green-400 bg-green-500/10' },
  opened: { icon: Eye, label: 'Ouvert', color: 'text-purple-400 bg-purple-500/10' },
  clicked: { icon: MousePointer, label: 'Cliqué', color: 'text-indigo-400 bg-indigo-500/10' },
  bounced: { icon: AlertTriangle, label: 'Rebondi', color: 'text-red-400 bg-red-500/10' },
};

const emailTypeLabels: Record<string, string> = {
  brochure: 'Brochure',
  jpo: 'JPO',
  stage: 'Stage',
  candidature: 'Candidature',
  brochure_reminder: 'Relance Brochure',
  jpo_reminder: 'Relance JPO',
  stage_reminder: 'Relance Stage',
  brochure_reminder_manual: 'Relance Brochure (Manuel)',
  jpo_reminder_manual: 'Relance JPO (Manuel)',
  stage_reminder_manual: 'Relance Stage (Manuel)',
};

const ContactEmailHistory = ({ contactId }: ContactEmailHistoryProps) => {
  const queryClient = useQueryClient();
  
  // Fetch email events for this contact
  const { data: emailEvents, isLoading } = useQuery({
    queryKey: ['contact-email-events', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });
  
  // Send manual reminder mutation
  const sendReminderMutation = useMutation({
    mutationFn: async (emailEventId: string) => {
      const { data, error } = await supabase.functions.invoke('send-manual-reminder', {
        body: { emailEventId },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Relance envoyée');
      queryClient.invalidateQueries({ queryKey: ['contact-email-events', contactId] });
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const getStatusBadge = (status: string | null) => {
    const config = statusConfig[status || 'sent'] || statusConfig.sent;
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={`${config.color} gap-1 text-xs`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };
  
  if (isLoading) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        Chargement des emails...
      </div>
    );
  }
  
  if (!emailEvents || emailEvents.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>Aucun email envoyé</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
        <Mail className="h-4 w-4" />
        Historique des emails ({emailEvents.length})
      </h4>
      
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
        {emailEvents.map((email) => (
          <div key={email.id} className="p-3 rounded-lg bg-[hsl(220,20%,14%)] space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="bg-primary/10 text-primary text-xs">
                    {emailTypeLabels[email.email_type] || email.email_type}
                  </Badge>
                  {getStatusBadge(email.status)}
                </div>
                <p className="text-sm text-foreground mt-1 truncate">{email.subject}</p>
              </div>
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => sendReminderMutation.mutate(email.id)}
                      disabled={email.status === 'bounced' || sendReminderMutation.isPending}
                    >
                      <Send className="h-3 w-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Relancer</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>{format(new Date(email.sent_at || email.created_at), "d MMM yyyy HH:mm", { locale: fr })}</span>
              
              {(email.open_count > 0 || email.click_count > 0) && (
                <div className="flex items-center gap-2">
                  {email.open_count > 0 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger className="flex items-center gap-1">
                          <Eye className="h-3 w-3 text-purple-400" />
                          <span>{email.open_count}</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-xs">
                            <p>1ère ouverture: {email.opened_at ? format(new Date(email.opened_at), "d MMM HH:mm", { locale: fr }) : '-'}</p>
                            {email.last_opened_at && email.open_count > 1 && (
                              <p>Dernière: {format(new Date(email.last_opened_at), "d MMM HH:mm", { locale: fr })}</p>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  
                  {email.click_count > 0 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger className="flex items-center gap-1">
                          <MousePointer className="h-3 w-3 text-indigo-400" />
                          <span>{email.click_count}</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">
                            1er clic: {email.clicked_at ? format(new Date(email.clicked_at), "d MMM HH:mm", { locale: fr }) : '-'}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>
              )}
            </div>
            
            {email.error_message && (
              <p className="text-xs text-red-400 mt-1">
                Erreur: {email.error_message}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactEmailHistory;
