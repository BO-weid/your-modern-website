import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, formatDistanceToNow, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Phone, Mail, Search, PhoneCall, PhoneOff, UserCheck, Clock,
  XCircle, MailOpen, MailX, CalendarIcon, MessageSquare, ChevronDown, Trash2,
  History, GraduationCap, Eye, Send
} from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useContactProfile } from '@/hooks/useContactProfile';
import { getDerivedBrochureStatus, computeLastCallDate } from '@/lib/brochureLeadStatus';
import { classifyProgram, UNIVERSE_LABELS, type Universe } from '@/lib/contactUniverse';
import { NiveauBadge } from './NiveauBadge';
import { normalizeNiveau, type NiveauBucket } from '@/lib/niveau';
import { HEAT_SIGNAL_LABELS, type HeatResult } from '@/lib/heatScore';

const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'school-talents': 'WeiD School Talents',
  'prepa-scientifique': 'Prépa Scientifique',
  'programme-officiel-mpsi': 'Programme MPSI',
  'programme-officiel-ecg': 'Programme ECG',
  'summer-camp-tennis': 'Summer Camp — Tennis',
  'summer-camp-aventure': 'Summer Camp — Aventure',
};

const callStatusConfig: Record<string, { label: string; color: string; icon: any }> = {
  'pending': { label: 'À rappeler', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30', icon: Phone },
  'no_answer': { label: 'Pas de réponse', color: 'bg-orange-500/10 text-orange-400 border-orange-500/30', icon: PhoneOff },
  'called': { label: 'Appelé', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30', icon: PhoneCall },
  'qualified': { label: 'Qualifié', color: 'bg-green-500/10 text-green-400 border-green-500/30', icon: UserCheck },
  'follow_up': { label: 'À relancer', color: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30', icon: Clock },
  'lost': { label: 'Perdu', color: 'bg-red-500/10 text-red-400 border-red-500/30', icon: XCircle },
};

// Statuts dérivés (calculés dynamiquement, non stockés)
const derivedStatusConfig: Record<string, { label: string; color: string; icon: any }> = {
  'candidate': { label: 'Candidat', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', icon: GraduationCap },
  'to_follow': { label: 'À suivre', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30', icon: Eye },
  'event': { label: 'Événement', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30', icon: CalendarIcon },
};

const qualificationConfig: Record<string, { label: string; color: string }> = {
  'hot': { label: 'Chaud', color: 'bg-red-500/20 text-red-400' },
  'warm': { label: 'Tiède', color: 'bg-amber-500/20 text-amber-400' },
  'cold': { label: 'Froid', color: 'bg-blue-500/20 text-blue-400' },
};

const userTypeLabels: Record<string, string> = {
  parent: 'Parent',
  etudiant: 'Étudiant',
  autre: 'Autre',
};

const studentLevelLabels: Record<string, string> = {
  seconde: 'Seconde',
  premiere: 'Première',
  terminale: 'Terminale',
  superieur: 'Études supérieures',
  autre: 'Autre',
};

interface BrochureLeadsTableProps {
  onContactClick?: (contact: any) => void;
  /**
   * Map contact_id -> score de chaleur (récence × intensité), calculée dans
   * AdminCRM (cf. src/lib/heatScore.ts). Permet d'afficher les colonnes
   * « Chaleur » et « Dernier signal », avec EXACTEMENT les mêmes pondérations
   * que l'onglet Priorité Parcoursup. Lecture seule, pas de tri.
   */
  heatScoreMap?: Map<string, HeatResult>;
  /**
   * Set des contact_id inscrits à un événement (JPO/réunion) À VENIR, calculé
   * dans AdminCRM (`upcomingEventContactIds`, event_date >= now). Un lead présent
   * dans ce set bascule en statut dérivé « événement » et n'est plus compté
   * « à rappeler » — harmonise l'onglet Brochure avec l'onglet général du CRM.
   */
  upcomingEventContactIds?: Set<string>;
}

const firstCallOptions: Record<string, { label: string; color: string }> = {
  'no_response': { label: 'Pas de réponse', color: 'bg-orange-500/10 text-orange-400 border-orange-500/30' },
  'done': { label: 'Effectué', color: 'bg-green-500/10 text-green-400 border-green-500/30' },
};

const secondCallOptions: Record<string, { label: string; color: string }> = {
  'voicemail': { label: 'Message vocal', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  'done': { label: 'Effectué', color: 'bg-green-500/10 text-green-400 border-green-500/30' },
};

const BrochureLeadsTable = ({ onContactClick, heatScoreMap, upcomingEventContactIds }: BrochureLeadsTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get('leadStatus') || 'all');
  const [filterProgram, setFilterProgram] = useState<string>('all');
  const [filterUniverse, setFilterUniverse] = useState<string>('all');

  // Sync filter from URL (allows dashboard to deep-link to a specific filter)
  useEffect(() => {
    const urlStatus = searchParams.get('leadStatus');
    if (urlStatus && urlStatus !== filterStatus) {
      setFilterStatus(urlStatus);
      // Clean the URL once consumed
      const next = new URLSearchParams(searchParams);
      next.delete('leadStatus');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);
  const [filterFirstCall, setFilterFirstCall] = useState<string>('all');
  const [filterSecondCall, setFilterSecondCall] = useState<string>('all');
  const [filterUserType, setFilterUserType] = useState<string>('all');
  const [filterStudentLevel, setFilterStudentLevel] = useState<string>('all');
  const queryClient = useQueryClient();
  const { openContactProfile } = useContactProfile();

  const handleContactClick = (contact: any) => {
    openContactProfile(contact);
    onContactClick?.(contact);
  };

  // Contacts basculés dans le pipe Ascension → masqués de la liste Brochures.
  const { data: ascensionContactIdSet } = useQuery({
    queryKey: ['ascension-dossier-contact-ids'],
    queryFn: async () => {
      const { data, error } = await supabase.from('ascension_dossiers' as never).select('contact_id');
      if (error) throw error;
      return new Set(((data ?? []) as Array<{ contact_id: string }>).map((d) => d.contact_id));
    },
  });

  // Fetch brochure leads with follow-up data
  const { data: brochureLeads, isLoading } = useQuery({
    queryKey: ['brochure-leads'],
    queryFn: async () => {
      // Get brochure interactions
      const { data: interactions, error: interactionsError } = await supabase
        .from('interactions')
        .select(`
          id,
          program,
          created_at,
          contact_id,
          user_type,
          student_level,
          contacts (
            id,
            first_name,
            last_name,
            email,
            phone,
            status,
            classe,
            notes,
            source,
            nature_lead,
            candidature_reminder_sent_at,
            candidature_reminder_type
          )
        `)
        .eq('interaction_type', 'brochure')
        .neq('program', 'school-talents')
        .order('created_at', { ascending: false });

      if (interactionsError) throw interactionsError;

      // Découpe les `.in(...)` en lots pour éviter que l'URL PostgREST
      // dépasse ~8 KB (sinon 400 URI too long → toute la queryFn plante et
      // l'onglet Brochures affiche 0).
      const CHUNK = 150;
      const chunk = <T,>(arr: T[]): T[][] => {
        const out: T[][] = [];
        for (let i = 0; i < arr.length; i += CHUNK) out.push(arr.slice(i, i + CHUNK));
        return out;
      };
      const batched = async <R,>(
        ids: string[],
        run: (slice: string[]) => PromiseLike<{ data: R[] | null; error: any }>,
      ): Promise<R[]> => {
        if (!ids.length) return [];
        const results = await Promise.all(chunk(ids).map((s) => Promise.resolve(run(s))));
        const err = results.find(r => r.error)?.error;
        if (err) throw err;
        return results.flatMap(r => r.data || []);
      };

      // Get follow-up data
      const interactionIds = interactions?.map(i => i.id) || [];
      const followUps = await batched<any>(interactionIds, (slice) =>
        supabase.from('brochure_follow_ups').select('*').in('interaction_id', slice)
      );

      // Get email events
      const contactIds = interactions?.map(i => i.contact_id).filter(Boolean) as string[];
      const uniqueContactIds = Array.from(new Set(contactIds));

      const [emailEvents, candidaturesRows, tasksRows, remindersRows, scheduledRows] = await Promise.all([
        batched<any>(uniqueContactIds, (slice) =>
          supabase.from('email_events').select('*').in('contact_id', slice).eq('email_type', 'brochure')
        ),
        batched<any>(uniqueContactIds, (slice) =>
          supabase.from('candidatures').select('contact_id').in('contact_id', slice)
        ),
        batched<any>(uniqueContactIds, (slice) =>
          supabase.from('contact_tasks').select('contact_id, status').in('contact_id', slice).eq('status', 'pending')
        ),
        batched<any>(uniqueContactIds, (slice) =>
          supabase.from('contact_reminders').select('contact_id, status').in('contact_id', slice).eq('status', 'pending')
        ),
        batched<any>(uniqueContactIds, (slice) =>
          supabase.from('contact_scheduled_activities').select('contact_id, status').in('contact_id', slice).eq('status', 'scheduled')
        ),
      ]);

      const candidateSet = new Set((candidaturesRows || []).map(r => r.contact_id));
      const plannedSet = new Set<string>([
        ...(tasksRows || []).map(r => r.contact_id),
        ...(remindersRows || []).map(r => r.contact_id),
        ...(scheduledRows || []).map(r => r.contact_id),
      ]);

      // Merge data
      const allLeads = interactions?.map(interaction => {
        const followUp = followUps?.find(f => f.interaction_id === interaction.id);
        const emailEvent = emailEvents?.find(
          e => e.contact_id === interaction.contact_id && e.program === interaction.program
        );
        const cid = interaction.contact_id as string | null;
        const lastCallDate = computeLastCallDate(followUp);


        const isCandidate = !!cid && candidateSet.has(cid);
        const hasPlanned = !!cid && plannedSet.has(cid);
        const isManualToFollow = !!(followUp as any)?.manual_to_follow;
        const rawStatus = followUp?.call_status || 'pending';
        const isExcludedFromToFollow =
          isCandidate ||
          rawStatus === 'qualified' ||
          rawStatus === 'lost' ||
          !!followUp?.qualification;
        const isToFollow = !isExcludedFromToFollow && (hasPlanned || isManualToFollow);

        return {
          ...interaction,
          followUp,
          emailOpened: !!emailEvent?.opened_at,
          emailStatus: emailEvent?.status || 'pending',
          lastCallDate,
          isCandidate,
          isToFollow,
        };
      }) || [];

      // Dédup par contact : on garde la ligne la plus récente (interactions déjà triées DESC)
      // et on agrège l'ensemble des brochures téléchargées par ce contact.
      const byContact = new Map<string, any>();
      for (const lead of allLeads) {
        const key = lead.contact_id ?? `anon-${lead.id}`;
        const existing = byContact.get(key);
        if (!existing) {
          byContact.set(key, {
            ...lead,
            allPrograms: [{ program: lead.program, created_at: lead.created_at }],
          });
        } else {
          existing.allPrograms.push({ program: lead.program, created_at: lead.created_at });
        }
      }
      return Array.from(byContact.values());
    },
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  // Update follow-up mutation
  const updateFollowUpMutation = useMutation({
    mutationFn: async ({ 
      interactionId, 
      contactId, 
      callStatus, 
      callNotes, 
      qualification,
      nextFollowUpDate,
      firstCallStatus,
      secondCallStatus,
      manualToFollow,
    }: {
      interactionId: string; 
      contactId: string;
      callStatus?: string;
      callNotes?: string;
      qualification?: string;
      nextFollowUpDate?: Date | null;
      firstCallStatus?: string | null;
      secondCallStatus?: string | null;
      manualToFollow?: boolean;
    }) => {
      const updateData: any = {};
      if (callStatus) updateData.call_status = callStatus;
      if (callNotes !== undefined) updateData.call_notes = callNotes;
      if (qualification) updateData.qualification = qualification;
      if (nextFollowUpDate !== undefined) {
        updateData.next_follow_up_date = nextFollowUpDate?.toISOString() || null;
      }
      if (firstCallStatus !== undefined) updateData.first_call_status = firstCallStatus;
      if (secondCallStatus !== undefined) updateData.second_call_status = secondCallStatus;
      if (manualToFollow !== undefined) updateData.manual_to_follow = manualToFollow;
      // Ne mettre à jour `call_date` que lorsqu'on enregistre réellement un appel
      // (1er ou 2e tentative). Un changement de statut global (Qualifié, Perdu, À relancer…)
      // ne doit plus polluer la date du dernier appel.
      if (firstCallStatus !== undefined || secondCallStatus !== undefined) {
        updateData.call_date = new Date().toISOString();
      }

      // UPSERT atomique sur interaction_id (contrainte UNIQUE en base) :
      // une seule ligne de suivi par demande de brochure, plus de doublons possibles.
      const { error } = await supabase
        .from('brochure_follow_ups')
        .upsert(
          {
            interaction_id: interactionId,
            contact_id: contactId,
            ...updateData,
          },
          { onConflict: 'interaction_id' }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brochure-leads'] });
      queryClient.invalidateQueries({ queryKey: ['crm-brochure-followups-full'] });
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Suivi mis à jour');
    },
    onError: (error) => {
      console.error('Error updating follow-up:', error);
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const deleteInteractionMutation = useMutation({
    mutationFn: async (interactionId: string) => {
      // Delete follow-ups first
      await supabase.from('brochure_follow_ups').delete().eq('interaction_id', interactionId);
      const { error } = await supabase.from('interactions').delete().eq('id', interactionId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brochure-leads'] });
      queryClient.invalidateQueries({ queryKey: ['crm-brochure-followups-full'] });
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Demande de brochure supprimée');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });

  // Mail de relance "vous avez téléchargé notre brochure" : prend des nouvelles
  // du lead et propose 3 portes d'entrée (première / terminale-candidature / JPO),
  // boutons auto-classants signés. Même edge function que la relance Parcoursup.
  const sendBrochureNewsMutation = useMutation({
    mutationFn: async ({ contactId }: { contactId: string }) => {
      const { data, error } = await supabase.functions.invoke('send-candidature-reminder', {
        body: { contactId, template: 'brochure_news' },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brochure-leads'] });
      queryClient.invalidateQueries({ queryKey: ['crm-brochure-followups-full'] });
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Mail de relance brochure envoyé');
    },
    onError: (error: any) => {
      console.error('Error sending brochure news email:', error);
      toast.error(error?.message || "Erreur lors de l'envoi du mail");
    },
  });

  // Statut dérivé prioritaire — voir src/lib/brochureLeadStatus.ts
  const getDerivedStatus = (lead: any): string =>
    getDerivedBrochureStatus({
      ...lead,
      // Inscrit à une JPO à venir → statut « événement » (cf. AdminCRM.upcomingEventContactIds).
      isEvent: lead.contact_id
        ? (upcomingEventContactIds?.has(lead.contact_id) ?? false)
        : false,
    });

  const filteredLeads = brochureLeads?.filter(lead => {
    if (ascensionContactIdSet?.has(lead.contact_id)) return false;
    const contact = lead.contacts as any;
    const matchesSearch = 
      contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const derived = getDerivedStatus(lead);
    const matchesStatus = filterStatus === 'all' || derived === filterStatus;
    const matchesProgram = filterProgram === 'all' || lead.program === filterProgram;
    const matchesUniverse = filterUniverse === 'all' || classifyProgram(lead.program) === filterUniverse;
    const matchesFirstCall = filterFirstCall === 'all' || 
      (filterFirstCall === 'none' ? !lead.followUp?.first_call_status : lead.followUp?.first_call_status === filterFirstCall);
    const matchesSecondCall = filterSecondCall === 'all' || 
      (filterSecondCall === 'none' ? !lead.followUp?.second_call_status : lead.followUp?.second_call_status === filterSecondCall);
    const matchesUserType = filterUserType === 'all' ||
      (filterUserType === 'none' ? !lead.user_type : lead.user_type === filterUserType);
    const contactClasseBucket: NiveauBucket = normalizeNiveau((contact as any)?.classe);
    const matchesStudentLevel = filterStudentLevel === 'all' ||
      (filterStudentLevel === 'none'
        ? contactClasseBucket === 'inconnu'
        : contactClasseBucket === filterStudentLevel);
    return matchesSearch && matchesStatus && matchesProgram && matchesUniverse && matchesFirstCall && matchesSecondCall && matchesUserType && matchesStudentLevel;
  });

  // Stats based on filtered data — utilisent le statut dérivé
  const stats = {
    total: filteredLeads?.length || 0,
    pending: filteredLeads?.filter(l => getDerivedStatus(l) === 'pending').length || 0,
    qualified: filteredLeads?.filter(l => getDerivedStatus(l) === 'qualified').length || 0,
    followUp: filteredLeads?.filter(l => getDerivedStatus(l) === 'follow_up').length || 0,
    toFollow: filteredLeads?.filter(l => getDerivedStatus(l) === 'to_follow').length || 0,
    candidate: filteredLeads?.filter(l => getDerivedStatus(l) === 'candidate').length || 0,
    noAnswer: filteredLeads?.filter(l => getDerivedStatus(l) === 'no_answer').length || 0,
    event: filteredLeads?.filter(l => getDerivedStatus(l) === 'event').length || 0,
  };

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-8 gap-4">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] cursor-pointer" onClick={() => setFilterStatus('all')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total brochures</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] cursor-pointer" onClick={() => setFilterStatus('candidate')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-emerald-400/60">{stats.candidate}</p>
            <p className="text-xs text-muted-foreground">Candidat</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] cursor-pointer" onClick={() => setFilterStatus('no_answer')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-orange-400/60">{stats.noAnswer}</p>
            <p className="text-xs text-muted-foreground">Pas de réponse</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-500/10 border-amber-500/30 cursor-pointer" onClick={() => setFilterStatus('pending')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-amber-400">{stats.pending}</p>
            <p className="text-xs text-amber-400/70">À rappeler</p>
          </CardContent>
        </Card>
        <Card className="bg-indigo-500/10 border-indigo-500/30 cursor-pointer" onClick={() => setFilterStatus('event')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-indigo-400">{stats.event}</p>
            <p className="text-xs text-indigo-400/70">Événement</p>
          </CardContent>
        </Card>
        <Card className="bg-cyan-500/10 border-cyan-500/30 cursor-pointer" onClick={() => setFilterStatus('to_follow')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-cyan-400">{stats.toFollow}</p>
            <p className="text-xs text-cyan-400/70">À suivre</p>
          </CardContent>
        </Card>
        <Card className="bg-green-500/10 border-green-500/30 cursor-pointer" onClick={() => setFilterStatus('qualified')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-green-400">{stats.qualified}</p>
            <p className="text-xs text-green-400/70">Qualifiés</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] cursor-pointer" onClick={() => setFilterStatus('follow_up')}>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fuchsia-400/60">{stats.followUp}</p>
            <p className="text-xs text-muted-foreground">À relancer</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Statut appel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            {Object.entries(derivedStatusConfig).map(([value, config]) => (
              <SelectItem key={value} value={value}>{config.label}</SelectItem>
            ))}
            {Object.entries(callStatusConfig).map(([value, config]) => (
              <SelectItem key={value} value={value}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterProgram} onValueChange={setFilterProgram}>
          <SelectTrigger className="w-full sm:w-48 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Programme" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les programmes</SelectItem>
            {Object.entries(programLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterUniverse} onValueChange={setFilterUniverse}>
          <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Univers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les univers</SelectItem>
            {(Object.entries(UNIVERSE_LABELS) as [Universe, string][]).map(([k, label]) => (
              <SelectItem key={k} value={k}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterFirstCall} onValueChange={setFilterFirstCall}>
          <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="1er appel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">1er appel : Tous</SelectItem>
            <SelectItem value="none">Non renseigné</SelectItem>
            {Object.entries(firstCallOptions).map(([value, config]) => (
              <SelectItem key={value} value={value}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterSecondCall} onValueChange={setFilterSecondCall}>
          <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="2e appel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">2e appel : Tous</SelectItem>
            <SelectItem value="none">Non renseigné</SelectItem>
            {Object.entries(secondCallOptions).map(([value, config]) => (
              <SelectItem key={value} value={value}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterUserType} onValueChange={setFilterUserType}>
          <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Statut contact" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Statut : Tous</SelectItem>
            <SelectItem value="none">Non renseigné</SelectItem>
            {Object.entries(userTypeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStudentLevel} onValueChange={setFilterStudentLevel}>
          <SelectTrigger className="w-full sm:w-44 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Niveau d'études" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Niveau : Tous</SelectItem>
            <SelectItem value="none">Inconnu</SelectItem>
            <SelectItem value="terminale">Terminale</SelectItem>
            <SelectItem value="premiere">Première</SelectItem>
            <SelectItem value="seconde_avant">Seconde et avant</SelectItem>
            <SelectItem value="post_bac">Post-Bac / CPGE</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                <TableHead className="text-muted-foreground">Contact</TableHead>
                <TableHead className="text-muted-foreground">Chaleur</TableHead>
                <TableHead className="text-muted-foreground">Dernier signal</TableHead>
                <TableHead className="text-muted-foreground">Programme</TableHead>
                <TableHead className="text-muted-foreground">Date demande</TableHead>
                <TableHead className="text-muted-foreground">Statut contact</TableHead>
                <TableHead className="text-muted-foreground">Niveau d'études</TableHead>
                <TableHead className="text-muted-foreground">Email</TableHead>
                <TableHead className="text-muted-foreground">1er appel</TableHead>
                <TableHead className="text-muted-foreground">2e appel</TableHead>
                <TableHead className="text-muted-foreground">Dernier appel</TableHead>
                <TableHead className="text-muted-foreground">Statut appel</TableHead>
                <TableHead className="text-muted-foreground">Qualification</TableHead>
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                   <TableCell colSpan={14} className="text-center py-8 text-muted-foreground">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredLeads && filteredLeads.length > 0 ? (
                filteredLeads.map((lead: any) => {
                  const contact = lead.contacts;
                  const callStatus = lead.followUp?.call_status || 'pending';
                  const derivedStatus = getDerivedStatus(lead);
                  // Statut effectivement affiché dans le bouton "Statut appel".
                  // On veut que la couleur corresponde TOUJOURS au libellé visible.
                  // - "candidate" / "to_follow" → overrides visibles
                  // - "no_answer" dérivé → on affiche bien "Pas de réponse" en orange foncé
                  //   (même si la valeur brute en base est "pending")
                  // - sinon → on affiche le statut brut enregistré
                  const displayedStatus =
                    derivedStatus === 'candidate' || derivedStatus === 'to_follow' || derivedStatus === 'event' || derivedStatus === 'no_answer'
                      ? derivedStatus
                      : callStatus;
                  const statusConfig =
                    derivedStatusConfig[displayedStatus] ||
                    callStatusConfig[displayedStatus] ||
                    callStatusConfig['pending'];
                  const StatusIcon = statusConfig?.icon || Phone;
                  const qualification = lead.followUp?.qualification;

                  return (
                    <TableRow 
                      key={lead.id} 
                      className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                      onClick={() => contact && handleContactClick(contact)}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground flex items-center gap-2">
                            <span>{contact?.first_name} {contact?.last_name}</span>
                            {(() => {
                              const src = (contact?.source || '').toLowerCase();
                              const nl = (contact?.nature_lead || '').toLowerCase();
                              return (src === 'chatbot' || src.startsWith('chatbot') || nl.startsWith('chatbot')) ? (
                                <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-400 border-purple-500/30">
                                  🤖 Chatbot
                                </Badge>
                              ) : null;
                            })()}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <Mail className="h-3 w-3" />
                            <span className="truncate max-w-[200px]">{contact?.email}</span>
                          </div>
                          {contact?.phone && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Phone className="h-3 w-3" />
                              <a
                                href={`tel:${contact.phone}`}
                                className="hover:text-primary"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {contact.phone}
                              </a>
                            </div>
                          )}
                          {(contact?.notes || lead.followUp?.call_notes) && (
                            <p className="text-[11px] text-muted-foreground/60 italic mt-1 line-clamp-1 max-w-[250px]">
                              📝 {contact?.notes || lead.followUp?.call_notes}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      {/* Chaleur — mêmes pondérations que l'onglet Priorité Parcoursup (heatScore.ts) */}
                      <TableCell>
                        {(() => {
                          const heat = heatScoreMap?.get(lead.contact_id);
                          return heat ? (
                            <Badge
                              variant="outline"
                              title={`Score de chaleur : ${heat.score}`}
                              className={cn('text-xs whitespace-nowrap', heat.band.color)}
                            >
                              {heat.band.flames} {heat.band.label}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          );
                        })()}
                      </TableCell>
                      {/* Dernier signal (clic mail, ouverture, candidature, JPO…) */}
                      <TableCell className="text-xs">
                        {(() => {
                          const heat = heatScoreMap?.get(lead.contact_id);
                          return heat?.lastSignal ? (
                            <div className="flex flex-col leading-tight">
                              <span className="text-foreground/80">{HEAT_SIGNAL_LABELS[heat.lastSignal.type]}</span>
                              <span
                                className="text-muted-foreground"
                                title={format(heat.lastSignal.at, 'dd MMM yyyy HH:mm', { locale: fr })}
                              >
                                {formatDistanceToNow(heat.lastSignal.at, { locale: fr, addSuffix: true })}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          );
                        })()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Badge variant="outline" className="text-xs">
                            {programLabels[lead.program] || lead.program}
                          </Badge>
                          {lead.allPrograms && lead.allPrograms.length > 1 && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge variant="secondary" className="text-[10px] cursor-help">
                                    +{lead.allPrograms.length - 1}
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <div className="text-xs space-y-1">
                                    <div className="font-medium mb-1">Toutes les brochures téléchargées :</div>
                                    {lead.allPrograms.map((p: any, idx: number) => (
                                      <div key={idx}>
                                        • {programLabels[p.program] || p.program}
                                        <span className="text-muted-foreground ml-2">
                                          {format(new Date(p.created_at), 'dd MMM yyyy', { locale: fr })}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(lead.created_at), 'dd MMM yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell className="text-sm">
                        {lead.user_type ? (
                          <Badge variant="outline" className="text-xs">
                            {userTypeLabels[lead.user_type] || lead.user_type}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm" onClick={(e) => e.stopPropagation()}>
                        {contact?.id ? (
                          <NiveauBadge
                            contactId={contact.id}
                            classe={contact.classe}
                            classeAnnee={contact.classe_annee}
                            inferenceTexts={[contact.notes]}
                            size="sm"
                          />
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {lead.emailOpened ? (
                            <Badge className="bg-green-500/10 text-green-400 border-green-500/30 text-xs">
                              <MailOpen className="h-3 w-3 mr-1" />
                              Ouvert
                            </Badge>
                          ) : (
                            <Badge className="bg-muted text-muted-foreground text-xs">
                              <MailX className="h-3 w-3 mr-1" />
                              Non ouvert
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={lead.followUp?.first_call_status || 'none'}
                          onValueChange={(value) => {
                            updateFollowUpMutation.mutate({
                              interactionId: lead.id,
                              contactId: lead.contact_id,
                              firstCallStatus: value === 'none' ? null : value,
                            });
                          }}
                        >
                          <SelectTrigger className={cn(
                            "w-[140px] h-8 text-xs",
                            lead.followUp?.first_call_status ? firstCallOptions[lead.followUp.first_call_status]?.color : ''
                          )}>
                            <SelectValue placeholder="—" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">—</SelectItem>
                            {Object.entries(firstCallOptions).map(([value, config]) => (
                              <SelectItem key={value} value={value}>{config.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={lead.followUp?.second_call_status || 'none'}
                          onValueChange={(value) => {
                            updateFollowUpMutation.mutate({
                              interactionId: lead.id,
                              contactId: lead.contact_id,
                              secondCallStatus: value === 'none' ? null : value,
                            });
                          }}
                        >
                          <SelectTrigger className={cn(
                            "w-[140px] h-8 text-xs",
                            lead.followUp?.second_call_status ? secondCallOptions[lead.followUp.second_call_status]?.color : ''
                          )}>
                            <SelectValue placeholder="—" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">—</SelectItem>
                            {Object.entries(secondCallOptions).map(([value, config]) => (
                              <SelectItem key={value} value={value}>{config.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-xs">
                        {lead.lastCallDate ? (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <History className="h-3 w-3" />
                            <span title={format(new Date(lead.lastCallDate), 'dd MMM yyyy HH:mm', { locale: fr })}>
                              {formatDistanceToNow(new Date(lead.lastCallDate), { locale: fr, addSuffix: true })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select 
                          value={derivedStatus === 'to_follow' ? 'to_follow' : callStatus}
                          onValueChange={(value) => {
                            if (value === 'to_follow') {
                              updateFollowUpMutation.mutate({
                                interactionId: lead.id,
                                contactId: lead.contact_id,
                                manualToFollow: true,
                              });
                            } else {
                              updateFollowUpMutation.mutate({
                                interactionId: lead.id,
                                contactId: lead.contact_id,
                                callStatus: value,
                                // Reset le marquage manuel si l'admin choisit un autre statut
                                manualToFollow: false,
                              });
                            }
                          }}
                        >
                          <SelectTrigger className={cn("w-[150px] h-8 text-xs", statusConfig?.color)}>
                            <StatusIcon className="h-3 w-3 mr-1 shrink-0" />
                            <span className="truncate flex-1 text-left">{statusConfig.label}</span>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="to_follow">
                              <div className="flex items-center gap-2">
                                <Eye className="h-3 w-3" />
                                À suivre
                              </div>
                            </SelectItem>
                            {Object.entries(callStatusConfig).map(([value, config]) => {
                              const Icon = config.icon;
                              return (
                                <SelectItem key={value} value={value}>
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-3 w-3" />
                                    {config.label}
                                  </div>
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select 
                          value={qualification || 'none'}
                          onValueChange={(value) => {
                            if (value !== 'none') {
                              updateFollowUpMutation.mutate({
                                interactionId: lead.id,
                                contactId: lead.contact_id,
                                qualification: value,
                              });
                            }
                          }}
                        >
                          <SelectTrigger className={cn(
                            "w-[100px] h-8 text-xs",
                            qualification ? qualificationConfig[qualification]?.color : ''
                          )}>
                            <SelectValue placeholder="—" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">—</SelectItem>
                            {Object.entries(qualificationConfig).map(([value, config]) => (
                              <SelectItem key={value} value={value}>
                                {config.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1">
                          {/* Notes popover */}
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className={cn(
                                  "h-8 w-8",
                                  lead.followUp?.call_notes && "text-blue-400"
                                )}
                              >
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80" align="end">
                              <div className="space-y-2">
                                <p className="text-sm font-medium">Notes d'appel</p>
                                <Textarea
                                  placeholder="Ajouter des notes..."
                                  defaultValue={lead.followUp?.call_notes || ''}
                                  className="min-h-[100px]"
                                  onBlur={(e) => {
                                    if (e.target.value !== (lead.followUp?.call_notes || '')) {
                                      updateFollowUpMutation.mutate({
                                        interactionId: lead.id,
                                        contactId: lead.contact_id,
                                        callNotes: e.target.value,
                                      });
                                    }
                                  }}
                                />
                              </div>
                            </PopoverContent>
                          </Popover>
                          
                          {/* Follow-up date popover */}
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className={cn(
                                  "h-8 w-8",
                                  lead.followUp?.next_follow_up_date && "text-purple-400"
                                )}
                              >
                                <CalendarIcon className="h-4 w-4" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="end">
                              <Calendar
                                mode="single"
                                selected={lead.followUp?.next_follow_up_date ? new Date(lead.followUp.next_follow_up_date) : undefined}
                                onSelect={(date) => {
                                  updateFollowUpMutation.mutate({
                                    interactionId: lead.id,
                                    contactId: lead.contact_id,
                                    nextFollowUpDate: date || null,
                                  });
                                }}
                                locale={fr}
                              />
                            </PopoverContent>
                          </Popover>
                          {/* Mail de relance "brochure / nous prenons de vos nouvelles" */}
                          {(() => {
                            const hasEmail = !!contact?.email;
                            const alreadySent = !!(contact as any)?.candidature_reminder_sent_at;
                            const lastType = (contact as any)?.candidature_reminder_type;
                            const sentBrochure = alreadySent && lastType === 'brochure_news';
                            return (
                              <AlertDialog>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        disabled={!hasEmail || sendBrochureNewsMutation.isPending}
                                        className={cn(
                                          "h-8 w-8 text-muted-foreground hover:text-primary",
                                          sentBrochure && "text-green-500"
                                        )}
                                      >
                                        <Send className="h-4 w-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    {!hasEmail
                                      ? 'Pas d\'email pour ce contact'
                                      : sentBrochure
                                        ? 'Mail brochure déjà envoyé — renvoyer ?'
                                        : 'Envoyer le mail de relance brochure'}
                                  </TooltipContent>
                                </Tooltip>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Envoyer le mail de relance brochure ?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Un mail « vous avez téléchargé notre brochure » sera envoyé à {contact?.first_name} {contact?.last_name} ({contact?.email}).
                                      Il propose 3 boutons : première, terminale (discuter de la candidature) ou s'inscrire à une journée portes ouvertes.
                                      {alreadySent && (
                                        <span className="mt-2 block text-amber-600">
                                          ⚠️ Un mail de relance a déjà été envoyé à ce contact{lastType ? ` (${lastType})` : ''}.
                                        </span>
                                      )}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => sendBrochureNewsMutation.mutate({ contactId: lead.contact_id })}
                                      disabled={!hasEmail}
                                    >
                                      Envoyer le mail
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            );
                          })()}

                          {/* Delete button */}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer cette demande ?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  La demande de brochure de {contact?.first_name} {contact?.last_name} sera supprimée définitivement.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteInteractionMutation.mutate(lead.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={14} className="text-center py-8 text-muted-foreground">
                    Aucune demande de brochure
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default BrochureLeadsTable;
