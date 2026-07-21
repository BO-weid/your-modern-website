import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, isToday, isYesterday, isSameMonth, isSameYear } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, DoorOpen, GraduationCap, CalendarCheck,
  MessageSquare, Clock, ArrowRightLeft,
  Inbox, Eye, MousePointer, CheckCircle, Send,
  Plus, PhoneIncoming, PhoneOutgoing, Users, StickyNote, Video, Calendar, UserPlus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import AddActivityDialog from './AddActivityDialog';
import SendBrochureReminderButton from './SendBrochureReminderButton';

interface ContactActivityTimelineProps {
  contactId: string;
  contactEmail?: string;
}

type ActivityType = 'brochure' | 'jpo' | 'candidature' | 'stage' | 'email_sent' | 'email_received' | 'gmail_in' | 'gmail_out' | 'contact' | 'status_change' | 'assister_cours' | 'appel_entrant' | 'appel_sortant' | 'reunion' | 'visio' | 'note' | 'rdv' | 'message' | 'lead_meta' | 'campaign_unsubscribed' | 'manual_crm';

interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  subtitle?: string;
  description?: string;
  date: Date;
  icon: any;
  iconBg: string;
  iconColor: string;
  metadata?: Record<string, any>;
  author?: string;
  recipient?: string;
}

const activityConfig: Record<ActivityType, { icon: any; iconBg: string; iconColor: string; label: string }> = {
  brochure: { icon: BookOpen, iconBg: 'bg-blue-100', iconColor: 'text-blue-600', label: 'Brochure' },
  jpo: { icon: DoorOpen, iconBg: 'bg-amber-100', iconColor: 'text-amber-700', label: 'JPO' },
  candidature: { icon: GraduationCap, iconBg: 'bg-purple-100', iconColor: 'text-purple-700', label: 'Candidature' },
  stage: { icon: CalendarCheck, iconBg: 'bg-green-100', iconColor: 'text-green-700', label: 'Stage' },
  email_sent: { icon: Send, iconBg: 'bg-cyan-100', iconColor: 'text-cyan-700', label: 'Email envoyé' },
  email_received: { icon: Inbox, iconBg: 'bg-teal-100', iconColor: 'text-teal-700', label: 'Email reçu' },
  gmail_in: { icon: Inbox, iconBg: 'bg-teal-100', iconColor: 'text-teal-700', label: 'Email reçu' },
  gmail_out: { icon: Send, iconBg: 'bg-orange-100', iconColor: 'text-orange-700', label: 'Email envoyé' },
  contact: { icon: MessageSquare, iconBg: 'bg-gray-100', iconColor: 'text-gray-600', label: 'Contact' },
  status_change: { icon: ArrowRightLeft, iconBg: 'bg-orange-100', iconColor: 'text-orange-700', label: 'Statut' },
  assister_cours: { icon: Eye, iconBg: 'bg-indigo-100', iconColor: 'text-indigo-700', label: 'Assister cours' },
  appel_entrant: { icon: PhoneIncoming, iconBg: 'bg-green-100', iconColor: 'text-green-700', label: 'Appel entrant' },
  appel_sortant: { icon: PhoneOutgoing, iconBg: 'bg-blue-100', iconColor: 'text-blue-700', label: 'Appel sortant' },
  reunion: { icon: Users, iconBg: 'bg-purple-100', iconColor: 'text-purple-700', label: 'Réunion' },
  visio: { icon: Video, iconBg: 'bg-indigo-100', iconColor: 'text-indigo-700', label: 'Visio' },
  note: { icon: StickyNote, iconBg: 'bg-amber-100', iconColor: 'text-amber-700', label: 'Note' },
  rdv: { icon: Calendar, iconBg: 'bg-teal-100', iconColor: 'text-teal-700', label: 'RDV' },
  message: { icon: MessageSquare, iconBg: 'bg-gray-100', iconColor: 'text-gray-600', label: 'Message' },
  lead_meta: { icon: MessageSquare, iconBg: 'bg-pink-100', iconColor: 'text-pink-700', label: 'Lead Meta' },
  campaign_unsubscribed: { icon: ArrowRightLeft, iconBg: 'bg-orange-100', iconColor: 'text-orange-700', label: 'Désabonnement' },
  manual_crm: { icon: UserPlus, iconBg: 'bg-slate-200', iconColor: 'text-slate-700', label: 'Fiche créée manuellement' },
};

const ContactActivityTimeline = ({ contactId, contactEmail }: ContactActivityTimelineProps) => {
  const [addActivityOpen, setAddActivityOpen] = useState(false);
  
  // Un même email existe souvent sur plusieurs fiches contact (brochure, JPO,
  // candidature…) : on agrège leurs ids pour que l'historique soit identique
  // à celui de la fiche candidature, qui agrège déjà par email.
  const { data: relatedContactIds } = useQuery({
    queryKey: ['timeline-related-contacts', contactId, contactEmail],
    queryFn: async () => {
      if (!contactEmail) return [contactId];
      const { data, error } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', contactEmail);
      if (error) throw error;
      const ids = (data || []).map(c => c.id);
      return ids.includes(contactId) ? ids : [contactId, ...ids];
    },
    enabled: !!contactId,
  });

  // Fetch all interactions
  const { data: interactions } = useQuery({
    queryKey: ['timeline-interactions', contactId, relatedContactIds],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .in('contact_id', relatedContactIds || [contactId])
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId && !!relatedContactIds,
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

  // Fetch open history for all email events of this contact
  const emailEventIds = useMemo(() => (emailEvents || []).map((e: any) => e.id), [emailEvents]);
  const { data: emailOpens } = useQuery({
    queryKey: ['timeline-email-opens', contactId, emailEventIds.join(',')],
    queryFn: async () => {
      if (emailEventIds.length === 0) return [] as any[];
      const { data, error } = await supabase
        .from('email_open_history')
        .select('id, email_event_id, event_type, occurred_at')
        .in('email_event_id', emailEventIds)
        .eq('event_type', 'opened')
        .order('occurred_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: emailEventIds.length > 0,
  });
  const opensByEvent = useMemo(() => {
    const map: Record<string, string[]> = {};
    (emailOpens || []).forEach((o: any) => {
      if (!map[o.email_event_id]) map[o.email_event_id] = [];
      map[o.email_event_id].push(o.occurred_at);
    });
    return map;
  }, [emailOpens]);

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

  // Fetch all crm_talents entries sharing the same email (consolidated lead history)
  const { data: talentEntries } = useQuery({
    queryKey: ['timeline-talents', contactEmail?.toLowerCase().trim()],
    queryFn: async () => {
      if (!contactEmail) return [];
      const { data, error } = await supabase
        .from('crm_talents')
        .select('id, created_at, date_contact, source, meta_campaign_name, meta_placement, statut_contact, qualification')
        .ilike('email', contactEmail.trim());
      if (error) throw error;
      return data || [];
    },
    enabled: !!contactEmail,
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
        iconColor: activityConfig[type].iconColor,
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
        iconColor: activityConfig.candidature.iconColor,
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
        iconColor: activityConfig.stage.iconColor,
        metadata: {
          payment_status: enrollment.payment_status,
          amount: enrollment.amount_paid_cents,
        },
      });
    });

    // Add sent emails
    emailEvents?.forEach(email => {
      const openCount = email.open_count || 0;
      const clickCount = email.click_count || 0;
      const parts: string[] = [];
      if (openCount === 0) {
        parts.push('Non ouvert');
      } else {
        const lastOpen = email.last_opened_at ? format(new Date(email.last_opened_at), "d MMM yyyy 'à' HH:mm", { locale: fr }) : null;
        parts.push(`Ouvert ${openCount} fois${lastOpen ? ` (dernier le ${lastOpen})` : ''}`);
      }
      if (clickCount > 0) parts.push(`Cliqué ${clickCount} fois`);

      items.push({
        id: `email-sent-${email.id}`,
        type: 'email_sent',
        title: 'Email envoyé',
        subtitle: email.subject || undefined,
        description: parts.join(' · '),
        date: new Date(email.sent_at || email.created_at),
        icon: activityConfig.email_sent.icon,
        iconBg: activityConfig.email_sent.iconBg,
        iconColor: activityConfig.email_sent.iconColor,
        author: 'Weid Prep',
        recipient: email.recipient_email || contactEmail,
        metadata: {
          status: email.status,
          open_count: openCount,
          click_count: clickCount,
          opened_at: email.opened_at,
          last_opened_at: email.last_opened_at,
          clicked_at: email.clicked_at,
          opens: opensByEvent[email.id] || [],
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
        iconColor: activityConfig.email_received.iconColor,
        author: email.from_name || email.from_email,
        recipient: email.to_email,
        metadata: {
          status: email.status,
          body_html: email.body_html,
          body_text: email.body_text,
        },
      });
    });

    // Add status changes & autres logs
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
          iconColor: activityConfig.status_change.iconColor,
          metadata: { old_value: log.old_value, new_value: log.new_value },
        });
      } else if (log.action_type === 'lead_meta_recu') {
        items.push({
          id: `log-${log.id}`,
          type: 'lead_meta',
          title: 'Lead Meta reçu',
          subtitle: log.new_value || undefined,
          description: log.notes || undefined,
          date: new Date(log.created_at),
          icon: activityConfig.lead_meta.icon,
          iconBg: activityConfig.lead_meta.iconBg,
          iconColor: activityConfig.lead_meta.iconColor,
        });
      } else if (log.action_type === 'brochure_demande_email_meta') {
        items.push({
          id: `log-${log.id}`,
          type: 'brochure',
          title: 'Brochure demandée (email Meta)',
          subtitle: log.new_value || undefined,
          date: new Date(log.created_at),
          icon: activityConfig.brochure.icon,
          iconBg: activityConfig.brochure.iconBg,
          iconColor: activityConfig.brochure.iconColor,
        });
      } else if (log.action_type === 'email_entrant' || log.action_type === 'email_sortant') {
        const meta: any = (log as any).metadata || {};
        const isOut = log.action_type === 'email_sortant';
        const type: ActivityType = isOut ? 'gmail_out' : 'gmail_in';
        const cfg = activityConfig[type];
        items.push({
          id: `log-${log.id}`,
          type,
          title: isOut ? 'Email envoyé' : 'Email reçu',
          subtitle: meta.subject || log.new_value || '(Sans objet)',
          description: meta.preview || log.notes || undefined,
          date: new Date(meta.occurred_at || log.created_at),
          icon: cfg.icon,
          iconBg: cfg.iconBg,
          iconColor: cfg.iconColor,
          author: meta.from_name || meta.from_email || undefined,
          recipient: meta.to_email || undefined,
          metadata: meta,
        });
      } else if (log.action_type === 'campaign_unsubscribed') {
        const meta: any = (log as any).metadata || {};
        const sourceLabel = meta.source === 'complaint'
          ? 'plainte spam'
          : meta.source === 'hard_bounce'
            ? 'bounce permanent'
            : 'lien de désabonnement';
        items.push({
          id: `log-${log.id}`,
          type: 'campaign_unsubscribed',
          title: 'Contact désabonné',
          subtitle: log.notes || `Désabonné via ${sourceLabel}`,
          date: new Date(log.created_at),
          icon: activityConfig.campaign_unsubscribed.icon,
          iconBg: activityConfig.campaign_unsubscribed.iconBg,
          iconColor: activityConfig.campaign_unsubscribed.iconColor,
          metadata: meta,
        });
      }
    });

    // Add CRM Talents entries (consolidated history across duplicate emails)
    talentEntries?.forEach((t: any) => {
      const src = (t.source || '').toString();
      const lower = src.toLowerCase();
      let type: ActivityType = 'contact';
      let title = 'Nouvelle entrée CRM';
      let subtitle: string | undefined = src ? `Source : ${src}` : undefined;

      if (/tally|brochure/.test(lower)) {
        type = 'brochure';
        title = 'Formulaire brochure rempli';
        subtitle = 'Source : Tally';
      } else if (/ig\b|fb\b|meta|facebook|instagram|^[0-9]{6,}$/.test(lower) || t.meta_campaign_name) {
        type = 'lead_meta';
        title = 'Lead Meta reçu';
        const parts: string[] = [];
        if (t.meta_campaign_name) parts.push(`campagne « ${t.meta_campaign_name} »`);
        if (t.meta_placement) parts.push(t.meta_placement);
        subtitle = parts.length ? parts.join(' · ') : (src ? `Source : ${src}` : undefined);
      } else if (/site|website|weid\.education/.test(lower)) {
        type = 'contact';
        title = 'Demande de contact via site web';
        subtitle = src ? `Source : ${src}` : undefined;
      } else if (/jpo|portes/.test(lower)) {
        type = 'jpo';
        title = 'Inscription JPO';
        subtitle = src ? `Source : ${src}` : undefined;
      } else if (!src || /manual|crm/.test(lower)) {
        type = 'manual_crm';
        title = 'Fiche créée manuellement par l\'équipe';
        subtitle = 'Acte interne — pas une demande de contact du lead';
      }

      const cfg = activityConfig[type];
      const dateRaw = t.created_at || t.date_contact;
      if (!dateRaw) return;
      items.push({
        id: `talent-${t.id}`,
        type,
        title,
        subtitle,
        date: new Date(dateRaw),
        icon: cfg.icon,
        iconBg: cfg.iconBg,
        iconColor: cfg.iconColor,
        metadata: { statut: t.statut_contact, qualification: t.qualification },
      });
    });

    // --- Dédup visuel ---
    const normalizeSubject = (s?: string) =>
      (s || '').toLowerCase().replace(/^(re|fwd|tr|fw)\s*:\s*/gi, '').trim();

    // 1) Lead Meta : ne garder qu'une entrée par jour (priorise activityLog > talent)
    const seenLeadMetaDay = new Set<string>();
    const leadMetaSorted = [...items]
      .filter(i => i.type === 'lead_meta')
      .sort((a, b) => {
        const aLog = a.id.startsWith('log-') ? 0 : 1;
        const bLog = b.id.startsWith('log-') ? 0 : 1;
        return aLog - bLog;
      });
    const leadMetaKeep = new Set<string>();
    leadMetaSorted.forEach(i => {
      const dayKey = format(i.date, 'yyyy-MM-dd');
      if (!seenLeadMetaDay.has(dayKey)) {
        seenLeadMetaDay.add(dayKey);
        leadMetaKeep.add(i.id);
      }
    });

    // 2) Email reçu : drop si même sujet qu'un email envoyé à ±10 min
    const sentEmails = items.filter(i => i.type === 'email_sent' || i.type === 'gmail_out');
    const TEN_MIN = 10 * 60 * 1000;

    const deduped = items.filter(i => {
      if (i.type === 'lead_meta') return leadMetaKeep.has(i.id);
      if (i.type === 'email_received' || i.type === 'gmail_in') {
        const subj = normalizeSubject(i.subtitle);
        if (!subj) return true;
        const dup = sentEmails.some(s =>
          normalizeSubject(s.subtitle) === subj &&
          Math.abs(s.date.getTime() - i.date.getTime()) <= TEN_MIN
        );
        return !dup;
      }
      return true;
    });

    // Sort by date (most recent first)
    return deduped.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [interactions, candidatures, stageEnrollments, emailEvents, inboxEmails, activityLogs, talentEntries, opensByEvent]);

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

  const ActionButtons = () => (
    <div className="space-y-2">
      <SendBrochureReminderButton 
        contactId={contactId} 
        contactEmail={contactEmail} 
        className="w-full gap-2 bg-[#1A1A1A] text-white hover:bg-[#333333] border-none"
      />
      <Button 
        onClick={() => setAddActivityOpen(true)} 
        className="w-full bg-white text-[#1A1A1A] border border-[#EAEAEA] hover:bg-[#F5F5F3] hover:text-[#1A1A1A]"
      >
        <Plus className="h-4 w-4 mr-2" />
        Ajouter une activité
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Action Buttons — always at top */}
      <ActionButtons />

      {activities.length === 0 && (
        <div className="text-center py-12">
          <Clock className="h-12 w-12 mx-auto mb-3 text-[#B0B0B0]" />
          <p className="text-sm text-[#6B6B6B]">Aucune activité enregistrée</p>
        </div>
      )}

      {groupedActivities.map((group) => (
        <div key={group.label}>
          {/* Date group header */}
          <div className="sticky top-0 z-10 bg-[#F5F5F3] rounded-md py-1.5 px-3 mb-3">
            <h3 className="text-[11px] font-semibold text-[#6B6B6B] uppercase tracking-wider">
              {group.label}
            </h3>
          </div>

          {/* Activities in this group */}
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[15px] top-0 bottom-0 w-0.5 bg-[#EAEAEA]" />

            <div className="space-y-4">
              {group.activities.map((activity) => {
                const Icon = activity.icon;
                
                return (
                  <div key={activity.id} className="relative pl-10">
                    {/* Activity icon */}
                    <div className={cn(
                      "absolute left-0 h-8 w-8 rounded-full flex items-center justify-center",
                      activity.iconBg
                    )}>
                      <Icon className={cn("h-4 w-4", activity.iconColor)} />
                    </div>

                    {/* Activity content */}
                    <div className="p-4 rounded-lg bg-white border border-[#EAEAEA] shadow-sm hover:border-[#D0D0D0] transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-[#1A1A1A] text-sm">
                              {activity.title}
                            </span>
                            <Badge variant="outline" className="text-[10px] text-[#6B6B6B] border-[#EAEAEA]">
                              {activityConfig[activity.type].label}
                            </Badge>
                          </div>
                          
                          {activity.subtitle && (
                            <p className="text-sm text-[#1A1A1A]/80 mt-1">
                              {activity.subtitle}
                            </p>
                          )}

                          {/* Author/Recipient info */}
                          {(activity.author || activity.recipient) && (
                            <p className="text-xs text-[#6B6B6B] mt-1">
                              {activity.author && <span className="font-medium text-[#1A1A1A]">{activity.author}</span>}
                              {activity.author && activity.recipient && ' → '}
                              {activity.recipient && <span>{activity.recipient}</span>}
                            </p>
                          )}
                          
                          {activity.description && (
                            <p className="text-xs text-[#6B6B6B] mt-1 line-clamp-2">
                              {activity.description}
                            </p>
                          )}

                          {/* Metadata badges */}
                          {activity.metadata && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {activity.metadata.call_confirmed && (
                                <Badge className="text-[10px] bg-green-50 text-green-700 border-green-200">
                                  <PhoneIncoming className="h-2.5 w-2.5 mr-1" />
                                  Confirmé
                                </Badge>
                              )}
                              {activity.metadata.attended && (
                                <Badge className="text-[10px] bg-blue-50 text-blue-700 border-blue-200">
                                  <CheckCircle className="h-2.5 w-2.5 mr-1" />
                                  Présent
                                </Badge>
                              )}
                              {activity.metadata.payment_status === 'paid' && (
                                <Badge className="text-[10px] bg-green-50 text-green-700 border-green-200">
                                  Payé
                                </Badge>
                              )}
                              {activity.metadata.open_count > 0 && (
                                <EmailOpensBadge
                                  openCount={activity.metadata.open_count}
                                  opens={activity.metadata.opens || []}
                                  firstOpen={activity.metadata.opened_at}
                                  lastOpen={activity.metadata.last_opened_at}
                                />
                              )}
                              {activity.metadata.click_count > 0 && (
                                <Badge className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200" title={
                                  activity.metadata.clicked_at ? `1er clic: ${format(new Date(activity.metadata.clicked_at), "d MMM HH:mm", { locale: fr })}` : undefined
                                }>
                                  <MousePointer className="h-2.5 w-2.5 mr-1" />
                                  {activity.metadata.click_count}x cliqué
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>

                        <span className="text-[11px] text-[#6B6B6B] whitespace-nowrap">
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

function EmailOpensBadge({
  openCount,
  opens,
  firstOpen,
  lastOpen,
}: {
  openCount: number;
  opens: string[];
  firstOpen?: string | null;
  lastOpen?: string | null;
}) {
  const [expanded, setExpanded] = useState(false);
  // Merge fallback timestamps if no detailed history is available
  const list = opens.length > 0
    ? [...opens].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
    : [lastOpen, firstOpen].filter(Boolean) as string[];

  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setExpanded(v => !v); }}
        className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-700 hover:bg-purple-100 transition-colors"
      >
        <Eye className="h-2.5 w-2.5" />
        {openCount}x ouvert
        <span className="opacity-60">{expanded ? '▲' : '▼'}</span>
      </button>
      {expanded && (
        <div className="basis-full mt-1 rounded-md border border-purple-100 bg-purple-50/40 px-2.5 py-2 text-[11px] text-purple-900">
          {list.length === 0 ? (
            <div className="italic text-purple-700/70">Aucun détail d'ouverture disponible.</div>
          ) : (
            <ul className="space-y-0.5">
              {list.map((iso, i) => (
                <li key={`${iso}-${i}`} className="flex items-center gap-1.5">
                  <span className="inline-block h-1 w-1 rounded-full bg-purple-500" />
                  <span>
                    {format(new Date(iso), "EEEE d MMM yyyy 'à' HH:mm", { locale: fr })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}

