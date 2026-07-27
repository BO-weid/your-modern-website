import { useState, useEffect, useCallback, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useToggleAscensionFlag } from '@/hooks/useAscensionPipe';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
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
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { 
  FileText, Calendar, Search, ExternalLink, GripVertical, 
  Settings2, ChevronDown, Phone, Mail, MapPin, School, 
  MessageSquare, Clock, User, CheckCircle, AlertCircle, Palette, Trophy,
  Upload, Plus, Trash2, Pencil, Save, X, Move, GraduationCap, Flag, Share2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, startOfMonth, startOfDay, endOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import PartialCandidaturesTable from '@/components/admin/PartialCandidaturesTable';
import PartialCandidaturesKanban from '@/components/admin/PartialCandidaturesKanban';
import { LayoutGrid, List } from 'lucide-react';
import CandidaturesDashboard from '@/components/admin/candidatures/CandidaturesDashboard';
import AddCandidatureDialog from '@/components/admin/AddCandidatureDialog';
import AddActivityDialog from '@/components/admin/AddActivityDialog';
import { MathTestTab } from '@/components/math-test/MathTestTab';
import { useReviewsByCandidature, type ProfessorReview } from '@/hooks/useProfessorReviews';
import { useInboxEmails, type InboxEmail } from '@/hooks/useInboxEmails';
import { useCandidatureColumnPrefs } from '@/hooks/useCandidatureColumnPrefs';

// Inline component for professor reviews in admin panel
const ProfessorReviewsPanel = ({ candidatureId }: { candidatureId: string }) => {
  const { data: reviews = [], isLoading } = useReviewsByCandidature(candidatureId);

  const verdictConfig: Record<string, { label: string; className: string }> = {
    favorable: { label: 'Favorable', className: 'bg-emerald-600 text-white' },
    reserve: { label: 'Réservé', className: 'bg-amber-600 text-white' },
    defavorable: { label: 'Défavorable', className: 'bg-red-600 text-white' },
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <GraduationCap className="w-10 h-10 mx-auto mb-3 opacity-40" />
        <p className="text-sm">Aucun avis de professeur pour cette candidature</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {reviews.length} avis de professeur{reviews.length > 1 ? 's' : ''}
      </p>
      {reviews.map((review: ProfessorReview) => {
        const config = verdictConfig[review.verdict] || { label: review.verdict, className: 'bg-gray-600' };
        return (
          <div
            key={review.id}
            className="p-3 rounded-lg bg-[hsl(220,20%,16%)] border border-[hsl(220,20%,22%)] space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm text-foreground">
                  {review.professor?.name || 'Professeur'}
                </span>
                {review.professor?.subject && (
                  <span className="text-xs text-muted-foreground">({review.professor.subject})</span>
                )}
              </div>
              <Badge className={config.className}>{config.label}</Badge>
            </div>
            {review.comment && (
              <p className="text-sm text-muted-foreground pl-6">{review.comment}</p>
            )}
            <p className="text-xs text-muted-foreground pl-6">
              {new Date(review.updated_at).toLocaleDateString('fr-FR', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </p>
          </div>
        );
      })}
    </div>
  );
};

// Inline component for candidature emails in admin panel
const CandidatureEmailsPanel = ({ candidatureId }: { candidatureId: string }) => {
  const { data: emails, isLoading } = useQuery({
    queryKey: ['candidature-emails', candidatureId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inbox_emails')
        .select('id, from_email, from_name, to_email, subject, body_text, received_at, status, direction, attachments')
        .eq('candidature_id', candidatureId)
        .order('received_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!candidatureId,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
      </div>
    );
  }

  if (!emails || emails.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Mail className="w-10 h-10 mx-auto mb-3 opacity-40" />
        <p className="text-sm">Aucun email lié à cette candidature</p>
        <p className="text-xs mt-1">Les emails sont automatiquement liés quand un contact a une candidature active.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {emails.length} email{emails.length > 1 ? 's' : ''} lié{emails.length > 1 ? 's' : ''}
      </p>
      {emails.map((email) => (
        <div
          key={email.id}
          className="p-3 rounded-lg bg-[hsl(220,20%,16%)] border border-[hsl(220,20%,22%)] space-y-1"
        >
          <div className="flex items-center gap-2 text-sm">
            {email.direction === 'outgoing' ? (
              <Badge variant="outline" className="text-xs border-green-500/30 text-green-400">Envoyé</Badge>
            ) : (
              <Badge variant="outline" className="text-xs border-blue-500/30 text-blue-400">Reçu</Badge>
            )}
            <span className="font-medium truncate">{email.from_name || email.from_email}</span>
            <span className="text-muted-foreground text-xs ml-auto">
              {format(new Date(email.received_at), 'dd/MM/yyyy HH:mm', { locale: fr })}
            </span>
          </div>
          <p className="text-sm font-medium">{email.subject || '(Sans objet)'}</p>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {email.body_text?.substring(0, 200)}
          </p>
          {email.attachments && (Array.isArray(email.attachments) ? email.attachments : []).length > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <FileText className="h-3 w-3" />
              {(Array.isArray(email.attachments) ? email.attachments : []).length} pièce(s) jointe(s)
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export type DatePreset = '7days' | '30days' | 'thisMonth' | 'all';

type CandidatureStatus = 
  | 'en_cours' | 'complete' | 'en_review' | 'entretien_planifie' | 'entretien_passe' 
  | 'accepte' | 'refuse' | 'liste_attente' | 'inscrit' | 'abandonne'
  | 'acompte_verse' | 'inscription_finalisee' | 'proposition_acceptee' | 'proposition_acceptation'
  | 'entretien_fixe' | 'test_maths_fixe' | 'contacte' | 'admissible' | 'en_attente'
  | 'attend_resultats_admission' | 'attend_post_ps' | 'recontacte_apres_ps' | 'a_ete_recontacte'
  | 'attend_resultats_parcoursup' | 'delai_depasse' | 'attend_resultats_bac' | 'proposition_declinee' | 'desinscription';

// All statuses with labels and colors
const allStatuses: { id: CandidatureStatus; label: string; color: string }[] = [
  { id: 'en_cours', label: 'En cours', color: 'bg-yellow-500/20 text-yellow-400' },
  { id: 'contacte', label: 'Contacté', color: 'bg-sky-500/20 text-sky-400' },
  { id: 'a_ete_recontacte', label: 'A été recontacté(e)', color: 'bg-cyan-500/20 text-cyan-400' },
  { id: 'recontacte_apres_ps', label: 'Nous a recontacté après PS', color: 'bg-blue-400/20 text-blue-300' },
  { id: 'entretien_fixe', label: 'Entretien fixé', color: 'bg-violet-500/20 text-violet-400' },
  { id: 'test_maths_fixe', label: 'Test de maths fixé', color: 'bg-indigo-500/20 text-indigo-400' },
  { id: 'entretien_planifie', label: 'Entretien planifié', color: 'bg-purple-500/20 text-purple-400' },
  { id: 'entretien_passe', label: 'Entretien passé', color: 'bg-purple-600/20 text-purple-300' },
  { id: 'admissible', label: 'Admissible', color: 'bg-teal-500/20 text-teal-400' },
  { id: 'en_attente', label: 'En attente', color: 'bg-orange-400/20 text-orange-300' },
  { id: 'attend_resultats_admission', label: "Attend résultats d'admission", color: 'bg-orange-500/20 text-orange-400' },
  { id: 'attend_post_ps', label: 'Attend encore post PS', color: 'bg-orange-600/20 text-orange-300' },
  { id: 'attend_resultats_parcoursup', label: 'Attend résultats Parcoursup', color: 'bg-amber-600/20 text-amber-300' },
  { id: 'attend_resultats_bac', label: 'Attend résultats bac', color: 'bg-yellow-600/20 text-yellow-300' },
  { id: 'liste_attente', label: "Liste d'attente", color: 'bg-amber-500/20 text-amber-400' },
  { id: 'proposition_acceptation', label: "Proposition d'acceptation", color: 'bg-lime-500/20 text-lime-400' },
  { id: 'proposition_acceptee', label: 'Proposition acceptée', color: 'bg-green-500/20 text-green-400' },
  { id: 'acompte_verse', label: 'Acompte versé', color: 'bg-emerald-500/20 text-emerald-400' },
  { id: 'inscription_finalisee', label: 'Inscription finalisée', color: 'bg-green-600/20 text-green-400' },
  { id: 'inscrit', label: 'Inscrit', color: 'bg-green-700/20 text-green-300' },
  { id: 'accepte', label: 'Acceptée', color: 'bg-green-500/20 text-green-400' },
  { id: 'complete', label: 'Complète', color: 'bg-blue-500/20 text-blue-400' },
  { id: 'en_review', label: 'En review', color: 'bg-blue-600/20 text-blue-300' },
  { id: 'delai_depasse', label: 'Délai dépassé sans réponse', color: 'bg-rose-500/20 text-rose-400' },
  { id: 'proposition_declinee', label: 'Proposition déclinée', color: 'bg-red-400/20 text-red-300' },
  { id: 'refuse', label: 'Refusée', color: 'bg-red-500/20 text-red-400' },
  { id: 'desinscription', label: 'Désinscription', color: 'bg-gray-500/20 text-gray-400' },
  { id: 'abandonne', label: 'Abandonné', color: 'bg-gray-600/20 text-gray-300' },
];

// Default visible columns
const defaultVisibleStatuses: CandidatureStatus[] = [
  'en_cours', 'contacte', 'entretien_fixe', 'admissible', 
  'proposition_acceptation', 'proposition_acceptee', 'acompte_verse', 'inscription_finalisee'
];

const niveauLabels: Record<string, string> = {
  'terminale': 'Terminale',
  'bac+1': 'Bac+1 (réorientation)',
  'bac+2': 'Bac+2 (admission directe 2ᵉ année)',
  '2a-directe': 'Admission directe en 2ᵉ année (MP/PC)',
  'cube': 'Cube / 5-2',
  'bac-obtenu': 'Bac obtenu',
};

const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa MPSI/MP',
  'prepa-pcsi': 'Prépa PCSI',
  'school-talents': 'School Talents',
  'WeiD Prépa ECG': 'Prépa ECG',
  'WeiD Prépa MPSI/MP2I': 'Prépa MPSI/MP',
  'WeiD Prépa PCSI': 'Prépa PCSI',
  'WeiD School Talents': 'School Talents',
  // Valeurs génériques / héritées (imports CSV·Tally, ancien formulaire) qui ne
  // distinguent pas MPSI de PCSI : on les signale « à préciser » pour inciter à
  // reclasser la candidature (panneau Formation & Scolarité → Programme).
  'prepa-scientifique': 'Prépa Scientifique (à préciser MPSI/PCSI)',
  'Prépa Scientifique': 'Prépa Scientifique (à préciser MPSI/PCSI)',
  'WeiD Prépa Scientifique': 'Prépa Scientifique (à préciser MPSI/PCSI)',
  'Non spécifié': 'Programme non spécifié',
};

const CUSTOM_COLUMN_COLOR = 'bg-slate-500/20 text-slate-300';


const AdminCandidatures = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProgram, setFilterProgram] = useState<string>('all');
  const [filterType, setFilterType] = useState<'all' | 'complete' | 'partial'>('all');
  const [partialViewMode, setPartialViewMode] = useState<'table' | 'kanban'>('table');
  const [selectedCandidature, setSelectedCandidature] = useState<any>(null);
  const ascensionToggle = useToggleAscensionFlag();
  const { data: ascensionContactIds } = useQuery({
    queryKey: ['ascension-dossier-contact-ids'],
    queryFn: async () => {
      const { data, error } = await supabase.from('ascension_dossiers' as never).select('contact_id');
      if (error) throw error;
      return new Set(((data ?? []) as Array<{ contact_id: string }>).map((d) => d.contact_id));
    },
  });
  const [notes, setNotes] = useState('');

  // Column preferences (visibility, order, renames, custom columns and their
  // assignments) — persisted per user in user_ui_preferences so they survive
  // across sessions, browsers and devices.
  const {
    visibleStatuses,
    setVisibleStatuses,
    columnOrder,
    setColumnOrder,
    columnLabels,
    setColumnLabels,
    customColumns,
    setCustomColumns,
    customAssignments,
    setCustomAssignments,
  } = useCandidatureColumnPrefs(defaultVisibleStatuses);

  const [renamingColumn, setRenamingColumn] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const assignToCustomColumn = (candidatureId: string, columnId: string | null) => {
    setCustomAssignments(prev => {
      const next = { ...prev };
      if (columnId) next[candidatureId] = columnId;
      else delete next[candidatureId];
      return next;
    });
  };

  const combinedStatuses = [...allStatuses, ...customColumns] as { id: string; label: string; color: string }[];

  const getStatusInfo = useCallback(
    (statusId: string) =>
      combinedStatuses.find(s => s.id === statusId) || { id: statusId, label: statusId, color: 'bg-gray-500/20 text-gray-400' },
    [customColumns],
  );

  const getColumnLabel = useCallback(
    (id: string, fallback: string) => columnLabels[id]?.trim() || fallback,
    [columnLabels],
  );

  const saveColumnLabel = (id: string, label: string) => {
    setColumnLabels(prev => {
      const next = { ...prev };
      const trimmed = label.trim();
      if (!trimmed) delete next[id];
      else next[id] = trimmed;
      return next;
    });
  };
  const resetColumnLabel = (id: string) => saveColumnLabel(id, '');

  const addCustomColumn = () => {
    const id = `custom_${Date.now()}`;
    const label = `Nouvelle colonne ${customColumns.length + 1}`;
    setCustomColumns(prev => [...prev, { id, label, color: CUSTOM_COLUMN_COLOR }]);
    setVisibleStatuses(prev => [...prev, id as CandidatureStatus]);
    setRenamingColumn(id);
    setRenameValue(label);
  };

  const deleteCustomColumn = (id: string) => {
    setCustomColumns(prev => prev.filter(c => c.id !== id));
    setVisibleStatuses(prev => prev.filter(s => s !== id));
    setColumnOrder(prev => prev.filter(s => s !== id));
    setColumnLabels(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCustomAssignments(prev => {
      const next: Record<string, string> = {};
      for (const [cid, col] of Object.entries(prev)) {
        if (col !== id) next[cid] = col;
      }
      return next;
    });
  };


  // Edit mode state for contact info
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [editedContact, setEditedContact] = useState<{
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    ville: string;
    code_postal: string;
    lycee_origine: string;
  }>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    ville: '',
    code_postal: '',
    lycee_origine: '',
  });

  // Edit mode state for formation info
  const [isEditingFormation, setIsEditingFormation] = useState(false);
  const [editedFormation, setEditedFormation] = useState<{
    program: string;
    niveau: string;
    majeures: string;
    classe: string;
    date_naissance: string;
    lv1: string;
    lv2: string;
    specialites: string;
  }>({
    program: '',
    niveau: '',
    majeures: '',
    classe: '',
    date_naissance: '',
    lv1: '',
    lv2: '',
    specialites: '',
  });

  // Delete confirmation state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [addInteractionOpen, setAddInteractionOpen] = useState(false);

  // Date filter states for partial candidatures
  const [datePreset, setDatePreset] = useState<DatePreset>('7days');
  const [dateFrom, setDateFrom] = useState<Date>(() => startOfDay(subDays(new Date(), 7)));
  const [dateTo, setDateTo] = useState<Date>(() => endOfDay(new Date()));

  // Update dates when preset changes
  const handleDatePresetChange = (preset: DatePreset) => {
    setDatePreset(preset);
    const now = new Date();
    switch (preset) {
      case '7days':
        setDateFrom(startOfDay(subDays(now, 7)));
        setDateTo(endOfDay(now));
        break;
      case '30days':
        setDateFrom(startOfDay(subDays(now, 30)));
        setDateTo(endOfDay(now));
        break;
      case 'thisMonth':
        setDateFrom(startOfDay(startOfMonth(now)));
        setDateTo(endOfDay(now));
        break;
      case 'all':
        setDateFrom(new Date(2020, 0, 1));
        setDateTo(endOfDay(now));
        break;
    }
  };

  const handleDateFromChange = (date: Date | undefined) => {
    if (date) {
      setDateFrom(startOfDay(date));
      setDatePreset('all');
    }
  };

  const handleDateToChange = (date: Date | undefined) => {
    if (date) {
      setDateTo(endOfDay(date));
      setDatePreset('all');
    }
  };

  const resetDateFilters = () => {
    handleDatePresetChange('7days');
  };

  const { data: candidatures, isLoading } = useQuery({
    queryKey: ['admin-candidatures'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          *,
          contacts (
            id,
            first_name,
            last_name,
            email,
            phone,
            lycee_origine,
            ville,
            classe,
            code_postal,
            date_naissance,
            specialites,
            lv1,
            lv2
          )
        `)
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  // Signaux d'appel (contact-level, paginé .range sans .in — pattern éprouvé)
  // + mails de relance candidature : servent à détecter les partielles
  // « silencieuses » (bouton « Passer en abandonné »).
  const { data: followUpsRows } = useQuery({
    queryKey: ['admin-candidatures-followups'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('brochure_follow_ups')
          .select('contact_id, call_status, call_date, first_call_status, second_call_status, updated_at')
          .order('contact_id', { ascending: true })
          .order('updated_at', { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        all.push(...data);
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return all;
    },
  });

  const { data: reminderEmails } = useQuery({
    queryKey: ['admin-candidatures-reminder-emails'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select('contact_id, sent_at, opened_at')
        .like('email_type', 'candidature_reminder%');
      if (error) throw error;
      return data || [];
    },
  });

  // ── Candidatures partielles « silencieuses » ───────────────────────────────
  // Critère validé (07/2026) : ≥ 2 sollicitations sans succès (appels sans
  // réponse + mails de relance cumulés) ET aucun signe de vie depuis 21 jours
  // (dossier non touché, aucun mail de relance ouvert, pas d'appel abouti) ET
  // dernière sollicitation vieille d'au moins 7 jours (on laisse le temps de
  // répondre à la dernière relance). Les « Parti ailleurs » sont gérés à part
  // (trigger abandon_candidatures_on_lost en base).
  const silentPartials = useMemo(() => {
    const now = Date.now();
    const D7 = 7 * 24 * 3600 * 1000;
    const D21 = 21 * 24 * 3600 * 1000;
    const noResp = new Set(['no_response', 'no_answer', 'voicemail']);

    // Dernier follow-up par contact (lignes déjà triées updated_at desc par contact).
    const fuByContact = new Map<string, any>();
    (followUpsRows || []).forEach((f: any) => {
      if (!f.contact_id) return;
      if (!fuByContact.has(f.contact_id)) fuByContact.set(f.contact_id, f);
    });

    const remindersByContact = new Map<string, { sent: number[]; opened: number[] }>();
    (reminderEmails || []).forEach((e: any) => {
      if (!e.contact_id) return;
      const b = remindersByContact.get(e.contact_id) || { sent: [], opened: [] };
      if (e.sent_at) b.sent.push(new Date(e.sent_at).getTime());
      if (e.opened_at) b.opened.push(new Date(e.opened_at).getTime());
      remindersByContact.set(e.contact_id, b);
    });

    return (candidatures || []).filter((c: any) => {
      if (c.submitted_at !== null) return false;
      if (['abandonne', 'inscrit', 'accepte', 'refuse'].includes(c.status)) return false;
      const cid = c.contact_id;
      if (!cid) return false;
      const fu = fuByContact.get(cid);
      // Échange réel en cours ou issue déjà actée → pas « silencieux ».
      if (fu && ['qualified', 'follow_up', 'lost'].includes(fu.call_status)) return false;

      const rem = remindersByContact.get(cid) || { sent: [], opened: [] };
      const callAttempts =
        (fu && noResp.has(fu.first_call_status) ? 1 : 0) +
        (fu && noResp.has(fu.second_call_status) ? 1 : 0) +
        (fu && fu.call_status === 'no_answer' && !fu.first_call_status && !fu.second_call_status ? 1 : 0);
      const sollicitations = callAttempts + rem.sent.length;
      if (sollicitations < 2) return false;

      const lastSollicitation = Math.max(
        0,
        ...rem.sent,
        fu?.call_date ? new Date(fu.call_date).getTime() : 0,
      );
      if (lastSollicitation && now - lastSollicitation < D7) return false;

      const hasDoneCall = fu && (fu.first_call_status === 'done' || fu.second_call_status === 'done');
      const lastSign = Math.max(
        c.updated_at ? new Date(c.updated_at).getTime() : 0,
        ...rem.opened,
        hasDoneCall && fu?.call_date ? new Date(fu.call_date).getTime() : 0,
      );
      return now - lastSign >= D21;
    });
  }, [candidatures, followUpsRows, reminderEmails]);

  const [silentDialogOpen, setSilentDialogOpen] = useState(false);
  const abandonSilentMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      // Chunké pour rester sous la limite d'URL PostgREST (~8 KB).
      for (let i = 0; i < ids.length; i += 100) {
        const slice = ids.slice(i, i + 100);
        const { error } = await supabase
          .from('candidatures')
          .update({ status: 'abandonne' })
          .in('id', slice);
        if (error) throw error;
      }
    },
    onSuccess: (_d, ids) => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      queryClient.invalidateQueries({ queryKey: ['candidatures-with-source'] });
      queryClient.invalidateQueries({ queryKey: ['crm-candidatures'] });
      toast({
        title: 'Candidatures abandonnées',
        description: `${ids.length} candidature(s) silencieuse(s) passée(s) en « Abandonné ».`,
      });
      setSilentDialogOpen(false);
    },
    onError: (e: any) =>
      toast({ title: 'Erreur', description: e?.message || 'Mise à jour impossible', variant: 'destructive' }),
  });

  // Realtime subscription for candidatures updates
  useEffect(() => {
    const channel = supabase
      .channel('candidatures-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'candidatures' }, () => {
        queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Fetch all contacts with the same email to aggregate CRM data
  const { data: allContactsWithEmail } = useQuery({
    queryKey: ['contacts-by-email', selectedCandidature?.contacts?.email],
    queryFn: async () => {
      if (!selectedCandidature?.contacts?.email) return [];
      const { data, error } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', selectedCandidature.contacts.email);
      
      if (error) throw error;
      return data?.map(c => c.id) || [];
    },
    enabled: !!selectedCandidature?.contacts?.email,
  });

  // Fetch interactions for all contacts with same email
  const { data: interactions } = useQuery({
    queryKey: ['candidature-interactions', selectedCandidature?.contacts?.email, allContactsWithEmail],
    queryFn: async () => {
      if (!allContactsWithEmail || allContactsWithEmail.length === 0) return [];
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .in('contact_id', allContactsWithEmail)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!allContactsWithEmail && allContactsWithEmail.length > 0,
  });

  // Fetch email events for all contacts with same email
  const { data: emailEvents } = useQuery({
    queryKey: ['candidature-emails', selectedCandidature?.contacts?.email, allContactsWithEmail],
    queryFn: async () => {
      if (!allContactsWithEmail || allContactsWithEmail.length === 0) return [];
      const { data, error } = await supabase
        .from('email_events')
        .select('*')
        .in('contact_id', allContactsWithEmail)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!allContactsWithEmail && allContactsWithEmail.length > 0,
  });

  // Fetch parents for selected candidature
  const { data: parents } = useQuery({
    queryKey: ['candidature-parents', selectedCandidature?.contacts?.id],
    queryFn: async () => {
      if (!selectedCandidature?.contacts?.id) return [];
      const { data, error } = await supabase
        .from('parents')
        .select('*')
        .eq('contact_id', selectedCandidature.contacts.id);
      
      if (error) throw error;
      return data;
    },
    enabled: !!selectedCandidature?.contacts?.id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: CandidatureStatus }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
    },
    // Optimistic : la carte reste dans la colonne cible pendant l'aller-retour
    // Supabase, sinon le drag & drop semble « annulé » le temps du refetch.
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-candidatures'] });
      const previous = queryClient.getQueryData<any[]>(['admin-candidatures']);
      queryClient.setQueryData<any[]>(['admin-candidatures'], old =>
        old?.map(c => (c.id === id ? { ...c, status } : c))
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['admin-candidatures'], context.previous);
      }
      toast({ title: 'Erreur lors de la mise à jour du statut', variant: 'destructive' });
    },
    onSuccess: () => {
      toast({ title: 'Statut mis à jour' });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ notes_admin: notes })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Notes enregistrées' });
    },
  });

  // Delete candidature mutation
  const deleteCandidatureMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data: candidature, error: fetchError } = await supabase
        .from('candidatures')
        .select('bulletins_urls, copies_bac_urls, cv_url, lettre_motivation_url, releve_concours_url, lettre_recommandation_url')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      const filesToDelete = [
        ...(candidature?.bulletins_urls || []),
        ...(candidature?.copies_bac_urls || []),
        candidature?.cv_url,
        candidature?.lettre_motivation_url,
        candidature?.releve_concours_url,
        candidature?.lettre_recommandation_url,
      ].filter((path): path is string => Boolean(path) && !path.startsWith('http'));
      
      if (filesToDelete.length > 0) {
        await supabase.storage
          .from('candidatures-documents')
          .remove(filesToDelete);
      }
      
      const { error } = await supabase
        .from('candidatures')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      setSelectedCandidature(null);
      setIsDeleteDialogOpen(false);
      toast({ title: 'Candidature supprimée' });
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Delete document mutation
  const deleteDocumentMutation = useMutation({
    mutationFn: async ({ 
      candidatureId, 
      docType, 
      docPath, 
      index 
    }: { 
      candidatureId: string;
      docType: 'bulletin' | 'copie_bac' | 'cv' | 'lettre' | 'releve_concours' | 'lettre_recommandation';
      docPath: string;
      index?: number;
    }) => {
      if (!docPath.startsWith('http')) {
        await supabase.storage
          .from('candidatures-documents')
          .remove([docPath]);
      }
      
      if (docType === 'bulletin') {
        const current = selectedCandidature?.bulletins_urls || [];
        const updated = current.filter((_: string, i: number) => i !== index);
        const { error } = await supabase
          .from('candidatures')
          .update({ bulletins_urls: updated })
          .eq('id', candidatureId);
        if (error) throw error;
      } else if (docType === 'copie_bac') {
        const current = selectedCandidature?.copies_bac_urls || [];
        const updated = current.filter((_: string, i: number) => i !== index);
        const { error } = await supabase
          .from('candidatures')
          .update({ copies_bac_urls: updated })
          .eq('id', candidatureId);
        if (error) throw error;
      } else if (docType === 'cv') {
        const { error } = await supabase
          .from('candidatures')
          .update({ cv_url: null })
          .eq('id', candidatureId);
        if (error) throw error;
      } else if (docType === 'lettre') {
        const { error } = await supabase
          .from('candidatures')
          .update({ lettre_motivation_url: null })
          .eq('id', candidatureId);
        if (error) throw error;
      } else if (docType === 'releve_concours') {
        const { error } = await supabase
          .from('candidatures')
          .update({ releve_concours_url: null })
          .eq('id', candidatureId);
        if (error) throw error;
      } else if (docType === 'lettre_recommandation') {
        const { error } = await supabase
          .from('candidatures')
          .update({ lettre_recommandation_url: null })
          .eq('id', candidatureId);
        if (error) throw error;
      }
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Document supprimé' });
      
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Update contact mutation
  const updateContactMutation = useMutation({
    mutationFn: async ({ 
      contactId, 
      data 
    }: { 
      contactId: string; 
      data: Partial<{
        first_name: string;
        last_name: string;
        email: string;
        phone: string;
        ville: string;
        code_postal: string;
        lycee_origine: string;
      }>; 
    }) => {
      const { error } = await supabase
        .from('contacts')
        .update(data)
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      setIsEditingContact(false);
      toast({ title: 'Contact mis à jour' });
      
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Update formation/scolarité mutation
  const updateFormationMutation = useMutation({
    mutationFn: async ({ 
      candidatureId,
      contactId,
      candidatureData,
      contactData,
    }: { 
      candidatureId: string;
      contactId: string;
      candidatureData: { program?: string; niveau: string | null; majeures: string[] | null };
      contactData: { classe: string | null; date_naissance: string | null; lv1: string | null; lv2: string | null; specialites: string[] | null };
    }) => {
      const { error: candError } = await supabase
        .from('candidatures')
        .update(candidatureData as any)
        .eq('id', candidatureId);
      if (candError) throw candError;

      const { error: contactError } = await supabase
        .from('contacts')
        .update(contactData)
        .eq('id', contactId);
      if (contactError) throw contactError;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      setIsEditingFormation(false);
      toast({ title: 'Formation & Scolarité mis à jour' });
      
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Marquer une candidature comme complète / partielle (renseigne ou efface submitted_at).
  // Utile pour les candidatures importées (CSV·Tally) restées à submitted_at = null :
  // sans ça, une candidature pourtant aboutie reste affichée « Partielle » à vie.
  const updateSubmissionStatusMutation = useMutation({
    mutationFn: async ({ candidatureId, markComplete }: { candidatureId: string; markComplete: boolean }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({
          submitted_at: markComplete ? new Date().toISOString() : null,
          status: markComplete ? 'complete' : 'en_cours',
        } as any)
        .eq('id', candidatureId);
      if (error) throw error;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Statut de soumission mis à jour' });
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Update math test mutation
  const updateMathTestMutation = useMutation({
    mutationFn: async ({ 
      candidatureId, 
      testDate, 
      testPassed 
    }: { 
      candidatureId: string; 
      testDate: string | null;
      testPassed: boolean | null;
    }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ 
          test_maths_date: testDate,
          test_maths_passed: testPassed,
        })
        .eq('id', candidatureId);
      if (error) throw error;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Test de maths mis à jour' });
      
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Update interview date mutation
  const updateInterviewDateMutation = useMutation({
    mutationFn: async ({ 
      candidatureId, 
      interviewDate 
    }: { 
      candidatureId: string; 
      interviewDate: string | null;
    }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ interview_date: interviewDate } as any)
        .eq('id', candidatureId);
      if (error) throw error;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Date d\'entretien mise à jour' });
      
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Update inscription finalisée mutation
  const updateInscriptionFinalisee = useMutation({
    mutationFn: async ({ 
      candidatureId, 
      inscriptionFinalisee 
    }: { 
      candidatureId: string; 
      inscriptionFinalisee: boolean;
    }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ inscription_finalisee: inscriptionFinalisee } as any)
        .eq('id', candidatureId);
      if (error) throw error;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Inscription mise à jour' });
      
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  // Update Parcoursup relance flag
  const updateParcoursupRelance = useMutation({
    mutationFn: async ({ candidatureId, value }: { candidatureId: string; value: boolean }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ parcoursup_relance: value } as any)
        .eq('id', candidatureId);
      if (error) throw error;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Flag Parcoursup mis à jour' });
      if (selectedCandidature) {
        const { data: refreshed } = await supabase
          .from('candidatures')
          .select(`*, contacts (*)`)
          .eq('id', selectedCandidature.id)
          .single();
        if (refreshed) setSelectedCandidature(refreshed);
      }
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  // Upload additional document
  const handleAdditionalDocUpload = async (file: File, docType: 'bulletin' | 'cv' | 'lettre' | 'autre') => {
    if (!selectedCandidature) return;
    
    setIsUploadingDoc(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${selectedCandidature.id}/${docType}-admin-${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('candidatures-documents')
        .upload(fileName, file);
      
      if (uploadError) throw uploadError;

      if (docType === 'bulletin') {
        const currentBulletins = selectedCandidature.bulletins_urls || [];
        await supabase
          .from('candidatures')
          .update({ bulletins_urls: [...currentBulletins, fileName] })
          .eq('id', selectedCandidature.id);
      } else if (docType === 'cv') {
        await supabase
          .from('candidatures')
          .update({ cv_url: fileName })
          .eq('id', selectedCandidature.id);
      } else if (docType === 'lettre') {
        await supabase
          .from('candidatures')
          .update({ lettre_motivation_url: fileName })
          .eq('id', selectedCandidature.id);
      }

      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Document ajouté avec succès' });
      
      const { data: refreshed } = await supabase
        .from('candidatures')
        .select(`*, contacts (*)`)
        .eq('id', selectedCandidature.id)
        .single();
      if (refreshed) setSelectedCandidature(refreshed);
      
    } catch (error: any) {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const filteredCandidatures = candidatures?.filter(c => {
    const matchesSearch = searchTerm === '' || 
      c.contacts?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contacts?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contacts?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesProgram = filterProgram === 'all' || 
      c.program?.toLowerCase() === filterProgram.toLowerCase() || 
      c.program?.toLowerCase().includes(filterProgram.toLowerCase());
    
    // « Partielles » = non soumises ET pas abandonnées : une candidature passée
    // en 'abandonne' (bouton mail, contact « Parti ailleurs », nettoyage) sort
    // de la liste de travail — elle reste visible via « Toutes » / son statut.
    const matchesType = filterType === 'all' ||
      (filterType === 'complete' && c.submitted_at !== null) ||
      (filterType === 'partial' && c.submitted_at === null && c.status !== 'abandonne');

    return matchesSearch && matchesProgram && matchesType;
  });

  const partialCount = candidatures?.filter(c => c.submitted_at === null && c.status !== 'abandonne').length || 0;
  const completeCount = candidatures?.filter(c => c.submitted_at !== null).length || 0;

  const getCandidaturesByStatus = (status: string) => {
    if (!filteredCandidatures) return [];
    const ascSet = ascensionContactIds ?? new Set<string>();
    const isAsc = (c: any) => ascSet.has(c.contacts?.id ?? c.contact_id);
    let list: typeof filteredCandidatures;
    if (status === 'ascension') {
      list = filteredCandidatures.filter(c => isAsc(c));
    } else if (status.startsWith('custom_')) {
      list = filteredCandidatures.filter(c => customAssignments[c.id] === status && !isAsc(c));
    } else {
      list = filteredCandidatures.filter(c => c.status === status && !customAssignments[c.id] && !isAsc(c));
    }
    return list.sort((a, b) => {
      const aDate = new Date(a.updated_at || a.created_at).getTime();
      const bDate = new Date(b.updated_at || b.created_at).getTime();
      return bDate - aDate;
    });
  };

  const [detailDefaultTab, setDetailDefaultTab] = useState("info");

  const openCandidatureDetail = (candidature: any, defaultTab: string = "info") => {
    setSelectedCandidature(candidature);
    setDetailDefaultTab(defaultTab);
    setNotes(candidature.notes_admin || '');
    setIsEditingContact(false);
    setIsEditingFormation(false);
    setEditedContact({
      first_name: candidature.contacts?.first_name || '',
      last_name: candidature.contacts?.last_name || '',
      email: candidature.contacts?.email || '',
      phone: candidature.contacts?.phone || '',
      ville: candidature.contacts?.ville || '',
      code_postal: candidature.contacts?.code_postal || '',
      lycee_origine: candidature.contacts?.lycee_origine || '',
    });
  };

  const startEditingContact = () => {
    if (selectedCandidature?.contacts) {
      setEditedContact({
        first_name: selectedCandidature.contacts.first_name || '',
        last_name: selectedCandidature.contacts.last_name || '',
        email: selectedCandidature.contacts.email || '',
        phone: selectedCandidature.contacts.phone || '',
        ville: selectedCandidature.contacts.ville || '',
        code_postal: selectedCandidature.contacts.code_postal || '',
        lycee_origine: selectedCandidature.contacts.lycee_origine || '',
      });
      setIsEditingContact(true);
    }
  };

  const saveContactEdits = () => {
    if (selectedCandidature?.contacts?.id) {
      updateContactMutation.mutate({
        contactId: selectedCandidature.contacts.id,
        data: editedContact,
      });
    }
  };

  const cancelEditingContact = () => {
    setIsEditingContact(false);
    if (selectedCandidature?.contacts) {
      setEditedContact({
        first_name: selectedCandidature.contacts.first_name || '',
        last_name: selectedCandidature.contacts.last_name || '',
        email: selectedCandidature.contacts.email || '',
        phone: selectedCandidature.contacts.phone || '',
        ville: selectedCandidature.contacts.ville || '',
        code_postal: selectedCandidature.contacts.code_postal || '',
        lycee_origine: selectedCandidature.contacts.lycee_origine || '',
      });
    }
  };

  const startEditingFormation = () => {
    if (selectedCandidature) {
      setEditedFormation({
        program: selectedCandidature.program || '',
        niveau: selectedCandidature.niveau || '',
        majeures: (selectedCandidature.majeures || []).join(', '),
        classe: selectedCandidature.contacts?.classe || '',
        date_naissance: selectedCandidature.contacts?.date_naissance || '',
        lv1: selectedCandidature.contacts?.lv1 || '',
        lv2: selectedCandidature.contacts?.lv2 || '',
        specialites: (selectedCandidature.contacts?.specialites || []).join(', '),
      });
      setIsEditingFormation(true);
    }
  };

  const saveFormationEdits = () => {
    if (selectedCandidature?.id && selectedCandidature?.contacts?.id) {
      const majeuresArray = editedFormation.majeures
        ? editedFormation.majeures.split(',').map(s => s.trim()).filter(Boolean)
        : null;
      const specialitesArray = editedFormation.specialites
        ? editedFormation.specialites.split(',').map(s => s.trim()).filter(Boolean)
        : null;

      updateFormationMutation.mutate({
        candidatureId: selectedCandidature.id,
        contactId: selectedCandidature.contacts.id,
        candidatureData: {
          program: editedFormation.program,
          niveau: editedFormation.niveau || null,
          majeures: majeuresArray,
        },
        contactData: {
          classe: editedFormation.classe || null,
          date_naissance: editedFormation.date_naissance || null,
          lv1: editedFormation.lv1 || null,
          lv2: editedFormation.lv2 || null,
          specialites: specialitesArray,
        },
      });
    }
  };

  const cancelEditingFormation = () => {
    setIsEditingFormation(false);
  };

  const getDocumentUrl = async (path: string) => {
    const { data } = await supabase.storage
      .from('candidatures-documents')
      .createSignedUrl(path, 3600);
    return data?.signedUrl;
  };

  // Liens signés longue durée pour le partage par e-mail (le destinataire n'a
  // pas de compte admin, il doit pouvoir ouvrir les documents pendant 7 jours).
  const SHARE_LINK_EXPIRY_SECONDS = 7 * 24 * 3600;

  const shareCandidatureByEmail = async () => {
    const c = selectedCandidature;
    if (!c) return;
    setIsSharing(true);
    try {
      const docs: { label: string; path: string }[] = [
        ...(c.bulletins_urls || []).map((url: string, i: number) => ({ label: `Bulletin ${i + 1}`, path: url })),
        ...(c.copies_bac_urls || []).map((url: string, i: number) => ({ label: `Copie du Bac ${i + 1}`, path: url })),
        ...(c.releve_concours_url ? [{ label: c.program === 'prepa-ecg' ? 'Relevé de notes BCE' : 'Relevé de notes de concours', path: c.releve_concours_url }] : []),
        ...(c.lettre_recommandation_url ? [{ label: 'Lettre de recommandation', path: c.lettre_recommandation_url }] : []),
        ...(c.cv_url ? [{ label: 'Document complémentaire / CV', path: c.cv_url }] : []),
        ...(c.lettre_motivation_url ? [{ label: 'Lettre de motivation', path: c.lettre_motivation_url }] : []),
      ];

      const toSign = docs.filter(d => !d.path.startsWith('http')).map(d => d.path);
      const signedByPath = new Map<string, string>();
      if (toSign.length > 0) {
        const { data, error } = await supabase.storage
          .from('candidatures-documents')
          .createSignedUrls(toSign, SHARE_LINK_EXPIRY_SECONDS);
        if (error) throw error;
        data?.forEach(item => {
          if (item.path && item.signedUrl) signedByPath.set(item.path, item.signedUrl);
        });
      }

      const docLines = docs
        .map(d => {
          const url = d.path.startsWith('http') ? d.path : signedByPath.get(d.path);
          return url ? `- ${d.label} : ${url}` : null;
        })
        .filter(Boolean) as string[];

      const fullName = [c.contacts?.first_name, c.contacts?.last_name].filter(Boolean).join(' ');
      const programLabel = programLabels[c.program] || c.program || 'Programme non spécifié';
      const niveauLabel = c.niveau ? (niveauLabels[c.niveau] || c.niveau) : null;

      const profileLines = [
        `Programme visé : ${programLabel}${niveauLabel ? ` — ${niveauLabel}` : ''}`,
        c.contacts?.classe ? `Classe actuelle : ${c.contacts.classe}` : null,
        c.contacts?.lycee_origine ? `Établissement d'origine : ${c.contacts.lycee_origine}` : null,
        c.contacts?.specialites?.length ? `Spécialités : ${c.contacts.specialites.join(', ')}` : null,
        c.majeures?.length ? `Majeures choisies : ${c.majeures.join(', ')}` : null,
        c.contacts?.lv1 ? `LV1 : ${c.contacts.lv1}` : null,
        c.contacts?.lv2 ? `LV2 : ${c.contacts.lv2}` : null,
      ].filter(Boolean) as string[];

      const subject = `Dossier de candidature WeiD — ${fullName} (${programLabel})`;
      const body = [
        'Bonjour,',
        '',
        `Voici le dossier de candidature de ${fullName}.`,
        '',
        ...profileLines,
        '',
        docLines.length > 0 ? 'Documents du dossier :' : "Aucun document n'a encore été déposé dans le dossier.",
        ...docLines,
        ...(docLines.length > 0 ? ['', 'Ces liens sont valables 7 jours.'] : []),
        '',
        'Pouvez-vous me donner votre avis sur cette candidature ?',
        '',
        'Bien cordialement,',
      ].join('\n');

      // Copie de secours : certains clients mail tronquent les liens mailto trop longs.
      try {
        await navigator.clipboard.writeText(`Objet : ${subject}\n\n${body}`);
      } catch {
        // clipboard indisponible (permissions) — le mailto reste fonctionnel
      }

      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      toast({
        title: 'E-mail de partage préparé',
        description: 'Le contenu a aussi été copié dans le presse-papiers si votre client mail tronque le message.',
      });
    } catch (error) {
      console.error('Erreur lors de la préparation du partage:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de générer les liens de partage.',
        variant: 'destructive',
      });
    } finally {
      setIsSharing(false);
    }
  };

  const toggleStatusVisibility = (statusId: string) => {
    setVisibleStatuses(prev => 
      prev.includes(statusId) 
        ? prev.filter(s => s !== statusId)
        : [...prev, statusId]
    );
  };

  const getOrderedVisibleColumns = useCallback(() => {
    const visibleStatusSet = new Set(visibleStatuses);
    const visible = combinedStatuses.filter(s => visibleStatusSet.has(s.id));
    
    if (columnOrder.length > 0) {
      const orderMap = new Map(columnOrder.map((id, index) => [id, index]));
      return [...visible].sort((a, b) => {
        const orderA = orderMap.get(a.id) ?? Infinity;
        const orderB = orderMap.get(b.id) ?? Infinity;
        return orderA - orderB;
      });
    }
    
    return visible;
  }, [visibleStatuses, columnOrder]);

  const visibleColumns = [
    ...getOrderedVisibleColumns(),
    { id: 'ascension', label: 'Ascension', color: 'bg-emerald-500/20 text-emerald-400' },
  ];

  const handleColumnDragEnd = useCallback((result: DropResult) => {
    const { destination, source, type } = result;

    // Ne comparer les index qu'au sein d'un même droppable : déposer la 1ère
    // carte d'une colonne (index 0) dans une colonne vide (index 0) est un
    // vrai déplacement, pas un no-op.
    if (!destination) {
      return;
    }
    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    if (type === 'COLUMN') {
      const newColumns = Array.from(visibleColumns);
      const [removed] = newColumns.splice(source.index, 1);
      newColumns.splice(destination.index, 0, removed);
      setColumnOrder(newColumns.map(col => col.id));
    }
    
    if (type === 'CARD') {
      // Pas de réordonnancement intra-colonne (tri par date) : ignorer un drop
      // dans la colonne d'origine plutôt que de re-poser le même statut.
      if (destination.droppableId === source.droppableId) {
        return;
      }
      const candidatureId = result.draggableId.replace('card-', '');
      const newStatus = destination.droppableId.replace('column-', '');
      if (newStatus === 'ascension') {
        return;
      }
      if (newStatus.startsWith('custom_')) {
        assignToCustomColumn(candidatureId, newStatus);
        queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
        toast({ title: 'Candidature déplacée' });
      } else {
        assignToCustomColumn(candidatureId, null);
        updateStatusMutation.mutate({ id: candidatureId, status: newStatus as CandidatureStatus });
      }
    }
  }, [visibleColumns, updateStatusMutation, queryClient]);

  if (isLoading) {
    return (
      <AdminLayout title="Candidatures" description="Gestion des candidatures">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Candidatures" description="Gérez les candidatures aux formations">
      <CandidaturesDashboard candidatures={candidatures} />

      {/* Filters */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant={filterType === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('all')}
            >
              Toutes ({candidatures?.length || 0})
            </Button>
            <Button
              variant={filterType === 'complete' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('complete')}
              className="gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Complètes ({completeCount})
            </Button>
            <Button
              variant={filterType === 'partial' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('partial')}
              className="gap-2"
            >
              <AlertCircle className="w-4 h-4" />
              Partielles ({partialCount})
            </Button>
          </div>
          <AddCandidatureDialog />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou email..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
            />
          </div>
          <Select value={filterProgram} onValueChange={setFilterProgram}>
            <SelectTrigger className="w-48 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
              <SelectValue placeholder="Programme" />
            </SelectTrigger>
            <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
              <SelectItem value="all">Tous les programmes</SelectItem>
              <SelectItem value="ECG">Prépa ECG</SelectItem>
              <SelectItem value="MPSI">Prépa MPSI</SelectItem>
              <SelectItem value="PCSI">Prépa PCSI</SelectItem>
              <SelectItem value="school-talents">School Talents</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Settings2 className="h-4 w-4" />
                Colonnes ({visibleStatuses.length})
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="end">
              <div className="space-y-2">
                <h4 className="font-medium text-sm text-foreground mb-3">Colonnes visibles</h4>
                <ScrollArea className="h-[400px] pr-4">
                  {combinedStatuses.map(status => {
                    const isOverridden = !!columnLabels[status.id];
                    const isCustom = status.id.startsWith('custom_');
                    return (
                      <div key={status.id} className="flex items-center space-x-2 py-1.5">
                        <Checkbox
                          id={status.id}
                          checked={visibleStatuses.includes(status.id)}
                          onCheckedChange={() => toggleStatusVisibility(status.id)}
                        />
                        <label
                          htmlFor={status.id}
                          className="text-sm flex-1 cursor-pointer min-w-0"
                        >
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${status.color} truncate max-w-full`}>
                            {getColumnLabel(status.id, status.label)}
                          </span>
                          {isOverridden && !isCustom && (
                            <span className="ml-1 text-[10px] text-muted-foreground">({status.label})</span>
                          )}
                          {isCustom && (
                            <span className="ml-1 text-[10px] text-muted-foreground">(perso)</span>
                          )}
                        </label>
                        {isOverridden && !isCustom && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-foreground"
                            title="Réinitialiser le nom"
                            onClick={() => resetColumnLabel(status.id)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        )}
                        {isCustom && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            title="Supprimer la colonne"
                            onClick={() => deleteCustomColumn(status.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    );
                  })}

                </ScrollArea>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                  onClick={addCustomColumn}
                >
                  <Plus className="w-4 h-4" />
                  Ajouter une colonne
                </Button>
                <div className="flex gap-2 pt-2 border-t border-[hsl(220,20%,20%)]">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => setVisibleStatuses(defaultVisibleStatuses)}
                  >
                    Par défaut
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => setVisibleStatuses(combinedStatuses.map(s => s.id))}
                  >
                    Tout afficher
                  </Button>
                </div>

              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Partial Candidatures View */}
      {filterType === 'partial' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 border-gray-500/40 text-gray-300 hover:bg-gray-500/10"
              disabled={silentPartials.length === 0}
              onClick={() => setSilentDialogOpen(true)}
              title="≥ 2 sollicitations sans succès (appels + mails de relance) et aucun signe de vie depuis 21 jours"
            >
              <X className="h-3.5 w-3.5" />
              Passer les silencieuses en abandonné ({silentPartials.length})
            </Button>
            <AlertDialog open={silentDialogOpen} onOpenChange={setSilentDialogOpen}>
              <AlertDialogContent className="max-w-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Passer {silentPartials.length} candidature{silentPartials.length > 1 ? 's' : ''} en « Abandonné » ?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Critère : au moins 2 sollicitations sans succès (appels sans réponse + mails de
                    relance) et aucun signe de vie depuis 21 jours (dossier non touché, aucun mail
                    ouvert). Elles sortiront de la liste « Partielles » mais restent consultables
                    via « Toutes » et leur statut.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <ScrollArea className="max-h-72 rounded-md border border-[hsl(220,20%,22%)]">
                  <div className="divide-y divide-[hsl(220,20%,20%)]">
                    {silentPartials.map((c: any) => (
                      <div key={c.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {c.contacts?.first_name} {c.contacts?.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{c.contacts?.email}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground">
                          <span>{programLabels[c.program] || c.program || '—'}</span>
                          <span title="Dernière activité sur le dossier">
                            {c.updated_at ? format(new Date(c.updated_at), 'dd MMM yyyy', { locale: fr }) : '—'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={abandonSilentMutation.isPending}
                    onClick={() => abandonSilentMutation.mutate(silentPartials.map((c: any) => c.id))}
                  >
                    {abandonSilentMutation.isPending
                      ? 'Mise à jour…'
                      : `Confirmer (${silentPartials.length})`}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <div className="inline-flex rounded-md border border-[hsl(220,20%,22%)] bg-[hsl(220,20%,14%)] p-1">
              <Button
                variant={partialViewMode === 'table' ? 'default' : 'ghost'}
                size="sm"
                className="h-8 gap-1"
                onClick={() => setPartialViewMode('table')}
              >
                <List className="h-4 w-4" />
                Tableau
              </Button>
              <Button
                variant={partialViewMode === 'kanban' ? 'default' : 'ghost'}
                size="sm"
                className="h-8 gap-1"
                onClick={() => setPartialViewMode('kanban')}
              >
                <LayoutGrid className="h-4 w-4" />
                Kanban
              </Button>
            </div>
          </div>
          {partialViewMode === 'table' ? (
            <PartialCandidaturesTable
              candidatures={filteredCandidatures || []}
              onCandidatureClick={openCandidatureDetail}
              onViewDocuments={(candidature) => openCandidatureDetail(candidature, "documents")}
              programLabels={programLabels}
              datePreset={datePreset}
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDatePresetChange={handleDatePresetChange}
              onDateFromChange={handleDateFromChange}
              onDateToChange={handleDateToChange}
              onResetDateFilters={resetDateFilters}
            />
          ) : (
            <PartialCandidaturesKanban
              candidatures={filteredCandidatures || []}
              onCandidatureClick={openCandidatureDetail}
              onViewDocuments={(candidature) => openCandidatureDetail(candidature, "documents")}
              programLabels={programLabels}
              datePreset={datePreset}
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDatePresetChange={handleDatePresetChange}
              onDateFromChange={handleDateFromChange}
              onDateToChange={handleDateToChange}
              onResetDateFilters={resetDateFilters}
              allStatuses={allStatuses}
              visibleStatuses={visibleStatuses}
            />
          )}
        </div>
      ) : (
        <DragDropContext onDragEnd={handleColumnDragEnd}>
          <Droppable droppableId="kanban-columns" direction="horizontal" type="COLUMN">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex gap-4 overflow-x-auto pb-4"
              >
                {visibleColumns.map((column, columnIndex) => (
                  <Draggable key={column.id} draggableId={`column-${column.id}`} index={columnIndex} isDragDisabled={column.id === 'ascension'}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`flex-shrink-0 w-[280px] ${snapshot.isDragging ? 'opacity-90' : ''}`}
                      >
                        <div className="flex items-center justify-between mb-3 gap-2">
                          <div
                            className="flex items-center gap-2 flex-1 min-w-0 cursor-grab active:cursor-grabbing"
                            {...provided.dragHandleProps}
                          >
                            <Move className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            {renamingColumn === column.id ? (
                              <Input
                                autoFocus
                                value={renameValue}
                                onChange={e => setRenameValue(e.target.value)}
                                onBlur={() => {
                                  saveColumnLabel(column.id, renameValue);
                                  setRenamingColumn(null);
                                }}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') {
                                    saveColumnLabel(column.id, renameValue);
                                    setRenamingColumn(null);
                                  } else if (e.key === 'Escape') {
                                    setRenamingColumn(null);
                                  }
                                }}
                                className="h-7 text-sm py-0 px-2"
                                onMouseDown={e => e.stopPropagation()}
                              />
                            ) : (
                              <h3
                                className="font-semibold text-foreground text-sm truncate"
                                title={getColumnLabel(column.id, column.label)}
                              >
                                {getColumnLabel(column.id, column.label)}
                              </h3>
                            )}
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Badge className={column.color}>
                              {getCandidaturesByStatus(column.id).length}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-foreground"
                              title="Renommer la colonne"
                              onMouseDown={e => e.stopPropagation()}
                              onClick={() => {
                                setRenameValue(getColumnLabel(column.id, column.label));
                                setRenamingColumn(column.id);
                              }}
                            >
                              <Pencil className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                              title="Masquer la colonne"
                              onMouseDown={e => e.stopPropagation()}
                              onClick={() => toggleStatusVisibility(column.id)}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>

                        
                        <Droppable droppableId={`column-${column.id}`} type="CARD" isDropDisabled={column.id === 'ascension'}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className={`space-y-3 min-h-[400px] max-h-[calc(100vh-280px)] overflow-y-auto p-2 rounded-lg border transition-colors ${
                                snapshot.isDraggingOver 
                                  ? 'bg-[hsl(220,20%,16%)] border-primary/50' 
                                  : 'bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]'
                              }`}
                            >
                              {getCandidaturesByStatus(column.id).map((candidature, cardIndex) => (
                                <Draggable
                                  key={candidature.id}
                                  draggableId={`card-${candidature.id}`}
                                  index={cardIndex}
                                  isDragDisabled={column.id === 'ascension'}
                                >
                                  {(provided, snapshot) => (
                                    <Card
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                      className={`bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] cursor-pointer hover:border-primary/50 transition-colors ${
                                        snapshot.isDragging ? 'shadow-lg rotate-2' : ''
                                      }`}
                                    >
                                      <CardContent className="p-3">
                                        <div 
                                          className="flex items-start gap-2 mb-2"
                                          onClick={() => openCandidatureDetail(candidature)}
                                        >
                                          <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab mt-1 flex-shrink-0" />
                                          <div className="flex-1 min-w-0">
                                            <p className="font-medium text-foreground text-sm truncate">
                                              {candidature.contacts?.first_name} {candidature.contacts?.last_name}
                                            </p>
                                            <p className="text-xs text-muted-foreground truncate">
                                              {candidature.contacts?.email}
                                            </p>
                                          </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                          <Badge variant="outline" className="text-xs">
                                            {programLabels[candidature.program] || candidature.program}
                                          </Badge>
                                          {!candidature.submitted_at && (
                                            <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                                              Partielle
                                            </Badge>
                                          )}
                                          {candidature.profil_type && (
                                            <Badge variant="secondary" className="text-xs gap-1">
                                              {candidature.profil_type === 'artistique' ? (
                                                <><Palette className="w-3 h-3" /> Artiste</>
                                              ) : (
                                                <><Trophy className="w-3 h-3" /> Sportif</>
                                              )}
                                            </Badge>
                                          )}
                                        </div>
                                        
                                        {(candidature as any).interview_date && (() => {
                                          const interviewDate = new Date((candidature as any).interview_date);
                                          const now = new Date();
                                          const hoursDiff = (now.getTime() - interviewDate.getTime()) / (1000 * 60 * 60);
                                          const isPast48h = hoursDiff > 48;
                                          
                                          return (
                                            <div className={`flex items-center gap-1.5 mt-2 text-xs ${isPast48h ? 'text-amber-400' : 'text-violet-400'}`}>
                                              <MessageSquare className="w-3 h-3" />
                                              Entretien fixé le {format(interviewDate, 'dd MMMM', { locale: fr })}
                                            </div>
                                          );
                                        })()}
                                        
                                        {(candidature as any).inscription_finalisee && (
                                          <div className="flex items-center gap-1.5 mt-2 text-xs text-green-400">
                                            <CheckCircle className="w-3 h-3" />
                                            Inscription finalisée
                                          </div>
                                        )}
                                        {(candidature as any).parcoursup_relance && (
                                          <div className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-xs font-semibold border border-orange-500/40">
                                            <Flag className="w-3 h-3" />
                                            Parcoursup
                                          </div>
                                        )}
                                        <div className="flex items-center justify-between mt-2">
                                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            <Calendar className="w-3 h-3" />
                                            {format(new Date(candidature.created_at), 'dd MMM', { locale: fr })}
                                          </div>
                                          
                                          <Popover>
                                            <PopoverTrigger asChild onClick={e => e.stopPropagation()}>
                                              <Button variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1">
                                                <ChevronDown className="w-3 h-3" />
                                              </Button>
                                            </PopoverTrigger>
                                            <PopoverContent 
                                              className="w-64 p-2 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" 
                                              align="end"
                                              onClick={e => e.stopPropagation()}
                                            >
                                              <ScrollArea className="h-[300px]">
                                                {combinedStatuses.map(status => {
                                                  const isCurrent = status.id.startsWith('custom_')
                                                    ? customAssignments[candidature.id] === status.id
                                                    : candidature.status === status.id && !customAssignments[candidature.id];
                                                  return (
                                                  <button
                                                    key={status.id}
                                                    className={`w-full text-left px-2 py-1.5 rounded text-sm hover:bg-[hsl(220,20%,20%)] ${
                                                      isCurrent ? 'bg-[hsl(220,20%,20%)]' : ''
                                                    }`}
                                                    onClick={() => {
                                                      if (status.id.startsWith('custom_')) {
                                                        assignToCustomColumn(candidature.id, status.id);
                                                        queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
                                                        toast({ title: 'Candidature déplacée' });
                                                      } else {
                                                        assignToCustomColumn(candidature.id, null);
                                                        updateStatusMutation.mutate({ id: candidature.id, status: status.id as CandidatureStatus });
                                                      }
                                                    }}


                                                  >
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${status.color}`}>
                                                      {getColumnLabel(status.id, status.label)}
                                                    </span>

                                                  </button>
                                                  );
                                                })}
                                              </ScrollArea>
                                            </PopoverContent>
                                          </Popover>
                                        </div>
                                        
                                        {(candidature.bulletins_urls?.length > 0 || candidature.copies_bac_urls?.length > 0) && (
                                          <div className="flex items-center gap-1 mt-2 text-xs text-primary">
                                            <FileText className="w-3 h-3" />
                                            {(candidature.bulletins_urls?.length || 0) + (candidature.copies_bac_urls?.length || 0)} doc(s)
                                          </div>
                                        )}
                                      </CardContent>
                                    </Card>
                                  )}
                                </Draggable>
                              ))}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Detail Sheet */}
      <Sheet open={!!selectedCandidature} onOpenChange={() => setSelectedCandidature(null)}>
        <SheetContent className="w-full sm:max-w-2xl bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] overflow-y-auto">
          <SheetHeader className="flex flex-row items-center justify-between pr-8">
            <SheetTitle className="text-foreground font-serif text-xl">
              {selectedCandidature?.contacts?.first_name} {selectedCandidature?.contacts?.last_name}
            </SheetTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={shareCandidatureByEmail}
                disabled={isSharing}
              >
                <Share2 className="w-4 h-4" />
                {isSharing ? 'Préparation…' : 'Partager'}
              </Button>
              <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="gap-2">
                    <Trash2 className="w-4 h-4" />
                    Supprimer
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-foreground">Supprimer cette candidature ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irréversible. La candidature de {selectedCandidature?.contacts?.first_name} {selectedCandidature?.contacts?.last_name}
                      ainsi que tous les documents associés seront définitivement supprimés.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] hover:bg-[hsl(220,20%,20%)]">
                      Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={() => deleteCandidatureMutation.mutate(selectedCandidature.id)}
                      disabled={deleteCandidatureMutation.isPending}
                    >
                      {deleteCandidatureMutation.isPending ? 'Suppression...' : 'Supprimer'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </SheetHeader>
          
          {selectedCandidature?.contacts?.id && (
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  ascensionToggle.mutate(
                    { contactId: selectedCandidature.contacts.id, on: true },
                    { onSuccess: () => assignToCustomColumn(selectedCandidature.id, null) },
                  )
                }
                disabled={ascensionToggle.isPending}
                className="gap-2 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
              >
                <GraduationCap className="w-4 h-4" />
                Basculer en Ascension
              </Button>
            </div>
          )}

          {selectedCandidature && (
            <Tabs value={detailDefaultTab} onValueChange={setDetailDefaultTab} className="mt-6">
              <TabsList className="grid w-full grid-cols-7 bg-[hsl(220,20%,16%)]">
                <TabsTrigger value="info">Infos</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="historique">Historique</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="test-maths">Test maths</TabsTrigger>
                <TabsTrigger value="avis-profs">Avis profs</TabsTrigger>
                <TabsTrigger value="emails">Emails</TabsTrigger>
              </TabsList>

              {/* Tab: Info */}
              <TabsContent value="info" className="space-y-6 mt-4">
                {/* Status */}
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Statut actuel</p>
                  <Select 
                    value={customAssignments[selectedCandidature.id] || selectedCandidature.status} 
                    onValueChange={(v) => {
                      if (v.startsWith('custom_')) {
                        assignToCustomColumn(selectedCandidature.id, v);
                        queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
                        toast({ title: 'Candidature déplacée' });
                      } else {
                        assignToCustomColumn(selectedCandidature.id, null);
                        updateStatusMutation.mutate({ id: selectedCandidature.id, status: v as CandidatureStatus });
                        setSelectedCandidature({ ...selectedCandidature, status: v });
                      }
                    }}
                  >
                    <SelectTrigger className="w-full bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]">
                      <SelectValue>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${getStatusInfo(selectedCandidature.status).color}`}>
                          {getColumnLabel(selectedCandidature.status, getStatusInfo(selectedCandidature.status).label)}
                        </span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-80 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                      {combinedStatuses.map(s => (
                        <SelectItem key={s.id} value={s.id}>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${s.color}`}>
                            {getColumnLabel(s.id, s.label)}
                          </span>
                        </SelectItem>
                      ))}

                    </SelectContent>
                  </Select>
                </div>

                {/* Contact Info */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-foreground flex items-center gap-2">
                      <User className="w-4 h-4" /> Coordonnées
                    </h4>
                    {!isEditingContact ? (
                      <Button variant="outline" size="sm" onClick={startEditingContact} className="gap-2">
                        <Pencil className="w-3 h-3" />
                        Modifier
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={cancelEditingContact} className="gap-2">
                          <X className="w-3 h-3" />
                          Annuler
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={saveContactEdits} 
                          disabled={updateContactMutation.isPending}
                          className="gap-2"
                        >
                          <Save className="w-3 h-3" />
                          {updateContactMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  {isEditingContact ? (
                    <div className="grid gap-4 bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit-first-name">Prénom</Label>
                          <Input
                            id="edit-first-name"
                            value={editedContact.first_name}
                            onChange={e => setEditedContact(prev => ({ ...prev, first_name: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-last-name">Nom</Label>
                          <Input
                            id="edit-last-name"
                            value={editedContact.last_name}
                            onChange={e => setEditedContact(prev => ({ ...prev, last_name: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-email">Email</Label>
                        <Input
                          id="edit-email"
                          type="email"
                          value={editedContact.email}
                          onChange={e => setEditedContact(prev => ({ ...prev, email: e.target.value }))}
                          className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-phone">Téléphone</Label>
                        <Input
                          id="edit-phone"
                          value={editedContact.phone}
                          onChange={e => setEditedContact(prev => ({ ...prev, phone: e.target.value }))}
                          className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit-code-postal">Code postal</Label>
                          <Input
                            id="edit-code-postal"
                            value={editedContact.code_postal}
                            onChange={e => setEditedContact(prev => ({ ...prev, code_postal: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-ville">Ville</Label>
                          <Input
                            id="edit-ville"
                            value={editedContact.ville}
                            onChange={e => setEditedContact(prev => ({ ...prev, ville: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-lycee">Lycée d'origine</Label>
                        <Input
                          id="edit-lycee"
                          value={editedContact.lycee_origine}
                          onChange={e => setEditedContact(prev => ({ ...prev, lycee_origine: e.target.value }))}
                          className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-3 bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <a href={`mailto:${selectedCandidature.contacts?.email}`} className="text-primary hover:underline">
                          {selectedCandidature.contacts?.email}
                        </a>
                      </div>
                      {selectedCandidature.contacts?.phone && (
                        <div className="flex items-center gap-3">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <a href={`tel:${selectedCandidature.contacts.phone}`} className="text-foreground">
                            {selectedCandidature.contacts.phone}
                          </a>
                        </div>
                      )}
                      {selectedCandidature.contacts?.ville && (
                        <div className="flex items-center gap-3">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span className="text-foreground">
                            {selectedCandidature.contacts.code_postal} {selectedCandidature.contacts.ville}
                          </span>
                        </div>
                      )}
                      {selectedCandidature.contacts?.lycee_origine && (
                        <div className="flex items-center gap-3">
                          <School className="w-4 h-4 text-muted-foreground" />
                          <span className="text-foreground">{selectedCandidature.contacts.lycee_origine}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Formation Info */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-foreground">Formation & Scolarité</h4>
                    {!isEditingFormation ? (
                      <Button variant="outline" size="sm" onClick={startEditingFormation} className="gap-2">
                        <Pencil className="w-3 h-3" />
                        Modifier
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={cancelEditingFormation} className="gap-2">
                          <X className="w-3 h-3" />
                          Annuler
                        </Button>
                        <Button size="sm" onClick={saveFormationEdits} className="gap-2" disabled={updateFormationMutation.isPending}>
                          <Save className="w-3 h-3" />
                          Enregistrer
                        </Button>
                      </div>
                    )}
                  </div>

                  {isEditingFormation ? (
                    <div className="grid gap-4 bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-muted-foreground">Programme</Label>
                          <Select value={editedFormation.program} onValueChange={v => setEditedFormation(prev => ({ ...prev, program: v }))}>
                            <SelectTrigger className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="prepa-ecg">Prépa ECG</SelectItem>
                              <SelectItem value="prepa-mpsi">Prépa Scientifique</SelectItem>
                              <SelectItem value="prepa-pcsi">Prépa PCSI</SelectItem>
                              <SelectItem value="school-talents">School Talents</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Niveau demandé</Label>
                          <Input
                            value={editedFormation.niveau}
                            onChange={e => setEditedFormation(prev => ({ ...prev, niveau: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1"
                            placeholder="Ex: Bac+1, Bac+2..."
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Classe actuelle</Label>
                          <Input
                            value={editedFormation.classe}
                            onChange={e => setEditedFormation(prev => ({ ...prev, classe: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1"
                            placeholder="Ex: Terminale, L1..."
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Date de naissance</Label>
                          <Input
                            type="date"
                            value={editedFormation.date_naissance}
                            onChange={e => setEditedFormation(prev => ({ ...prev, date_naissance: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">LV1</Label>
                          <Input
                            value={editedFormation.lv1}
                            onChange={e => setEditedFormation(prev => ({ ...prev, lv1: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1"
                            placeholder="Ex: Anglais"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">LV2</Label>
                          <Input
                            value={editedFormation.lv2}
                            onChange={e => setEditedFormation(prev => ({ ...prev, lv2: e.target.value }))}
                            className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1"
                            placeholder="Ex: Espagnol"
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Spécialités (séparées par des virgules)</Label>
                        <Input
                          value={editedFormation.specialites}
                          onChange={e => setEditedFormation(prev => ({ ...prev, specialites: e.target.value }))}
                          className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1"
                          placeholder="Ex: Maths, SES, HGG..."
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Options / Majeures (séparées par des virgules)</Label>
                        <Input
                          value={editedFormation.majeures}
                          onChange={e => setEditedFormation(prev => ({ ...prev, majeures: e.target.value }))}
                          className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)] mt-1"
                          placeholder="Ex: ESH, Maths Approfondies..."
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Étape du formulaire</p>
                          <p className="text-foreground text-sm">{selectedCandidature.current_step || 1} / 4</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Statut soumission</p>
                          <p className={`text-sm ${selectedCandidature.submitted_at ? 'text-green-400' : 'text-amber-400'}`}>
                            {selectedCandidature.submitted_at ? 'Complète' : 'Partielle'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4 bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground">Programme</p>
                        <p className="text-foreground">{programLabels[selectedCandidature.program] || selectedCandidature.program}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Niveau demandé</p>
                        <p className="text-foreground">{niveauLabels[selectedCandidature.niveau] || selectedCandidature.niveau || '-'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Étape du formulaire</p>
                        <p className="text-foreground">{selectedCandidature.current_step || 1} / 4</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Statut soumission</p>
                        <div className="flex items-center gap-2">
                          <p className={`${selectedCandidature.submitted_at ? 'text-green-400' : 'text-amber-400'}`}>
                            {selectedCandidature.submitted_at ? 'Complète' : 'Partielle'}
                          </p>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-[11px]"
                            disabled={updateSubmissionStatusMutation.isPending}
                            onClick={() =>
                              updateSubmissionStatusMutation.mutate({
                                candidatureId: selectedCandidature.id,
                                markComplete: !selectedCandidature.submitted_at,
                              })
                            }
                          >
                            {selectedCandidature.submitted_at ? 'Marquer partielle' : 'Marquer complète'}
                          </Button>
                        </div>
                      </div>
                      {selectedCandidature.contacts?.classe && (
                        <div>
                          <p className="text-xs text-muted-foreground">Classe actuelle</p>
                          <p className="text-foreground">{selectedCandidature.contacts.classe}</p>
                        </div>
                      )}
                      {selectedCandidature.contacts?.date_naissance && (
                        <div>
                          <p className="text-xs text-muted-foreground">Date de naissance</p>
                          <p className="text-foreground">
                            {format(new Date(selectedCandidature.contacts.date_naissance), 'dd/MM/yyyy', { locale: fr })}
                          </p>
                        </div>
                      )}
                      {selectedCandidature.contacts?.lv1 && (
                        <div>
                          <p className="text-xs text-muted-foreground">LV1</p>
                          <p className="text-foreground">{selectedCandidature.contacts.lv1}</p>
                        </div>
                      )}
                      {selectedCandidature.contacts?.lv2 && (
                        <div>
                          <p className="text-xs text-muted-foreground">LV2</p>
                          <p className="text-foreground">{selectedCandidature.contacts.lv2}</p>
                        </div>
                      )}
                      {selectedCandidature.contacts?.specialites?.length > 0 && (
                        <div className="sm:col-span-2">
                          <p className="text-xs text-muted-foreground">Spécialités</p>
                          <p className="text-foreground">{selectedCandidature.contacts.specialites.join(', ')}</p>
                        </div>
                      )}
                      {selectedCandidature.majeures?.length > 0 && (
                        <div className="sm:col-span-2">
                          <p className="text-xs text-muted-foreground">Majeures choisies</p>
                          <p className="text-foreground">{selectedCandidature.majeures.join(', ')}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Test de Mathématiques (date + résultat rapide) */}
                <div className="space-y-3">
                  <h4 className="font-medium text-foreground flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" /> Test de Mathématiques
                  </h4>
                  <div className="bg-[hsl(220,20%,16%)] p-4 rounded-lg space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Date du test</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                            >
                              <Calendar className="mr-2 h-4 w-4" />
                              {selectedCandidature.test_maths_date 
                                ? format(new Date(selectedCandidature.test_maths_date), 'dd MMMM yyyy', { locale: fr })
                                : 'Sélectionner une date'
                              }
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={selectedCandidature.test_maths_date ? new Date(selectedCandidature.test_maths_date) : undefined}
                              onSelect={(date) => {
                                if (date) {
                                  updateMathTestMutation.mutate({
                                    candidatureId: selectedCandidature.id,
                                    testDate: date.toISOString(),
                                    testPassed: selectedCandidature.test_maths_passed ?? null,
                                  });
                                }
                              }}
                              initialFocus
                              locale={fr}
                            />
                            {selectedCandidature.test_maths_date && (
                              <div className="p-2 border-t border-[hsl(220,20%,20%)]">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="w-full text-destructive hover:text-destructive"
                                  onClick={() => {
                                    updateMathTestMutation.mutate({
                                      candidatureId: selectedCandidature.id,
                                      testDate: null,
                                      testPassed: null,
                                    });
                                  }}
                                >
                                  <X className="w-4 h-4 mr-2" />
                                  Supprimer la date
                                </Button>
                              </div>
                            )}
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Résultat rapide</Label>
                        <Select 
                          value={selectedCandidature.test_maths_passed === true ? 'passed' : selectedCandidature.test_maths_passed === false ? 'failed' : 'pending'}
                          onValueChange={(v) => {
                            const testPassed = v === 'passed' ? true : v === 'failed' ? false : null;
                            updateMathTestMutation.mutate({
                              candidatureId: selectedCandidature.id,
                              testDate: selectedCandidature.test_maths_date || null,
                              testPassed,
                            });
                          }}
                          disabled={!selectedCandidature.test_maths_date}
                        >
                          <SelectTrigger className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]">
                            <SelectValue placeholder="Non évalué" />
                          </SelectTrigger>
                          <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                            <SelectItem value="pending">En attente</SelectItem>
                            <SelectItem value="passed">
                              <span className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                Réussi
                              </span>
                            </SelectItem>
                            <SelectItem value="failed">
                              <span className="flex items-center gap-2">
                                <X className="w-4 h-4 text-red-500" />
                                Non réussi
                              </span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {!selectedCandidature.test_maths_date && (
                          <p className="text-xs text-muted-foreground">Définissez d'abord une date de test</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Entretien */}
                <div className="space-y-3">
                  <h4 className="font-medium text-foreground flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Entretien
                  </h4>
                  <div className="bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Date de l'entretien</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
                          >
                            <Calendar className="mr-2 h-4 w-4" />
                            {(selectedCandidature as any).interview_date 
                              ? format(new Date((selectedCandidature as any).interview_date), 'dd MMMM yyyy', { locale: fr })
                              : 'Sélectionner une date'
                            }
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={(selectedCandidature as any).interview_date ? new Date((selectedCandidature as any).interview_date) : undefined}
                            onSelect={(date) => {
                              if (date) {
                                updateInterviewDateMutation.mutate({
                                  candidatureId: selectedCandidature.id,
                                  interviewDate: date.toISOString(),
                                });
                              }
                            }}
                            initialFocus
                            locale={fr}
                            className="pointer-events-auto"
                          />
                          {(selectedCandidature as any).interview_date && (
                            <div className="p-2 border-t border-[hsl(220,20%,20%)]">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-full text-destructive hover:text-destructive"
                                onClick={() => {
                                  updateInterviewDateMutation.mutate({
                                    candidatureId: selectedCandidature.id,
                                    interviewDate: null,
                                  });
                                }}
                              >
                                <X className="w-4 h-4 mr-2" />
                                Supprimer la date
                              </Button>
                            </div>
                          )}
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>

                {/* Inscription finalisée */}
                <div className="space-y-3">
                  <h4 className="font-medium text-foreground flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> Inscription
                  </h4>
                  <div className="bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        id="inscription-finalisee"
                        checked={(selectedCandidature as any).inscription_finalisee || false}
                        onCheckedChange={(checked) => {
                          updateInscriptionFinalisee.mutate({
                            candidatureId: selectedCandidature.id,
                            inscriptionFinalisee: checked === true,
                          });
                          setSelectedCandidature({
                            ...selectedCandidature,
                            inscription_finalisee: checked === true,
                          });
                        }}
                        className="h-5 w-5"
                      />
                      <Label 
                        htmlFor="inscription-finalisee" 
                        className="text-foreground font-medium cursor-pointer"
                      >
                        Inscription finalisée
                      </Label>
                    </div>
                    {(selectedCandidature as any).inscription_finalisee && (
                      <p className="text-xs text-green-400 mt-2">
                        ✓ L'étudiant a complété son inscription finale
                      </p>
                    )}
                  </div>
                </div>

                {/* Parcoursup relance flag */}
                <div className="space-y-3">
                  <h4 className="font-medium text-foreground flex items-center gap-2">
                    <Flag className="w-4 h-4 text-orange-400" /> Parcoursup
                  </h4>
                  <div className="bg-orange-500/10 border border-orange-500/30 p-4 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        id="parcoursup-relance"
                        checked={(selectedCandidature as any).parcoursup_relance || false}
                        onCheckedChange={(checked) => {
                          updateParcoursupRelance.mutate({
                            candidatureId: selectedCandidature.id,
                            value: checked === true,
                          });
                          setSelectedCandidature({
                            ...selectedCandidature,
                            parcoursup_relance: checked === true,
                          });
                        }}
                        className="h-5 w-5"
                      />
                      <Label
                        htmlFor="parcoursup-relance"
                        className="text-foreground font-medium cursor-pointer"
                      >
                        À rappeler pour Parcoursup
                      </Label>
                    </div>
                    {(selectedCandidature as any).parcoursup_relance && (
                      <p className="text-xs text-orange-300 mt-2">
                        🚩 Ce lead sera relancé au moment de Parcoursup
                      </p>
                    )}
                  </div>
                </div>

                {/* School Talents specific info */}
                {selectedCandidature.profil_type && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground flex items-center gap-2">
                      {selectedCandidature.profil_type === 'artistique' ? (
                        <><Palette className="w-4 h-4" /> Profil Artistique</>
                      ) : (
                        <><Trophy className="w-4 h-4" /> Profil Sportif</>
                      )}
                    </h4>
                    <div className="space-y-4 bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Discipline</p>
                          <p className="text-foreground">{selectedCandidature.discipline_artistique || "Non renseigné"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Niveau de pratique</p>
                          <p className="text-foreground">{selectedCandidature.niveau_pratique || "Non renseigné"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Heures / semaine</p>
                          <p className="text-foreground">{selectedCandidature.heures_pratique_semaine ? `${selectedCandidature.heures_pratique_semaine}h` : "Non renseigné"}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-xs text-muted-foreground">Objectifs professionnels</p>
                          <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.objectifs_professionnels || "Non renseigné"}</p>
                        </div>
                      </div>
                      <div className="border-t border-white/10 pt-4 mt-4">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                          Questions Double Projet
                        </p>
                        <div className="space-y-4">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Pourquoi WeiD ?</p>
                            <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.motivation_weid || "Non renseigné"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Équilibre études/pratique</p>
                            <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.equilibre_etudes_pratique || "Non renseigné"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Enseignement débutant</p>
                            <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.enseignement_debutant || "Non renseigné"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Objectifs dans la discipline</p>
                            <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.objectifs_discipline || "Non renseigné"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Objectifs académiques</p>
                            <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.objectifs_academiques || "Non renseigné"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Qualité / Atout principal</p>
                            <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.qualite_atout || "Non renseigné"}</p>
                          </div>
                          {selectedCandidature.complement_info && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Complément d'information</p>
                              <p className="text-foreground text-sm whitespace-pre-wrap">{selectedCandidature.complement_info}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Parents */}
                {parents && parents.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Parents / Responsables légaux</h4>
                    <div className="space-y-2">
                      {parents.map((parent: any) => (
                        <div key={parent.id} className="bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                          <p className="font-medium text-foreground">
                            {parent.civilite} {parent.prenom} {parent.nom}
                          </p>
                          <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                            {parent.email && (
                              <a href={`mailto:${parent.email}`} className="flex items-center gap-1 hover:text-primary">
                                <Mail className="w-3 h-3" /> {parent.email}
                              </a>
                            )}
                            {parent.telephone && (
                              <a href={`tel:${parent.telephone}`} className="flex items-center gap-1 hover:text-primary">
                                <Phone className="w-3 h-3" /> {parent.telephone}
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Motivation */}
                {(selectedCandidature.program?.includes('prepa') || selectedCandidature.motivation) && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Motivation</h4>
                    <div className="bg-[hsl(220,20%,16%)] p-4 rounded-lg text-sm text-foreground whitespace-pre-wrap max-h-60 overflow-y-auto">
                      {selectedCandidature.motivation || <span className="text-muted-foreground italic">Non renseigné</span>}
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Tab: Documents */}
              <TabsContent value="documents" className="space-y-6 mt-4">
                {selectedCandidature.bulletins_urls?.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Bulletins scolaires</h4>
                    <div className="grid gap-2">
                      {selectedCandidature.bulletins_urls.map((url: string, i: number) => {
                        const isFullUrl = url.startsWith('http');
                        return (
                          <div key={i} className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              className="justify-start h-auto py-3 flex-1"
                              onClick={async () => {
                                if (isFullUrl) {
                                  window.open(url, '_blank');
                                } else {
                                  const signedUrl = await getDocumentUrl(url);
                                  if (signedUrl) window.open(signedUrl, '_blank');
                                }
                              }}
                            >
                              <FileText className="w-4 h-4 mr-3 flex-shrink-0" />
                              <span className="flex-1 text-left">Bulletin {i + 1}</span>
                              <ExternalLink className="w-4 h-4 ml-2" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => deleteDocumentMutation.mutate({
                                candidatureId: selectedCandidature.id,
                                docType: 'bulletin',
                                docPath: url,
                                index: i,
                              })}
                              disabled={deleteDocumentMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedCandidature.copies_bac_urls?.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Copies du Baccalauréat</h4>
                    <div className="grid gap-2">
                      {selectedCandidature.copies_bac_urls.map((url: string, i: number) => {
                        const isFullUrl = url.startsWith('http');
                        return (
                          <div key={i} className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              className="justify-start h-auto py-3 flex-1"
                              onClick={async () => {
                                if (isFullUrl) {
                                  window.open(url, '_blank');
                                } else {
                                  const signedUrl = await getDocumentUrl(url);
                                  if (signedUrl) window.open(signedUrl, '_blank');
                                }
                              }}
                            >
                              <FileText className="w-4 h-4 mr-3 flex-shrink-0" />
                              <span className="flex-1 text-left">Copie {i + 1}</span>
                              <ExternalLink className="w-4 h-4 ml-2" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => deleteDocumentMutation.mutate({
                                candidatureId: selectedCandidature.id,
                                docType: 'copie_bac',
                                docPath: url,
                                index: i,
                              })}
                              disabled={deleteDocumentMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedCandidature.releve_concours_url && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Relevé de notes de concours</h4>
                    <div className="grid gap-2">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          className="justify-start h-auto py-3 flex-1"
                          onClick={async () => {
                            const url = selectedCandidature.releve_concours_url;
                            if (url.startsWith('http')) {
                              window.open(url, '_blank');
                            } else {
                              const signedUrl = await getDocumentUrl(url);
                              if (signedUrl) window.open(signedUrl, '_blank');
                            }
                          }}
                        >
                          <FileText className="w-4 h-4 mr-3 flex-shrink-0" />
                          <span className="flex-1 text-left">
                            {selectedCandidature.program === 'prepa-ecg' ? 'Relevé de notes BCE' : 'Relevé de notes de concours (CCINP, Mines-Ponts, Centrale-Supélec, X-ENS…)'}
                          </span>
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => deleteDocumentMutation.mutate({
                            candidatureId: selectedCandidature.id,
                            docType: 'releve_concours',
                            docPath: selectedCandidature.releve_concours_url,
                          })}
                          disabled={deleteDocumentMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {(selectedCandidature.cv_url || selectedCandidature.lettre_motivation_url || selectedCandidature.lettre_recommandation_url) && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Autres documents</h4>
                    <div className="grid gap-2">
                      {selectedCandidature.lettre_recommandation_url && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            className="justify-start h-auto py-3 flex-1"
                            onClick={async () => {
                              const url = selectedCandidature.lettre_recommandation_url;
                              if (url.startsWith('http')) {
                                window.open(url, '_blank');
                              } else {
                                const signedUrl = await getDocumentUrl(url);
                                if (signedUrl) window.open(signedUrl, '_blank');
                              }
                            }}
                          >
                            <FileText className="w-4 h-4 mr-3 flex-shrink-0" />
                            <span className="flex-1 text-left">Lettre de recommandation</span>
                            <ExternalLink className="w-4 h-4 ml-2" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => deleteDocumentMutation.mutate({
                              candidatureId: selectedCandidature.id,
                              docType: 'lettre_recommandation',
                              docPath: selectedCandidature.lettre_recommandation_url,
                            })}
                            disabled={deleteDocumentMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                      {selectedCandidature.cv_url && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            className="justify-start h-auto py-3 flex-1"
                            onClick={async () => {
                              const url = selectedCandidature.cv_url;
                              if (url.startsWith('http')) {
                                window.open(url, '_blank');
                              } else {
                                const signedUrl = await getDocumentUrl(url);
                                if (signedUrl) window.open(signedUrl, '_blank');
                              }
                            }}
                          >
                            <FileText className="w-4 h-4 mr-3 flex-shrink-0" />
                            <span className="flex-1 text-left">Document complémentaire / CV</span>
                            <ExternalLink className="w-4 h-4 ml-2" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => deleteDocumentMutation.mutate({
                              candidatureId: selectedCandidature.id,
                              docType: 'cv',
                              docPath: selectedCandidature.cv_url,
                            })}
                            disabled={deleteDocumentMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                      {selectedCandidature.lettre_motivation_url && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            className="justify-start h-auto py-3 flex-1"
                            onClick={async () => {
                              const url = selectedCandidature.lettre_motivation_url;
                              if (url.startsWith('http')) {
                                window.open(url, '_blank');
                              } else {
                                const signedUrl = await getDocumentUrl(url);
                                if (signedUrl) window.open(signedUrl, '_blank');
                              }
                            }}
                          >
                            <FileText className="w-4 h-4 mr-3 flex-shrink-0" />
                            <span className="flex-1 text-left">Lettre de motivation</span>
                            <ExternalLink className="w-4 h-4 ml-2" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => deleteDocumentMutation.mutate({
                              candidatureId: selectedCandidature.id,
                              docType: 'lettre',
                              docPath: selectedCandidature.lettre_motivation_url,
                            })}
                            disabled={deleteDocumentMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {!selectedCandidature.bulletins_urls?.length &&
                 !selectedCandidature.copies_bac_urls?.length &&
                 !selectedCandidature.cv_url &&
                 !selectedCandidature.lettre_motivation_url &&
                 !selectedCandidature.releve_concours_url &&
                 !selectedCandidature.lettre_recommandation_url && (
                  <div className="text-center py-8 text-muted-foreground">
                    Aucun document disponible
                  </div>
                )}

                <div className="space-y-3 pt-4 border-t border-[hsl(220,20%,20%)]">
                  <h4 className="font-medium text-foreground flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Ajouter un document
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Ajoutez des documents reçus par d'autres canaux (email, courrier, etc.)
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="border-2 border-dashed border-[hsl(220,20%,25%)] rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                      <Input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) handleAdditionalDocUpload(file, 'bulletin');
                          e.target.value = '';
                        }}
                        className="hidden"
                        id="add-bulletin"
                        disabled={isUploadingDoc}
                      />
                      <label htmlFor="add-bulletin" className="cursor-pointer block">
                        <Upload className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                        <span className="text-sm text-foreground">Bulletin scolaire</span>
                      </label>
                    </div>
                    <div className="border-2 border-dashed border-[hsl(220,20%,25%)] rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) handleAdditionalDocUpload(file, 'cv');
                          e.target.value = '';
                        }}
                        className="hidden"
                        id="add-cv"
                        disabled={isUploadingDoc}
                      />
                      <label htmlFor="add-cv" className="cursor-pointer block">
                        <Upload className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                        <span className="text-sm text-foreground">CV</span>
                      </label>
                    </div>
                    <div className="border-2 border-dashed border-[hsl(220,20%,25%)] rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) handleAdditionalDocUpload(file, 'lettre');
                          e.target.value = '';
                        }}
                        className="hidden"
                        id="add-lettre"
                        disabled={isUploadingDoc}
                      />
                      <label htmlFor="add-lettre" className="cursor-pointer block">
                        <Upload className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                        <span className="text-sm text-foreground">Lettre de motivation</span>
                      </label>
                    </div>
                  </div>
                  {isUploadingDoc && (
                    <div className="text-center text-sm text-muted-foreground">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary inline-block mr-2"></div>
                      Upload en cours...
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Tab: Historique */}
              <TabsContent value="historique" className="space-y-6 mt-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-foreground flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" /> Interactions
                    </h4>
                    {selectedCandidature.contacts?.id && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => setAddInteractionOpen(true)}
                      >
                        <Plus className="w-4 h-4" />
                        Ajouter une interaction
                      </Button>
                    )}
                  </div>
                  {interactions && interactions.length > 0 ? (
                    <div className="space-y-2">
                      {interactions.map((interaction: any) => (
                        <div key={interaction.id} className="bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                          <div className="flex items-start justify-between">
                            <div>
                              <Badge variant="outline" className="text-xs">
                                {interaction.interaction_type}
                              </Badge>
                              {interaction.program && (
                                <Badge variant="secondary" className="text-xs ml-2">
                                  {interaction.program}
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(interaction.created_at), 'dd MMM yyyy HH:mm', { locale: fr })}
                            </span>
                          </div>
                          {interaction.comments && (
                            <p className="text-sm text-muted-foreground mt-2">{interaction.comments}</p>
                          )}
                          {interaction.event_type && (
                            <p className="text-sm text-foreground mt-1">Événement : {interaction.event_type}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Aucune interaction enregistrée</p>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-foreground flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Emails envoyés
                  </h4>
                  {emailEvents && emailEvents.length > 0 ? (
                    <div className="space-y-2">
                      {emailEvents.map((email: any) => (
                        <div key={email.id} className="bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-foreground text-sm">{email.subject || email.email_type}</p>
                              <Badge 
                                variant="outline" 
                                className={`text-xs mt-1 ${
                                  email.status === 'delivered' ? 'text-green-400' :
                                  email.status === 'opened' ? 'text-blue-400' :
                                  email.status === 'bounced' ? 'text-red-400' : ''
                                }`}
                              >
                                {email.status}
                              </Badge>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(email.created_at), 'dd MMM yyyy HH:mm', { locale: fr })}
                            </span>
                          </div>
                          {email.opened_at && (
                            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Ouvert {email.open_count || 1}x - dernière : {format(new Date(email.last_opened_at || email.opened_at), 'dd/MM HH:mm', { locale: fr })}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Aucun email envoyé</p>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Timeline candidature
                  </h4>
                  <div className="bg-[hsl(220,20%,16%)] p-4 rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Créée le</span>
                      <span className="text-foreground">
                        {format(new Date(selectedCandidature.created_at), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                      </span>
                    </div>
                    {selectedCandidature.submitted_at && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Soumise le</span>
                        <span className="text-foreground">
                          {format(new Date(selectedCandidature.submitted_at), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Dernière mise à jour</span>
                      <span className="text-foreground">
                        {format(new Date(selectedCandidature.updated_at), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                      </span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab: Notes */}
              <TabsContent value="notes" className="space-y-4 mt-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Notes internes (visibles uniquement par l'équipe)</p>
                  <Textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Ajouter des notes sur cette candidature..."
                    rows={8}
                    className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                  />
                  <Button 
                    className="mt-3 w-full"
                    onClick={() => updateNotesMutation.mutate({ id: selectedCandidature.id, notes })}
                  >
                    Enregistrer les notes
                  </Button>
                </div>
              </TabsContent>

              {/* Tab: Test de maths */}
              <TabsContent value="test-maths" className="mt-4">
                <MathTestTab
                  candidatureId={selectedCandidature.id}
                  program={selectedCandidature.program}
                  contactEmail={selectedCandidature.contacts?.email}
                  contactFirstName={selectedCandidature.contacts?.first_name}
                  contactLastName={selectedCandidature.contacts?.last_name}
                />
              </TabsContent>

              {/* Tab: Avis professeurs */}
              <TabsContent value="avis-profs" className="mt-4">
                <ProfessorReviewsPanel candidatureId={selectedCandidature.id} />
              </TabsContent>

              {/* Tab: Emails */}
              <TabsContent value="emails" className="mt-4">
                <CandidatureEmailsPanel candidatureId={selectedCandidature.id} />
              </TabsContent>

            </Tabs>
          )}

          {selectedCandidature?.contacts?.id && (
            <AddActivityDialog
              open={addInteractionOpen}
              onOpenChange={setAddInteractionOpen}
              contactId={selectedCandidature.contacts.id}
              contactEmail={selectedCandidature.contacts.email}
            />
          )}
        </SheetContent>
      </Sheet>
    </AdminLayout>
  );
};

export default AdminCandidatures;
