import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, DoorOpen, GraduationCap, CalendarCheck, Mail, 
  MailOpen, Phone, MessageSquare, Flame, Thermometer, Snowflake,
  CheckCircle, Clock, XCircle, ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface LeadTimelineProps {
  contactId: string;
  contactEmail?: string;
}

interface TimelineEvent {
  id: string;
  type: 'brochure' | 'jpo' | 'candidature' | 'stage' | 'email' | 'contact' | 'parent';
  title: string;
  description?: string;
  date: Date;
  icon: any;
  color: string;
  metadata?: Record<string, any>;
  isParent?: boolean;
  parentName?: string;
}

const eventConfig = {
  brochure: { icon: BookOpen, color: 'bg-blue-500', label: 'Brochure' },
  jpo: { icon: DoorOpen, color: 'bg-amber-500', label: 'JPO' },
  candidature: { icon: GraduationCap, color: 'bg-purple-500', label: 'Candidature' },
  stage: { icon: CalendarCheck, color: 'bg-green-500', label: 'Stage' },
  email: { icon: Mail, color: 'bg-cyan-500', label: 'Email' },
  contact: { icon: MessageSquare, color: 'bg-gray-500', label: 'Contact' },
  parent: { icon: MessageSquare, color: 'bg-pink-500', label: 'Parent' },
};

const LeadTimeline = ({ contactId, contactEmail }: LeadTimelineProps) => {
  // Fetch parents with linked_contact_id
  const { data: parents } = useQuery({
    queryKey: ['lead-parents', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('parents')
        .select('*')
        .eq('contact_id', contactId);
      if (error) throw error;
      return data;
    },
  });

  // Fetch all interactions
  const { data: interactions } = useQuery({
    queryKey: ['lead-interactions', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Fetch candidatures
  const { data: candidatures } = useQuery({
    queryKey: ['lead-candidatures', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Fetch stage enrollments
  const { data: stageEnrollments } = useQuery({
    queryKey: ['lead-stages', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`
          *,
          stage:stages(title)
        `)
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Fetch email events
  const { data: emailEvents } = useQuery({
    queryKey: ['lead-emails', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Fetch parent interactions if they have linked contacts
  const linkedContactIds = parents?.map(p => p.linked_contact_id).filter(Boolean) as string[] || [];
  
  const { data: parentInteractions } = useQuery({
    queryKey: ['lead-parent-interactions', linkedContactIds],
    queryFn: async () => {
      if (!linkedContactIds.length) return [];
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .in('contact_id', linkedContactIds)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: linkedContactIds.length > 0,
  });
  // Build timeline events
  const timelineEvents = useMemo(() => {
    const events: TimelineEvent[] = [];

    // Add interactions
    interactions?.forEach(interaction => {
      let type: TimelineEvent['type'] = 'contact';
      let title = 'Interaction';
      
      if (interaction.interaction_type === 'brochure') {
        type = 'brochure';
        title = `Demande de brochure${interaction.program ? ` - ${interaction.program}` : ''}`;
      } else if (interaction.interaction_type === 'jpo' || interaction.event_type?.toLowerCase().includes('jpo')) {
        type = 'jpo';
        const jpoDate = interaction.event_date 
          ? format(new Date(interaction.event_date), 'd MMMM yyyy', { locale: fr })
          : '';
        title = `Inscription JPO${jpoDate ? ` du ${jpoDate}` : ''}`;
      } else if (interaction.interaction_type === 'contact') {
        type = 'contact';
        title = 'Prise de contact';
      }

      events.push({
        id: interaction.id,
        type,
        title,
        description: interaction.needs_expressed || interaction.comments,
        date: new Date(interaction.created_at),
        icon: eventConfig[type].icon,
        color: eventConfig[type].color,
        metadata: {
          program: interaction.program,
          call_confirmed: interaction.call_confirmed,
          attended: interaction.attended,
        },
      });
    });

    // Add candidatures
    candidatures?.forEach(candidature => {
      events.push({
        id: candidature.id,
        type: 'candidature',
        title: `Candidature ${candidature.program}`,
        description: `Statut: ${candidature.status}`,
        date: new Date(candidature.created_at),
        icon: eventConfig.candidature.icon,
        color: eventConfig.candidature.color,
        metadata: {
          status: candidature.status,
          program: candidature.program,
        },
      });
    });

    // Add stage enrollments
    stageEnrollments?.forEach(enrollment => {
      events.push({
        id: enrollment.id,
        type: 'stage',
        title: `Inscription stage: ${enrollment.stage?.title || 'Stage'}`,
        description: enrollment.payment_status === 'paid' ? 'Payé' : 'En attente de paiement',
        date: new Date(enrollment.created_at),
        icon: eventConfig.stage.icon,
        color: eventConfig.stage.color,
        metadata: {
          payment_status: enrollment.payment_status,
          amount: enrollment.amount_paid_cents,
        },
      });
    });

    // Add parent interactions
    parentInteractions?.forEach(interaction => {
      // Find which parent this interaction belongs to
      const parentContact = parents?.find(p => p.linked_contact_id === interaction.contact_id);
      const parentName = parentContact 
        ? `${parentContact.civilite === 'Mme' ? '👩' : '👨'} ${parentContact.prenom || ''}`
        : '👨‍👩‍👧';
      
      let type: TimelineEvent['type'] = 'parent';
      let title = `${parentName}: Interaction`;
      
      if (interaction.interaction_type === 'brochure') {
        title = `${parentName}: Demande de brochure${interaction.program ? ` - ${interaction.program}` : ''}`;
      } else if (interaction.interaction_type === 'jpo' || interaction.event_type?.toLowerCase().includes('jpo')) {
        const jpoDate = interaction.event_date 
          ? format(new Date(interaction.event_date), 'd MMMM yyyy', { locale: fr })
          : '';
        title = `${parentName}: Inscription JPO${jpoDate ? ` du ${jpoDate}` : ''}`;
      } else if (interaction.interaction_type === 'contact') {
        title = `${parentName}: Prise de contact`;
      }

      events.push({
        id: `parent-${interaction.id}`,
        type,
        title,
        description: interaction.needs_expressed || interaction.comments,
        date: new Date(interaction.created_at),
        icon: eventConfig.parent.icon,
        color: eventConfig.parent.color,
        isParent: true,
        parentName: parentContact?.prenom || 'Parent',
        metadata: {
          program: interaction.program,
          call_confirmed: interaction.call_confirmed,
          attended: interaction.attended,
        },
      });
    });

    // Sort by date
    return events.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [interactions, candidatures, stageEnrollments, parentInteractions, parents]);

  // Calculate heat score (0-100)
  const heatScore = useMemo(() => {
    let score = 0;
    
    // Base points for each interaction type
    const brochureCount = interactions?.filter(i => i.interaction_type === 'brochure').length || 0;
    const jpoCount = interactions?.filter(i => 
      i.interaction_type === 'jpo' || i.event_type?.toLowerCase().includes('jpo')
    ).length || 0;
    const jpoAttended = interactions?.filter(i => i.attended).length || 0;
    const candidatureCount = candidatures?.length || 0;
    const stageCount = stageEnrollments?.length || 0;
    const paidStages = stageEnrollments?.filter(s => s.payment_status === 'paid').length || 0;
    
    // Email engagement
    const emailOpened = emailEvents?.filter(e => e.opened_at).length || 0;
    const emailClicked = emailEvents?.filter(e => e.clicked_at).length || 0;

    // Scoring weights
    score += brochureCount * 5;        // 5 points per brochure
    score += jpoCount * 10;            // 10 points per JPO inscription
    score += jpoAttended * 15;         // 15 bonus points for attendance
    score += candidatureCount * 25;    // 25 points per candidature
    score += stageCount * 15;          // 15 points per stage enrollment
    score += paidStages * 10;          // 10 bonus for paid stages
    score += emailOpened * 2;          // 2 points per email opened
    score += emailClicked * 5;         // 5 points per email clicked

    // Recency bonus (last interaction within 7 days = +10, within 30 days = +5)
    const lastEvent = timelineEvents[timelineEvents.length - 1];
    if (lastEvent) {
      const daysSinceLastEvent = (Date.now() - lastEvent.date.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceLastEvent <= 7) score += 10;
      else if (daysSinceLastEvent <= 30) score += 5;
    }

    // Candidature status bonus
    const hasAcceptedCandidature = candidatures?.some(c => 
      ['accepte', 'inscrit', 'acompte_verse', 'inscription_finalisee'].includes(c.status || '')
    );
    if (hasAcceptedCandidature) score += 20;

    return Math.min(100, score);
  }, [interactions, candidatures, stageEnrollments, emailEvents, timelineEvents]);

  // Heat level
  const heatLevel = useMemo(() => {
    if (heatScore >= 70) return { label: 'Chaud', icon: Flame, color: 'text-red-500', bgColor: 'bg-red-500/20' };
    if (heatScore >= 40) return { label: 'Tiède', icon: Thermometer, color: 'text-amber-500', bgColor: 'bg-amber-500/20' };
    return { label: 'Froid', icon: Snowflake, color: 'text-blue-500', bgColor: 'bg-blue-500/20' };
  }, [heatScore]);

  // Source attribution
  const leadSource = useMemo(() => {
    if (!timelineEvents.length) return null;
    const firstEvent = timelineEvents[0];
    return {
      type: firstEvent.type,
      label: eventConfig[firstEvent.type].label,
      date: firstEvent.date,
    };
  }, [timelineEvents]);

  // Conversion funnel
  const funnelSteps = useMemo(() => {
    const hasBrochure = interactions?.some(i => i.interaction_type === 'brochure');
    const hasJpo = interactions?.some(i => i.interaction_type === 'jpo' || i.event_type?.toLowerCase().includes('jpo'));
    const hasJpoAttended = interactions?.some(i => i.attended);
    const hasCandidature = (candidatures?.length || 0) > 0;
    const hasAccepted = candidatures?.some(c => 
      ['accepte', 'inscrit', 'acompte_verse', 'inscription_finalisee'].includes(c.status || '')
    );

    return [
      { label: 'Brochure', completed: hasBrochure },
      { label: 'JPO inscrit', completed: hasJpo },
      { label: 'JPO présent', completed: hasJpoAttended },
      { label: 'Candidature', completed: hasCandidature },
      { label: 'Accepté', completed: hasAccepted },
    ];
  }, [interactions, candidatures]);

  const HeatIcon = heatLevel.icon;

  return (
    <div className="space-y-4">
      {/* Heat Score Card */}
      <Card className={cn("border", heatLevel.bgColor, "border-opacity-30")}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <HeatIcon className={cn("h-5 w-5", heatLevel.color)} />
              <span className={cn("font-medium", heatLevel.color)}>{heatLevel.label}</span>
            </div>
            <span className="text-2xl font-bold text-foreground">{heatScore}</span>
          </div>
          <Progress value={heatScore} className="h-2" />
          
          {/* Lead source */}
          {leadSource && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                Source: <span className="text-foreground">{leadSource.label}</span>
                <span className="mx-1">•</span>
                {formatDistanceToNow(leadSource.date, { addSuffix: true, locale: fr })}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Conversion Funnel */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Tunnel de conversion</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="flex items-center justify-between gap-1">
            {funnelSteps.map((step, idx) => (
              <div key={step.label} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium",
                    step.completed 
                      ? "bg-green-500/20 text-green-400 border border-green-500/30" 
                      : "bg-muted text-muted-foreground border border-border"
                  )}>
                    {step.completed ? <CheckCircle className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span className={cn(
                    "text-[10px] mt-1 text-center max-w-[60px]",
                    step.completed ? "text-green-400" : "text-muted-foreground"
                  )}>
                    {step.label}
                  </span>
                </div>
                {idx < funnelSteps.length - 1 && (
                  <ArrowRight className={cn(
                    "h-3 w-3 mx-1 mb-4",
                    step.completed ? "text-green-400/50" : "text-muted-foreground/30"
                  )} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Historique ({timelineEvents.length} événements)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {timelineEvents.length > 0 ? (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border" />
              
              <div className="space-y-4">
                {timelineEvents.map((event, idx) => {
                  const Icon = event.icon;
                  const isLast = idx === timelineEvents.length - 1;
                  
                  return (
                    <div key={event.id} className="relative pl-8">
                      {/* Event dot */}
                      <div className={cn(
                        "absolute left-0 h-6 w-6 rounded-full flex items-center justify-center",
                        event.color
                      )}>
                        <Icon className="h-3 w-3 text-white" />
                      </div>
                      
                      {/* Event content */}
                      <div className={cn(
                        "p-3 rounded-lg",
                        isLast ? "bg-primary/10 border border-primary/20" : "bg-muted/50"
                      )}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-foreground">{event.title}</p>
                            {event.description && (
                              <p className="text-xs text-muted-foreground mt-1">{event.description}</p>
                            )}
                          </div>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {format(event.date, 'd MMM yyyy', { locale: fr })}
                          </span>
                        </div>
                        
                        {/* Metadata badges */}
                        {event.metadata && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {event.metadata.call_confirmed && (
                              <Badge className="text-[10px] bg-green-500/10 text-green-400">
                                Confirmé par appel
                              </Badge>
                            )}
                            {event.metadata.attended && (
                              <Badge className="text-[10px] bg-blue-500/10 text-blue-400">
                                Présent
                              </Badge>
                            )}
                            {event.metadata.payment_status === 'paid' && (
                              <Badge className="text-[10px] bg-green-500/10 text-green-400">
                                Payé
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              Aucun historique disponible
            </p>
          )}
        </CardContent>
      </Card>

      {/* Email Stats */}
      {emailEvents && emailEvents.length > 0 && (
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Engagement emails
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{emailEvents.length}</p>
                <p className="text-xs text-muted-foreground">Envoyés</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-400">
                  {emailEvents.filter(e => e.opened_at).length}
                </p>
                <p className="text-xs text-muted-foreground">Ouverts</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-400">
                  {emailEvents.filter(e => e.clicked_at).length}
                </p>
                <p className="text-xs text-muted-foreground">Cliqués</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LeadTimeline;
