import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, formatDistanceToNow, isToday, isYesterday, isSameMonth, isSameYear } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, DoorOpen, GraduationCap, CalendarCheck, Mail, 
  MailOpen, Phone, MessageSquare, Clock, ArrowRightLeft,
  Inbox, Eye, MousePointer, AlertTriangle, CheckCircle, Send,
  Plus, PhoneIncoming, PhoneOutgoing, Users, StickyNote, Video, Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';
import AddActivityDialog from './AddActivityDialog';
import SendBrochureReminderButton from './SendBrochureReminderButton';

interface ContactActivityTimelineProps {
  contactId: string;
  contactEmail?: string;
}

type ActivityType = 'brochure' | 'jpo' | 'candidature' | 'stage' | 'email_sent' | 'email_received' | 'contact' | 'status_change' | 'assister_cours' | 'appel_entrant' | 'appel_sortant' | 'reunion' | 'visio' | 'note' | 'rdv' | 'message';

interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  subtitle?: string;
  description?: string;
  date: Date;
  icon: any;
  iconBg: string;
  metadata?: Record<string, any>;
  author?: string;
  recipient?: string;
}

const activityConfig: Record<ActivityType, { icon: any; iconBg: string; label: string }> = {
  brochure: { icon: BookOpen, iconBg: 'bg-blue-500', label: 'Brochure' },
  jpo: { icon: DoorOpen, iconBg: 'bg-amber-500', label: 'JPO' },
  candidature: { icon: GraduationCap, iconBg: 'bg-purple-500', label: 'Candidature' },
  stage: { icon: CalendarCheck, iconBg: 'bg-green-500', label: 'Stage' },
  email_sent: { icon: Send, iconBg: 'bg-cyan-500', label: 'Email envoyé' },
  email_received: { icon: Inbox, iconBg: 'bg-teal-500', label: 'Email reçu' },
  contact: { icon: MessageSquare, iconBg: 'bg-gray-500', label: 'Contact' },
  status_change: { icon: ArrowRightLeft, iconBg: 'bg-orange-500', label: 'Statut' },
  assister_cours: { icon: Eye, iconBg: 'bg-indigo-500', label: 'Assister cours' },
  appel_entrant: { icon: PhoneIncoming, iconBg: 'bg-green-500', label: 'Appel entrant' },
  appel_sortant: { icon: PhoneOutgoing, iconBg: 'bg-blue-500', label: 'Appel sortant' },
  reunion: { icon: Users, iconBg: 'bg-purple-500', label: 'Réunion' },
  visio: { icon: Video, iconBg: 'bg-indigo-500', label: 'Visio' },
  note: { icon: StickyNote, iconBg: 'bg-amber-500', label: 'Note' },
  rdv: { icon: Calendar, iconBg: 'bg-teal-500', label: 'RDV' },
  message: { icon: MessageSquare, iconBg: 'bg-gray-500', label: 'Message' },
};

const ContactActivityTimeline = ({ contactId, contactEmail }: ContactActivityTimelineProps) => {
  const [addActivityOpen, setAddActivityOpen] = useState(false);
  
  // Fetch all interactions
  const { data: interactions } = useQuery({
    queryKey: ['timeline-interactions', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });

  // Fetch candidatures
  const { data: candidatures } = useQuery({
    queryKey: ['timeline-candidatures', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });

  // Fetch stage enrollments
  const { data: stageEnrollments } = useQuery({
    queryKey: ['timeline-stages', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`*, stage:stages(title)`)
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });

  // Fetch email events (sent) with recipient info
  const { data: emailEvents } = useQuery({
    queryKey: ['timeline-emails-sent', contactId],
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

  // Fetch inbox emails (received) with sender info
  const { data: inboxEmails } = useQuery({
    queryKey: ['timeline-emails-received', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inbox_emails')
        .select('*, assigned_profile:profiles!inbox_emails_assigned_to_fkey(full_name)')
        .eq('contact_id', contactId)
        .order('received_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });


  // Fetch activity logs (status changes)
  const { data: activityLogs } = useQuery({
    queryKey: ['timeline-activity-logs', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_activity_logs')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });

  // Build unified timeline
  const activities = useMemo(() => {
    const items: Activity[] = [];

    // Add interactions
    interactions?.forEach(interaction => {
      let type: ActivityType = 'contact';
      let title = 'Prise de contact';
      let subtitle = interaction.program || undefined;
      
      if (interaction.interaction_type === 'brochure') {
        type = 'brochure';
        title = 'Demande de brochure';
        subtitle = interaction.program || undefined;
      } else if (interaction.interaction_type === 'jpo' || interaction.event_type?.toLowerCase().includes('jpo')) {
        type = 'jpo';
        title = 'Inscription JPO';
        subtitle = interaction.event_date 
          ? format(new Date(interaction.event_date), 'd MMMM yyyy', { locale: fr })
          : undefined;
      } else if (interaction.interaction_type === 'assister_cours') {
        type = 'assister_cours';
        title = 'Demande assister à un cours';
        subtitle = interaction.program || undefined;
      } else if (interaction.interaction_type === 'appel_entrant') {
        type = 'appel_entrant';
        title = 'Appel entrant';
        subtitle = interaction.needs_expressed || undefined;
      } else if (interaction.interaction_type === 'appel_sortant') {
        type = 'appel_sortant';
        title = 'Appel sortant';
        subtitle = interaction.needs_expressed || undefined;
      } else if (interaction.interaction_type === 'reunion') {
        type = 'reunion';
        title = 'Réunion';
        subtitle = interaction.needs_expressed || undefined;
      } else if (interaction.interaction_type === 'visio') {
        type = 'visio';
        title = 'Visioconférence';
        subtitle = interaction.needs_expressed || undefined;
      } else if (interaction.interaction_type === 'note') {
        type = 'note';
        title = 'Note';
        subtitle = undefined;
      } else if (interaction.interaction_type === 'rdv') {
        type = 'rdv';
        title = 'Rendez-vous';
        subtitle = interaction.needs_expressed || undefined;
      } else if (interaction.interaction_type === 'message') {
        type = 'message';
        title = 'Message';
        subtitle = undefined;
      }

      // Build description: show comments (notes) always, even if needs_expressed is already in subtitle
      const descriptionParts = [
        interaction.needs_expressed && subtitle !== interaction.needs_expressed ? interaction.needs_expressed : null,
        interaction.comments,
      ].filter(Boolean);

      items.push({
        id: `interaction-${interaction.id}`,
        type,
        title,
        subtitle,
        description: descriptionParts.length > 0 ? descriptionParts.join(' — ') : undefined,
        date: new Date(interaction.created_at),
        icon: activityConfig[type].icon,
        iconBg: activityConfig[type].iconBg,
        metadata: {
          program: interaction.program,
          call_confirmed: interaction.call_confirmed,
          attended: interaction.attended,
        },
      });
    });

    // Add candidatures
    candidatures?.forEach(candidature => {
      items.push({
        id: `candidature-${candidature.id}`,
        type: 'candidature',
        title: 'Candidature déposée',
        subtitle: candidature.program,
        description: `Statut: ${candidature.status}`,
        date: new Date(candidature.created_at),
        icon: activityConfig.candidature.icon,
        iconBg: activityConfig.candidature.iconBg,
        metadata: {
          status: candidature.status,
          program: candidature.program,
        },
      });
    });

    // Add stage enrollments
    stageEnrollments?.forEach(enrollment => {
      items.push({
        id: `stage-${enrollment.id}`,
        type: 'stage',
        title: 'Inscription stage',
        subtitle: enrollment.stage?.title || 'Stage',
        description: enrollment.payment_status === 'paid' ? 'Payé' : 'En attente de paiement',
        date: new Date(enrollment.created_at),
        icon: activityConfig.stage.icon,
        iconBg: activityConfig.stage.iconBg,
        metadata: {
          payment_status: enrollment.payment_status,
          amount: enrollment.amount_paid_cents,
        },
      });
    });

    // Add sent emails
    emailEvents?.forEach(email => {
      items.push({
        id: `email-sent-${email.id}`,
        type: 'email_sent',
        title: 'Email envoyé',
        subtitle: email.subject || undefined,
        description: email.status === 'opened' ? 'Ouvert' : email.status === 'clicked' ? 'Cliqué' : email.status === 'delivered' ? 'Délivré' : 'Envoyé',
        date: new Date(email.sent_at || email.created_at),
        icon: activityConfig.email_sent.icon,
        iconBg: activityConfig.email_sent.iconBg,
        author: 'Weid Prep',
        recipient: email.recipient_email || contactEmail,
        metadata: {
          status: email.status,
          open_count: email.open_count,
          click_count: email.click_count,
          opened_at: email.opened_at,
          last_opened_at: email.last_opened_at,
          clicked_at: email.clicked_at,
        },
      });
    });

    // Add received emails
    inboxEmails?.forEach(email => {
      const cleanBodyText = email.body_text
        ?.replace(/Â+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 100) || undefined;
      
      items.push({
        id: `email-received-${email.id}`,
        type: 'email_received',
        title: 'Email reçu',
        subtitle: email.subject || '(Sans objet)',
        description: cleanBodyText,
        date: new Date(email.received_at),
        icon: activityConfig.email_received.icon,
        iconBg: activityConfig.email_received.iconBg,
        author: email.from_name || email.from_email,
        recipient: email.to_email,
        metadata: {
          status: email.status,
          body_html: email.body_html,
          body_text: email.body_text,
        },
      });
    });

    // Add status changes
    activityLogs?.forEach(log => {
      if (log.action_type === 'status_change') {
        items.push({
          id: `log-${log.id}`,
          type: 'status_change',
          title: 'Changement de statut',
          subtitle: `${log.old_value || 'Nouveau'} → ${log.new_value}`,
          date: new Date(log.created_at),
          icon: activityConfig.status_change.icon,
          iconBg: activityConfig.status_change.iconBg,
          metadata: {
            old_value: log.old_value,
            new_value: log.new_value,
          },
        });
      }
    });

    // Sort by date (most recent first)
    return items.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [interactions, candidatures, stageEnrollments, emailEvents, inboxEmails, activityLogs]);

  // Group activities by date period
  const groupedActivities = useMemo(() => {
    const groups: { label: string; activities: Activity[] }[] = [];
    let currentGroup: { label: string; activities: Activity[] } | null = null;

    activities.forEach(activity => {
      let label = '';
      if (isToday(activity.date)) {
        label = "Aujourd'hui";
      } else if (isYesterday(activity.date)) {
        label = 'Hier';
      } else if (isSameMonth(activity.date, new Date())) {
        label = 'Ce mois-ci';
      } else if (isSameYear(activity.date, new Date())) {
        label = format(activity.date, 'MMMM yyyy', { locale: fr });
      } else {
        label = format(activity.date, 'MMMM yyyy', { locale: fr });
      }

      if (!currentGroup || currentGroup.label !== label) {
        currentGroup = { label, activities: [] };
        groups.push(currentGroup);
      }
      currentGroup.activities.push(activity);
    });

    return groups;
  }, [activities]);

  if (activities.length === 0) {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <SendBrochureReminderButton contactId={contactId} contactEmail={contactEmail} />
          <Button 
            onClick={() => setAddActivityOpen(true)} 
            className="w-full"
            variant="outline"
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une activité
          </Button>
        </div>
        <div className="text-center py-12 text-muted-foreground">
          <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Aucune activité enregistrée</p>
        </div>
        <AddActivityDialog
          open={addActivityOpen}
          onOpenChange={setAddActivityOpen}
          contactId={contactId}
          contactEmail={contactEmail}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="space-y-2">
        <SendBrochureReminderButton contactId={contactId} contactEmail={contactEmail} />
        <Button 
          onClick={() => setAddActivityOpen(true)} 
          className="w-full"
          variant="outline"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une activité
        </Button>
      </div>

      {groupedActivities.map((group, groupIdx) => (
        <div key={group.label}>
          {/* Date group header */}
          <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm py-2 mb-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {group.label}
            </h3>
          </div>

          {/* Activities in this group */}
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[15px] top-0 bottom-0 w-0.5 bg-border" />

            <div className="space-y-4">
              {group.activities.map((activity, idx) => {
                const Icon = activity.icon;
                
                return (
                  <div key={activity.id} className="relative pl-10">
                    {/* Activity icon */}
                    <div className={cn(
                      "absolute left-0 h-8 w-8 rounded-full flex items-center justify-center",
                      activity.iconBg
                    )}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>

                    {/* Activity content */}
                    <div className="p-4 rounded-lg bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)] transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-foreground text-sm">
                              {activity.title}
                            </span>
                            <Badge variant="outline" className="text-[10px]">
                              {activityConfig[activity.type].label}
                            </Badge>
                          </div>
                          
                          {activity.subtitle && (
                            <p className="text-sm text-foreground/80 mt-1">
                              {activity.subtitle}
                            </p>
                          )}

                          {/* Author/Recipient info */}
                          {(activity.author || activity.recipient) && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {activity.author && <span className="font-medium">{activity.author}</span>}
                              {activity.author && activity.recipient && ' → '}
                              {activity.recipient && <span>{activity.recipient}</span>}
                            </p>
                          )}
                          
                          {activity.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {activity.description}
                            </p>
                          )}

                          {/* Metadata badges */}
                          {activity.metadata && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {activity.metadata.call_confirmed && (
                                <Badge className="text-[10px] bg-green-500/10 text-green-400 border-green-500/20">
                                  <Phone className="h-2.5 w-2.5 mr-1" />
                                  Confirmé
                                </Badge>
                              )}
                              {activity.metadata.attended && (
                                <Badge className="text-[10px] bg-blue-500/10 text-blue-400 border-blue-500/20">
                                  <CheckCircle className="h-2.5 w-2.5 mr-1" />
                                  Présent
                                </Badge>
                              )}
                              {activity.metadata.payment_status === 'paid' && (
                                <Badge className="text-[10px] bg-green-500/10 text-green-400 border-green-500/20">
                                  Payé
                                </Badge>
                              )}
                              {activity.metadata.open_count > 0 && (
                                <Badge className="text-[10px] bg-purple-500/10 text-purple-400 border-purple-500/20" title={
                                  [
                                    activity.metadata.opened_at && `1ère ouverture: ${format(new Date(activity.metadata.opened_at), "d MMM HH:mm", { locale: fr })}`,
                                    activity.metadata.last_opened_at && activity.metadata.open_count > 1 && `Dernière: ${format(new Date(activity.metadata.last_opened_at), "d MMM HH:mm", { locale: fr })}`,
                                  ].filter(Boolean).join(' · ')
                                }>
                                  <Eye className="h-2.5 w-2.5 mr-1" />
                                  {activity.metadata.open_count}x ouvert
                                </Badge>
                              )}
                              {activity.metadata.click_count > 0 && (
                                <Badge className="text-[10px] bg-indigo-500/10 text-indigo-400 border-indigo-500/20" title={
                                  activity.metadata.clicked_at ? `1er clic: ${format(new Date(activity.metadata.clicked_at), "d MMM HH:mm", { locale: fr })}` : undefined
                                }>
                                  <MousePointer className="h-2.5 w-2.5 mr-1" />
                                  {activity.metadata.click_count}x cliqué
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>

                        <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                          {format(activity.date, "HH:mm", { locale: fr })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}

      {/* Add Activity Dialog */}
      <AddActivityDialog 
        open={addActivityOpen} 
        onOpenChange={setAddActivityOpen} 
        contactId={contactId} 
      />
    </div>
  );
};

export default ContactActivityTimeline;