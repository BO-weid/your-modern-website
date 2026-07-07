import { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import AscensionPipe from '@/components/admin/AscensionPipe';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Search, Mail, Phone, Users, GraduationCap, BookOpen, CalendarCheck,
  Eye, LayoutGrid, List, CalendarDays, History, CalendarIcon, X, AlertTriangle, Briefcase, RefreshCw,
  Star, UserPlus
} from 'lucide-react';
import AddContactDialog from '@/components/admin/AddContactDialog';
import CopyEmailsButton from '@/components/admin/CopyEmailsButton';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useContactProfile } from '@/hooks/useContactProfile';
import CRMKanbanView from '@/components/admin/CRMKanbanView';
import PriorityKanbanView from '@/components/admin/PriorityKanbanView';
import PriorityLeadsTable from '@/components/admin/PriorityLeadsTable';
import { NiveauBadge } from '@/components/admin/NiveauBadge';
import BrochureLeadsTable from '@/components/admin/BrochureLeadsTable';
import JPOConfirmationTable from '@/components/admin/JPOConfirmationTable';
import CandidatureSourceView from '@/components/admin/CandidatureSourceView';
import CRMDashboard from '@/components/admin/CRMDashboard';
import DuplicateContactsSection from '@/components/admin/DuplicateContactsSection';
import HRApplicationsTable from '@/components/admin/HRApplicationsTable';
import { toast } from 'sonner';
import { 
  STATUS_CONFIG, 
  getStatusConfig, 
  isValidStatus, 
  normalizeStatus,
  type ContactStatus 
} from '@/lib/contactStatus';
import {
  DERIVED_STATUS_CONFIG,
  getDerivedContactStatus,
  type DerivedContactStatus,
} from '@/lib/contactDerivedStatus';
import { computeContactPriority } from '@/lib/contactPriority';
import { normalizeNiveau } from '@/lib/niveau';
import { promoteNiveauBucket } from '@/lib/niveauActuel';
import { indexHouseholdMatches, type HouseholdMatch } from '@/lib/householdMatch';
import { computeHeatScore, type HeatResult, type HeatSignalInput } from '@/lib/heatScore';
import { classifyContact, classifyPrepaTrack, classifyCandidatureYear, UNIVERSE_LABELS, PREPA_TRACK_LABELS, CANDIDATURE_YEAR_LABELS, type Universe, type PrepaTrack, type CandidatureYear } from '@/lib/contactUniverse';
import { formatDistanceToNowStrict } from 'date-fns';

// Helper to get the school year start date (September 1st)
const getSchoolYearStartDate = (): Date => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const septemberFirst = new Date(currentYear, 8, 1); // September is month 8 (0-indexed)
  
  // If we're before September, the school year started last year
  if (now < septemberFirst) {
    return new Date(currentYear - 1, 8, 1);
  }
  return septemberFirst;
};

const schoolYearStart = getSchoolYearStartDate();

// Normalize phone strings to digits only (for tolerant phone search)
const digitsOnly = (s: any): string => (typeof s === 'string' ? s.replace(/\D/g, '') : '');

// Search match helper: name / email + phone (digits-only) if the query contains digits
const matchesContactSearch = (contact: any, term: string): boolean => {
  if (!term) return true;
  const lower = term.toLowerCase();
  if (
    contact.first_name?.toLowerCase().includes(lower) ||
    contact.last_name?.toLowerCase().includes(lower) ||
    contact.email?.toLowerCase().includes(lower)
  ) {
    return true;
  }
  const termDigits = digitsOnly(term);
  if (termDigits.length >= 3) {
    const phones = [
      contact.phone,
      contact.telephone,
      contact.mobile,
      contact.parent_phone,
      contact.parent1_phone,
      contact.parent2_phone,
    ];
    return phones.some((p) => {
      const d = digitsOnly(p);
      return d && d.includes(termDigits);
    });
  }
  return false;
};

// Upcoming JPO dates - based on actual event dates
const upcomingJPODates = [
  { value: '2025-11-29', label: '29 novembre 2025', keywords: ['29 novembre', 'novembre 2025'] },
  { value: '2026-01-10', label: '10 janvier 2026', keywords: ['10 janvier', 'janvier 2026'] },
  { value: '2026-03-14', label: '14 mars 2026', keywords: ['14 mars', 'mars 2026'] },
  { value: '2026-05-30', label: '30 mai 2026', keywords: ['30 mai', 'mai 2026'] },
];

// Inner component rendered INSIDE AdminLayout (and thus inside ContactProfileProvider)
const AdminCRMInner = () => {
  // Onglet actif piloté par l'URL (?tab=priorite|brochures|…) — permet aux
  // cartes du dashboard de pointer directement le bon onglet.
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'tous';
  const handleTabChange = useCallback((v: string) => {
    setSearchParams(prev => {
      const p = new URLSearchParams(prev);
      p.set('tab', v);
      return p;
    }, { replace: true });
  }, [setSearchParams]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterUniverse, setFilterUniverse] = useState<string>('all');
  const { openContactProfile } = useContactProfile();
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [kanbanGroupBy, setKanbanGroupBy] = useState<'status' | 'source' | 'niveau' | 'action'>('status');
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [priorityReasonFilter, setPriorityReasonFilter] = useState<string>('all');
  // Onglet Priorité Parcoursup : filtre par statut d'appel (À appeler, Sans réponse…)
  // et par filière (ECG / Scientifique). 'all' = pas de filtre.
  const [priorityCallFilter, setPriorityCallFilter] = useState<string>('all');
  const [priorityTrackFilter, setPriorityTrackFilter] = useState<string>('all');
  const [priorityYearFilter, setPriorityYearFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [filterJpoDate, setFilterJpoDate] = useState<string>('all');
  const [addContactOpen, setAddContactOpen] = useState(false);

  const queryClient = useQueryClient();

  // Contacts basculés dans le pipe Ascension → masqués des listes de travail prépa
  // (Priorité Parcoursup, Brochures). Ils vivent dans l'onglet CRM prépa → Ascension.
  const { data: ascensionContactIdSet } = useQuery({
    queryKey: ['ascension-dossier-contact-ids'],
    queryFn: async () => {
      const { data, error } = await supabase.from('ascension_dossiers' as never).select('contact_id');
      if (error) throw error;
      return new Set(((data ?? []) as Array<{ contact_id: string }>).map((d) => d.contact_id));
    },
  });

  // Fetch all contacts with related data — paginated to bypass the 1000-row Supabase cap
  const { data: contacts, isLoading: contactsLoading, error: contactsError } = useQuery({
    queryKey: ['crm-contacts'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('contacts_prepa' as any)
          .select('*')
          .order('created_at', { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        const rows = (data ?? []) as any[];
        if (rows.length === 0) break;
        all.push(...rows);
        if (rows.length < pageSize) break;
        from += pageSize;
      }
      return all;
    },
    retry: 2,
    refetchOnWindowFocus: true,
  });

  // Fetch candidatures
  const { data: candidatures } = useQuery({
    queryKey: ['crm-candidatures'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          *,
          contact:contacts(*)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    retry: 2,
    refetchOnWindowFocus: true,
  });

  // Fetch stage enrollments
  const { data: stageEnrollments } = useQuery({
    queryKey: ['crm-stage-enrollments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`
          *,
          contact:contacts(*),
          stage:stages(id, title, slug)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    retry: 2,
    refetchOnWindowFocus: true,
  });

  // Fetch JPO registrations - only from current school year
  const { data: jpoRegistrations } = useQuery({
    queryKey: ['crm-jpo-registrations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          *,
          contact:contacts(*)
        `)
        .or('interaction_type.eq.jpo,event_type.ilike.%journée portes ouvertes%,event_type.ilike.%jpo%')
        .gte('created_at', schoolYearStart.toISOString())
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    retry: 2,
    refetchOnWindowFocus: true,
  });

  // Fetch brochure follow-ups (full payload) — sert à la fois aux statuts dérivés
  // et au mode "Action" du Kanban à prioriser.
  const { data: brochureFollowUps } = useQuery({
    queryKey: ['crm-brochure-followups-full'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('brochure_follow_ups')
          .select('id, interaction_id, contact_id, qualification, call_status, call_date, call_notes, first_call_status, second_call_status, next_follow_up_date, manual_to_follow, updated_at')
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
    retry: 2,
  });

  // Brochure interactions per contact (for linking new follow-ups + user_type / student_level)
  const { data: brochureInteractions } = useQuery({
    queryKey: ['crm-brochure-interactions'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('interactions')
          .select('id, contact_id, user_type, student_level, program, created_at')
          .eq('interaction_type', 'brochure')
          .order('created_at', { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        all.push(...data);
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return all;
    },
    retry: 2,
  });

  // Brochure email events (for the Email Ouvert / Non ouvert badge)
  const { data: brochureEmailEvents } = useQuery({
    queryKey: ['crm-brochure-email-events'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('email_events')
          .select('contact_id, opened_at')
          .eq('email_type', 'brochure')
          .order('contact_id', { ascending: true })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        all.push(...data);
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return all;
    },
    retry: 2,
  });

  // Engagement email TOUS types (ouvertures + clics, avec récence) — pour le score de chaleur.
  const { data: emailEngagement } = useQuery({
    queryKey: ['crm-email-engagement'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('email_events')
          .select('contact_id, opened_at, last_opened_at, clicked_at, last_clicked_at')
          .order('contact_id', { ascending: true })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        all.push(...data);
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return all;
    },
    retry: 2,
  });

  // Group JPO registrations by date based on event_date field (ISO format)
  const jpoByDate = useMemo(() => {
    if (!jpoRegistrations) return { all: [], byDate: {} as Record<string, any[]> };
    
    const byDate: Record<string, any[]> = {};
    upcomingJPODates.forEach(d => { byDate[d.value] = []; });
    
    jpoRegistrations.forEach(reg => {
      // First, check event_date field (ISO format: 2026-01-10)
      if (reg.event_date) {
        const eventDateStr = reg.event_date.split('T')[0]; // Get YYYY-MM-DD part
        if (byDate[eventDateStr]) {
          byDate[eventDateStr].push(reg);
          return;
        }
      }
      
      // Fallback: check needs_expressed field for legacy data
      const needsLower = (reg.needs_expressed || '').toLowerCase();
      for (const jpoDate of upcomingJPODates) {
        const matches = jpoDate.keywords.some(kw => needsLower.includes(kw.toLowerCase()));
        if (matches) {
          byDate[jpoDate.value].push(reg);
          return;
        }
      }
      // If no specific date is found, it won't be counted in any specific date
    });
    
    return { all: jpoRegistrations, byDate };
  }, [jpoRegistrations]);

  // Filtered JPO registrations based on selected date filter
  const filteredJpoRegistrations = useMemo(() => {
    if (filterJpoDate === 'all') return jpoByDate.all;
    return jpoByDate.byDate[filterJpoDate] || [];
  }, [jpoByDate, filterJpoDate]);

  

  // (Split current vs previous school year is computed after contactSignals,
  // so it can rely on the aggregated `lastInteraction` per contact.)


  // Pre-compute per-contact signals: badges, universe, last interaction date.
  // Uses queries already loaded — no extra fetch.
  const contactSignals = useMemo(() => {
    const candByContact = new Map<string, any[]>();
    (candidatures || []).forEach((c: any) => {
      if (!c.contact_id) return;
      const arr = candByContact.get(c.contact_id) || [];
      arr.push(c);
      candByContact.set(c.contact_id, arr);
    });

    const stageByContact = new Map<string, any[]>();
    (stageEnrollments || []).forEach((s: any) => {
      if (!s.contact_id) return;
      const arr = stageByContact.get(s.contact_id) || [];
      arr.push(s);
      stageByContact.set(s.contact_id, arr);
    });

    const jpoByContact = new Map<string, any[]>();
    (jpoRegistrations || []).forEach((r: any) => {
      if (!r.contact_id) return;
      const arr = jpoByContact.get(r.contact_id) || [];
      arr.push(r);
      jpoByContact.set(r.contact_id, arr);
    });

    const brochureByContact = new Map<string, any[]>();
    (brochureInteractions || []).forEach((i: any) => {
      if (!i.contact_id) return;
      const arr = brochureByContact.get(i.contact_id) || [];
      arr.push(i);
      brochureByContact.set(i.contact_id, arr);
    });

    const map = new Map<string, {
      badges: { key: string; label: string; cls: string }[];
      universe: Universe;
      prepaTrack: PrepaTrack | null;
      candidatureYear: CandidatureYear | null;
      lastInteraction: Date | null;
    }>();

    (contacts || []).forEach((c: any) => {
      const cands = candByContact.get(c.id) || [];
      const stages = stageByContact.get(c.id) || [];
      const jpos = jpoByContact.get(c.id) || [];
      const brochures = brochureByContact.get(c.id) || [];
      const src = (c.source || '').toLowerCase();

      const candPrograms = cands.map((x: any) => x.program).filter(Boolean);
      const brochurePrograms = brochures.map((x: any) => x.program).filter(Boolean);

      const universe = classifyContact({
        source: c.source,
        programs_interested: c.programs_interested,
        hasStageEnrollment: stages.length > 0,
        candidaturePrograms: candPrograms,
        brochurePrograms,
      });

      // Filière prépa (ECG / Scientifique) — seulement pertinent pour l'univers prépa.
      const prepaTrack = universe === 'prepa'
        ? classifyPrepaTrack({
            source: c.source,
            programs_interested: c.programs_interested,
            candidaturePrograms: candPrograms,
            brochurePrograms,
          })
        : null;

      // Année visée d'après le dossier de candidature (1ʳᵉ / 2ᵉ / Khûbe) —
      // distincte de contact.classe. Pertinent pour l'univers prépa.
      const candidatureYear = universe === 'prepa'
        ? classifyCandidatureYear(cands)
        : null;

      const badges: { key: string; label: string; cls: string }[] = [];

      // Badge Univers (toujours en premier, pour audit visuel rapide)
      const universeBadgeCls: Record<Universe, string> = {
        prepa: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40',
        ascension: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
        talents: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
        stage: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
        autre: 'bg-slate-500/15 text-slate-300 border-slate-500/40',
      };
      badges.push({
        key: 'universe',
        label: `🧭 ${UNIVERSE_LABELS[universe]}`,
        cls: universeBadgeCls[universe],
      });

      // Badges d'origine (signaux)
      const natureLead = (c.nature_lead || '').toLowerCase();
      if (src === 'chatbot' || src.startsWith('chatbot') || natureLead.startsWith('chatbot')) {
        badges.push({ key: 'chatbot', label: '🤖 Chatbot', cls: 'bg-purple-500/10 text-purple-400 border-purple-500/30' });
      }
      if (src.includes('brochure') || brochures.length > 0) {
        badges.push({ key: 'brochure', label: '📘 Brochure', cls: 'bg-blue-500/10 text-blue-400 border-blue-500/30' });
      }
      if (jpos.length > 0) {
        badges.push({ key: 'jpo', label: '🎓 JPO', cls: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' });
      }
      if (cands.length > 0) {
        badges.push({ key: 'candidat', label: '📝 Candidat', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' });
      }
      if (stages.length > 0 || src.includes('stage_checkout')) {
        badges.push({ key: 'stage', label: '🎒 Stage', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/30' });
      }
      if (src.startsWith('crm_talents') || src.includes('talents')) {
        badges.push({ key: 'talents-src', label: '⭐ Talents (import)', cls: 'bg-orange-500/10 text-orange-400 border-orange-500/30' });
      }
      if (src.includes('landing_page') || src === 'ig' || src === 'meta' || c.utm_source) {
        if (!badges.some(b => b.key === 'pub'))
          badges.push({ key: 'pub', label: '📣 Pub', cls: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30' });
      }
      if (src === 'admin_manual') {
        badges.push({ key: 'manuel', label: '✋ Manuel', cls: 'bg-gray-500/10 text-gray-400 border-gray-500/30' });
      }

      const candidates: number[] = [];
      if (c.last_interaction_at) candidates.push(new Date(c.last_interaction_at).getTime());
      if (c.first_interaction_at) candidates.push(new Date(c.first_interaction_at).getTime());
      cands.forEach((x: any) => x.created_at && candidates.push(new Date(x.created_at).getTime()));
      stages.forEach((x: any) => x.created_at && candidates.push(new Date(x.created_at).getTime()));
      jpos.forEach((x: any) => x.created_at && candidates.push(new Date(x.created_at).getTime()));
      const lastInteraction = candidates.length > 0 ? new Date(Math.max(...candidates)) : null;

      map.set(c.id, { badges, universe, prepaTrack, candidatureYear, lastInteraction });
    });

    return map;
  }, [contacts, candidatures, stageEnrollments, jpoRegistrations, brochureInteractions]);

  // Split contacts between current school year and previous years.
  // Critère : la dernière interaction agrégée (contactSignals.lastInteraction)
  // doit être >= 1er septembre de l'année académique courante. Si aucune
  // interaction n'existe, on retombe sur created_at pour ne perdre personne.
  const { currentYearContacts, previousYearContacts } = useMemo(() => {
    const current: typeof contacts = [];
    const previous: typeof contacts = [];
    if (!contacts) return { currentYearContacts: current, previousYearContacts: previous };
    contacts.forEach(contact => {
      const last = contactSignals.get(contact.id)?.lastInteraction || null;
      const ref = last ?? (contact.created_at ? new Date(contact.created_at) : null);
      if (ref && ref >= schoolYearStart) current.push(contact);
      else previous.push(contact);
    });
    return { currentYearContacts: current, previousYearContacts: previous };
  }, [contacts, contactSignals]);


  // Index follow_ups par contact (dernier par updated_at).
  const followUpsByContact = useMemo(() => {
    const m = new Map<string, any>();
    (brochureFollowUps || []).forEach((f: any) => {
      if (!f.contact_id) return;
      const prev = m.get(f.contact_id);
      if (!prev) { m.set(f.contact_id, f); return; }
      const a = new Date(prev.updated_at || 0).getTime();
      const b = new Date(f.updated_at || 0).getTime();
      if (b >= a) m.set(f.contact_id, f);
    });
    return m;
  }, [brochureFollowUps]);

  // Latest brochure interaction per contact (for follow-up linkage + user_type / student_level).
  const brochureInteractionByContact = useMemo(() => {
    const m = new Map<string, any>();
    (brochureInteractions || []).forEach((i: any) => {
      if (!i.contact_id) return;
      const prev = m.get(i.contact_id);
      if (!prev) { m.set(i.contact_id, i); return; }
      const a = new Date(prev.created_at || 0).getTime();
      const b = new Date(i.created_at || 0).getTime();
      if (b >= a) m.set(i.contact_id, i);
    });
    return m;
  }, [brochureInteractions]);

  // Contacts who opened at least one brochure email.
  const emailOpenedContactIds = useMemo(() => {
    const s = new Set<string>();
    (brochureEmailEvents || []).forEach((e: any) => {
      if (e.contact_id && e.opened_at) s.add(e.contact_id);
    });
    return s;
  }, [brochureEmailEvents]);

  // Set des contacts inscrits à un événement à venir (JPO/réunion/webinaire).
  const upcomingEventContactIds = useMemo(() => {
    const s = new Set<string>();
    const now = new Date();
    (jpoRegistrations || []).forEach((r: any) => {
      if (!r.contact_id) return;
      const ev = r.event_date ? new Date(r.event_date) : null;
      if (ev && ev >= now) s.add(r.contact_id);
    });
    return s;
  }, [jpoRegistrations]);

  // Set des contacts ayant participé/été inscrits à une JPO PASSÉE.
  const pastEventContactIds = useMemo(() => {
    const s = new Set<string>();
    const now = new Date();
    (jpoRegistrations || []).forEach((r: any) => {
      if (!r.contact_id) return;
      const ev = r.event_date ? new Date(r.event_date) : null;
      if (ev && ev < now) s.add(r.contact_id);
    });
    return s;
  }, [jpoRegistrations]);

  // Set des contacts ayant un signal brochure (interaction OU follow-up).
  const brochureSignalContactIds = useMemo(() => {
    const s = new Set<string>();
    (brochureInteractions || []).forEach((i: any) => i.contact_id && s.add(i.contact_id));
    (brochureFollowUps || []).forEach((f: any) => f.contact_id && s.add(f.contact_id));
    return s;
  }, [brochureInteractions, brochureFollowUps]);

  // Set des contacts avec une candidature non terminée (partielle OU status 'en_cours').
  // Une candidature COMPLÈTE prime : un contact qui a au moins une candidature aboutie
  // n'est plus marqué « partielle » — évite qu'une candidature résiduelle (doublon, ou
  // import historique resté en status='en_cours' / submitted_at=null) le signale à tort.
  const partialCandidatureContactIds = useMemo(() => {
    const partial = new Set<string>();
    const complete = new Set<string>();
    (candidatures || []).forEach((c: any) => {
      if (!c.contact_id) return;
      const isComplete = c.submitted_at !== null && c.status !== 'en_cours';
      if (isComplete) complete.add(c.contact_id);
      // Une candidature ABANDONNÉE n'est plus « non terminée » : elle ne doit
      // plus déclencher le badge 📝 ni la raison de priorité partial_candidature.
      else if (c.status !== 'abandonne') partial.add(c.contact_id);
    });
    complete.forEach((id) => partial.delete(id));
    return partial;
  }, [candidatures]);

  // Rapprochement « foyer » (lecture seule, cf. src/lib/householdMatch.ts).
  // 1) Contacts ayant une candidature COMPLÈTE (soumise et pas 'en_cours') — mêmes
  //    règles que partialCandidatureContactIds, par complément.
  // 2) Pour chaque contact, les membres de SON foyer ayant une candidature complète
  //    (parent dont l'enfant a candidaté, fratrie…), enrichis du programme + date.
  const { completeCandidatureContactIds, householdWinsByContact } = useMemo(() => {
    type EnrichedWin = Omit<HouseholdMatch, 'confidence' | 'via'> & {
      confidence: 'high' | 'medium';
      via: 'phone' | 'name_zip';
      program?: string | null;
      candidatureDate?: Date | null;
    };

    // Une candidature est considérée « gagnée » si son statut traduit qu'elle
    // a été traitée favorablement après l'instruction Parcoursup, ET que la
    // dernière mise à jour est postérieure au 2 juin 2026 (jour des résultats).
    // 'proposition_declinee' = perdu, exclu.
    const WON_STATUSES = new Set([
      'complete',
      'accepte',
      'liste_attente',
      'acompte_verse',
      'proposition_acceptee',
      'proposition_acceptation',
      'entretien_fixe',
      'a_ete_recontacte',
      'delai_depasse',
      'refuse',
    ]);
    const WON_AFTER = new Date('2026-06-02T00:00:00Z');

    // Info de candidature complète la plus récente par contact (programme + date).
    // Règle : la candidature doit avoir été SOUMISE (submitted_at non null) ET soumise
    // après le 2 juin 2026. On n'utilise plus updated_at/created_at comme fallback :
    // une simple modification de statut ou de note interne ne doit pas faire « gagner ».
    const completeInfo = new Map<string, { program?: string | null; date: Date | null }>();
    (candidatures || []).forEach((c: any) => {
      if (!c.contact_id) return;
      if (!WON_STATUSES.has(c.status)) return;
      if (!c.submitted_at) return;
      const refDate = new Date(c.submitted_at);
      if (Number.isNaN(refDate.getTime()) || refDate < WON_AFTER) return;
      const prev = completeInfo.get(c.contact_id);
      if (!prev || !prev.date || refDate > prev.date) {
        completeInfo.set(c.contact_id, { program: c.program ?? null, date: refDate });
      }
    });
    const completeIds = new Set<string>(completeInfo.keys());

    // Index foyer : pour chaque contact, les membres du foyer présents dans completeIds.
    const matches = indexHouseholdMatches((contacts || []) as any[], completeIds);
    const wins = new Map<string, EnrichedWin[]>();
    matches.forEach((arr, cid) => {
      // On ne garde que les rapprochements vers un AUTRE contact que soi.
      const enriched = arr
        .filter((m) => m.contactId !== cid)
        .filter((m): m is HouseholdMatch & { confidence: 'high' | 'medium'; via: 'phone' | 'name_zip' } =>
          (m.confidence === 'high' || m.confidence === 'medium') && (m.via === 'phone' || m.via === 'name_zip')
        )
        .map((m) => {
          const info = completeInfo.get(m.contactId);
          return { ...m, program: info?.program ?? null, candidatureDate: info?.date ?? null };
        });
      if (enriched.length > 0) wins.set(cid, enriched);
    });

    return { completeCandidatureContactIds: completeIds, householdWinsByContact: wins };
  }, [candidatures, contacts]);

  // Signaux dérivés (pour le Kanban global "Tous")
  const derivedSignalsMap = useMemo(() => {
    const candSet = new Set<string>(
      (candidatures || []).map((c: any) => c.contact_id).filter(Boolean),
    );
    const hotWarmSet = new Set<string>(
      (brochureFollowUps || [])
        .filter((f: any) => f.qualification === 'hot' || f.qualification === 'warm')
        .map((f: any) => f.contact_id)
        .filter(Boolean),
    );
    const m = new Map<string, any>();
    (contacts || []).forEach((c: any) => {
      const fu = followUpsByContact.get(c.id);
      m.set(c.id, {
        hasCandidature: candSet.has(c.id),
        hasJpoRegistration: upcomingEventContactIds.has(c.id) || pastEventContactIds.has(c.id),
        hasHotOrWarmBrochure: hotWarmSet.has(c.id),
        hasBrochureSignal: brochureSignalContactIds.has(c.id),
        brochureCallStatus: fu?.call_status || null,
        lastInteractionAt: contactSignals.get(c.id)?.lastInteraction || null,
      });
    });
    return m;
  }, [contacts, candidatures, brochureFollowUps, upcomingEventContactIds, pastEventContactIds, brochureSignalContactIds, followUpsByContact, contactSignals]);

  // Priorité automatique (étoile) — règles métier.
  const priorityMap = useMemo(() => {
    const candSet = new Set<string>(
      (candidatures || []).map((c: any) => c.contact_id).filter(Boolean),
    );
    const m = new Map<string, { isPriority: boolean; reasons: string[]; reasonCodes: string[] }>();
    (contacts || []).forEach((c: any) => {
      const fu = followUpsByContact.get(c.id);
      const manual = normalizeStatus(c.status);
      const result = computeContactPriority({
        isManualPriority: !!c.is_priority,
        hasPastJpo: pastEventContactIds.has(c.id),
        hasFutureJpo: upcomingEventContactIds.has(c.id),
        hasCandidature: candSet.has(c.id),
        hasPartialCandidature: partialCandidatureContactIds.has(c.id),
        // « Gagné » : candidature aboutie, soi OU un membre du foyer — même
        // ensemble que le badge ✅ Gagné de PriorityLeadsTable, pour rester cohérent.
        hasWonCandidature:
          completeCandidatureContactIds.has(c.id) || householdWinsByContact.has(c.id),
        isLost: manual === 'lost' || fu?.call_status === 'lost',
        brochureQualification: fu?.qualification || null,
        brochureManualToFollow: !!fu?.manual_to_follow,
        brochureCallStatus: fu?.call_status || null,
        priorityDismissedAt: c.priority_dismissed_at ? new Date(c.priority_dismissed_at) : null,
        // Garde-fou funnel : Seconde/Première À L'INSTANT T = vivier 2027+, pas
        // du Parcoursup — n'entre que sur étoile manuelle ou candidature.
        // Niveau promu via l'ancre classe_annee (une Première 2025/2026 devient
        // Terminale à la rentrée 2026 et entre alors dans les cibles).
        niveauBucket: promoteNiveauBucket(normalizeNiveau(c.classe), c.classe_annee ?? null).bucket,
      });
      m.set(c.id, result);
    });
    return m;
  }, [contacts, candidatures, followUpsByContact, pastEventContactIds, upcomingEventContactIds, partialCandidatureContactIds, completeCandidatureContactIds, householdWinsByContact]);

  // Engagement email agrégé par contact (dernière ouverture / dernier clic, tous types).
  const emailEngagementByContact = useMemo(() => {
    const m = new Map<string, { lastOpenedAt: Date | null; lastClickedAt: Date | null }>();
    (emailEngagement || []).forEach((e: any) => {
      if (!e.contact_id) return;
      const opened = e.last_opened_at || e.opened_at;
      const clicked = e.last_clicked_at || e.clicked_at;
      const prev = m.get(e.contact_id) || { lastOpenedAt: null, lastClickedAt: null };
      if (opened) {
        const d = new Date(opened);
        if (!prev.lastOpenedAt || d > prev.lastOpenedAt) prev.lastOpenedAt = d;
      }
      if (clicked) {
        const d = new Date(clicked);
        if (!prev.lastClickedAt || d > prev.lastClickedAt) prev.lastClickedAt = d;
      }
      m.set(e.contact_id, prev);
    });
    return m;
  }, [emailEngagement]);

  // Score de chaleur par contact = récence × intensité (cf. src/lib/heatScore.ts). Lecture seule.
  const heatScoreByContact = useMemo(() => {
    const now = new Date();

    // Dernière candidature non terminée par contact.
    const partialCandDate = new Map<string, Date>();
    (candidatures || []).forEach((c: any) => {
      if (!c.contact_id) return;
      if ((c.submitted_at === null || c.status === 'en_cours') && c.status !== 'abandonne') {
        const d = c.created_at ? new Date(c.created_at) : null;
        if (d) {
          const prev = partialCandDate.get(c.contact_id);
          if (!prev || d > prev) partialCandDate.set(c.contact_id, d);
        }
      }
    });

    // JPO : événement à venir le plus proche + JPO passée la plus récente.
    const upcomingJpoDate = new Map<string, Date>();
    const pastJpoDate = new Map<string, Date>();
    (jpoRegistrations || []).forEach((r: any) => {
      if (!r.contact_id || !r.event_date) return;
      const d = new Date(r.event_date);
      if (d >= now) {
        const prev = upcomingJpoDate.get(r.contact_id);
        if (!prev || d < prev) upcomingJpoDate.set(r.contact_id, d);
      } else {
        const prev = pastJpoDate.get(r.contact_id);
        if (!prev || d > prev) pastJpoDate.set(r.contact_id, d);
      }
    });

    const m = new Map<string, HeatResult>();
    (contacts || []).forEach((c: any) => {
      const eng = emailEngagementByContact.get(c.id);
      const brochure = brochureInteractionByContact.get(c.id) as any;
      const signals: HeatSignalInput[] = [
        { type: 'email_click', at: eng?.lastClickedAt ?? null },
        { type: 'email_open', at: eng?.lastOpenedAt ?? null },
        { type: 'partial_candidature', at: partialCandDate.get(c.id) ?? null },
        { type: 'upcoming_event', at: upcomingJpoDate.get(c.id) ?? null },
        { type: 'past_jpo', at: pastJpoDate.get(c.id) ?? null },
        { type: 'brochure', at: brochure?.created_at ? new Date(brochure.created_at) : null },
      ];
      m.set(c.id, computeHeatScore(signals, now));
    });
    return m;
  }, [contacts, candidatures, jpoRegistrations, emailEngagementByContact, brochureInteractionByContact]);

  // Filter contacts (current year only by default).
  // Le filtre "Statut" porte désormais sur le statut DÉRIVÉ (Brochure, JPO, Candidat…),
  // pas sur la colonne contacts.status.
  const filteredContacts = useMemo(() => {
    return currentYearContacts.filter(contact => {
      const matchesSearch = matchesContactSearch(contact, searchTerm);
      const derived = getDerivedContactStatus(contact, derivedSignalsMap.get(contact.id) || {});
      const matchesStatus = filterStatus === 'all' || derived === filterStatus;
      const universe = contactSignals.get(contact.id)?.universe ?? 'autre';
      const matchesUniverse = filterUniverse === 'all' || universe === filterUniverse;
      const matchesPriority = !priorityOnly || (priorityMap.get(contact.id)?.isPriority ?? false);
      return matchesSearch && matchesStatus && matchesUniverse && matchesPriority;
    });
  }, [currentYearContacts, searchTerm, filterStatus, filterUniverse, priorityOnly, derivedSignalsMap, contactSignals, priorityMap]);

  // Filter previous year contacts — mêmes filtres que "Tous" (statut dérivé,
  // univers, prioritaires), plus le filtre de plage de dates spécifique à
  // l'onglet année précédente (basé sur la dernière interaction).
  const filteredPreviousYearContacts = useMemo(() => {
    return previousYearContacts.filter(contact => {
      const matchesSearch = matchesContactSearch(contact, searchTerm);
      const derived = getDerivedContactStatus(contact, derivedSignalsMap.get(contact.id) || {});
      const matchesStatus = filterStatus === 'all' || derived === filterStatus;
      const universe = contactSignals.get(contact.id)?.universe ?? 'autre';
      const matchesUniverse = filterUniverse === 'all' || universe === filterUniverse;
      const matchesPriority = !priorityOnly || (priorityMap.get(contact.id)?.isPriority ?? false);

      const lastInter = contactSignals.get(contact.id)?.lastInteraction || null;
      const refDate = lastInter ?? (contact.created_at ? new Date(contact.created_at) : null);
      const matchesDateFrom = !dateFrom || (refDate != null && refDate >= dateFrom);
      const matchesDateTo = !dateTo || (refDate != null && refDate <= new Date(dateTo.getTime() + 24 * 60 * 60 * 1000 - 1));

      return matchesSearch && matchesStatus && matchesUniverse && matchesPriority && matchesDateFrom && matchesDateTo;
    });
  }, [previousYearContacts, searchTerm, filterStatus, filterUniverse, priorityOnly, dateFrom, dateTo, derivedSignalsMap, contactSignals, priorityMap]);



  // Priority toggle mutation
  const togglePriorityMutation = useMutation({
    mutationFn: async ({ contactId, isPriority }: { contactId: string; isPriority: boolean }) => {
      // Quand on ajoute manuellement à la priorité, on efface l'éventuel
      // dismiss antérieur pour que le contact reparaisse dans la liste.
      const patch: any = { is_priority: isPriority };
      if (isPriority) patch.priority_dismissed_at = null;
      const { error } = await supabase
        .from('contacts')
        .update(patch)
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success(vars.isPriority ? 'Ajouté à Priorité Parcoursup' : 'Retiré de Priorité Parcoursup');
    },
    onError: (e: any) => toast.error(`Erreur : ${e?.message || 'inconnue'}`),
  });

  // Liste des contacts pour l'onglet « Priorité Parcoursup » (toutes années),
  // triée du plus CHAUD au plus froid (score de chaleur = récence × intensité).
  const priorityContacts = useMemo(() => {
    const ascSet = ascensionContactIdSet ?? new Set<string>();
    const filtered = (contacts || []).filter((c: any) => {
      if (ascSet.has(c.id)) return false;
      const p = priorityMap.get(c.id);
      if (!p?.isPriority) return false;
      if (priorityReasonFilter !== 'all' && !p.reasonCodes.includes(priorityReasonFilter)) return false;
      if (searchTerm && !matchesContactSearch(c, searchTerm)) return false;
      return true;
    });
    return filtered.sort((a: any, b: any) => {
      const sa = heatScoreByContact.get(a.id)?.score ?? 0;
      const sb = heatScoreByContact.get(b.id)?.score ?? 0;
      return sb - sa;
    });
  }, [contacts, priorityMap, priorityReasonFilter, searchTerm, heatScoreByContact, ascensionContactIdSet]);

  // Statut d'appel « effectif » d'un contact dans la liste Priorité — MÊME logique
  // que le résumé de PriorityLeadsTable (Perdu prime, puis Gagné, puis statut d'appel)
  // pour que le filtre corresponde exactement aux compteurs affichés.
  const priorityCallBucket = useCallback((contactId: string): string => {
    const cs = followUpsByContact.get(contactId)?.call_status || 'pending';
    if (cs === 'lost') return 'lost';
    if (completeCandidatureContactIds.has(contactId) || householdWinsByContact.has(contactId)) return 'won';
    return cs; // pending | no_answer | follow_up | qualified | called
  }, [followUpsByContact, completeCandidatureContactIds, householdWinsByContact]);

  // Rang de tri par statut d'appel : le travail ACTIF remonte en haut
  // (à appeler / sans réponse / à relancer / qualifié), puis Gagné, puis Perdu
  // tout en bas. À l'intérieur d'un même rang, on trie par chaleur décroissante.
  const priorityStatusRank = useCallback((contactId: string): number => {
    const b = priorityCallBucket(contactId);
    if (b === 'lost') return 3; // Perdu — tout en bas
    if (b === 'won') return 2;  // Gagné — juste au-dessus
    return 0;                   // pending / no_answer / follow_up / qualified / called
  }, [priorityCallBucket]);

  // Liste effectivement AFFICHÉE : on applique en plus le filtre statut d'appel et
  // le filtre filière, puis on TRIE par statut (actif en haut, perdu/gagné en bas)
  // et par chaleur au sein de chaque groupe. Les compteurs du résumé restent
  // calculés sur `priorityContacts` (liste complète) pour garder la vue d'ensemble.
  const priorityContactsFiltered = useMemo(() => {
    return priorityContacts
      .filter((c: any) => {
        if (priorityCallFilter !== 'all' && priorityCallBucket(c.id) !== priorityCallFilter) return false;
        if (priorityTrackFilter !== 'all') {
          const track = contactSignals.get(c.id)?.prepaTrack ?? null;
          if (track !== priorityTrackFilter) return false;
        }
        if (priorityYearFilter !== 'all') {
          const year = contactSignals.get(c.id)?.candidatureYear ?? null;
          if (year !== priorityYearFilter) return false;
        }
        return true;
      })
      .sort((a: any, b: any) => {
        const ra = priorityStatusRank(a.id);
        const rb = priorityStatusRank(b.id);
        if (ra !== rb) return ra - rb;
        const ha = heatScoreByContact.get(a.id)?.score ?? 0;
        const hb = heatScoreByContact.get(b.id)?.score ?? 0;
        return hb - ha;
      });
  }, [priorityContacts, priorityCallFilter, priorityTrackFilter, priorityYearFilter, priorityCallBucket, priorityStatusRank, contactSignals, heatScoreByContact]);


  // Update contact status mutation with activity logging
  const updateStatusMutation = useMutation({
    mutationFn: async ({ contactId, newStatus, oldStatus }: { contactId: string; newStatus: ContactStatus; oldStatus?: string }) => {
      // Validate status before sending to DB
      if (!isValidStatus(newStatus)) {
        throw new Error(`Statut invalide: ${newStatus}`);
      }
      
      const { data, error } = await supabase
        .from('contacts')
        .update({ status: newStatus })
        .eq('id', contactId)
        .select('id')
        .limit(1);

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Mise à jour refusée (droits) ou contact introuvable");
      }
      
      // Log the status change in activity log
      const { error: logError } = await supabase
        .from('contact_activity_logs')
        .insert({
          contact_id: contactId,
          action_type: 'status_change',
          old_value: oldStatus || null,
          new_value: newStatus,
        });
      
      if (logError) {
        console.error('[CRM] Failed to log activity:', logError);
        // Don't throw - the main update succeeded
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['contact-activity-logs'] });
      toast.success('Statut mis à jour');
    },
    onError: (error) => {
      // Affiche la vraie cause (RLS / auth / etc.)
      console.error('[CRM] update contact status failed', error);
      const message =
        typeof error === 'object' && error && 'message' in error
          ? String((error as any).message)
          : 'Erreur inconnue';
      toast.error(`Erreur lors de la mise à jour : ${message}`);
    },
  });

  const handleStatusChange = (contactId: string, newStatus: ContactStatus, oldStatus?: string) => {
    updateStatusMutation.mutate({ contactId, newStatus, oldStatus });
  };

  const getStatusColor = (status: string) => getStatusConfig(status).badgeClass;

  const getStatusLabel = (status: string) => getStatusConfig(status).label;

  const handleOpenProfile = (contact: any) => {
    openContactProfile(contact);
  };

  // Stats (current year only)
  const stats = {
    total: currentYearContacts?.length || 0,
    previousYear: previousYearContacts?.length || 0,
    candidatures: candidatures?.length || 0,
    stageEnrollments: stageEnrollments?.length || 0,
    jpo: jpoByDate.all?.length || 0,
    jpoByDate: upcomingJPODates.reduce((acc, d) => {
      acc[d.value] = jpoByDate.byDate[d.value]?.length || 0;
      return acc;
    }, {} as Record<string, number>),
  };

  const ContactRow = ({ contact }: { contact: any }) => {
    const signals = contactSignals.get(contact.id);
    return (
    <div 
      className="p-4 flex items-start justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
      onClick={() => handleOpenProfile(contact)}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="font-medium text-foreground">{contact.first_name} {contact.last_name}</h3>
          {contact.profil && (
            <Badge variant="outline" className={
              contact.profil === 'parent' 
                ? 'text-[10px] bg-pink-500/10 text-pink-400 border-pink-500/30' 
                : 'text-[10px] bg-blue-500/10 text-blue-400 border-blue-500/30'
            }>
              {contact.profil === 'parent' ? 'Parent' : 'Étudiant'}
            </Badge>
          )}
          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(contact.status)}`}>
            {getStatusLabel(contact.status)}
          </span>
        </div>

        {/* Origin badges */}
        {signals && signals.badges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            {signals.badges.map(b => (
              <Badge key={b.key} variant="outline" className={`text-[10px] px-1.5 py-0 ${b.cls}`}>
                {b.label}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 mt-1.5 flex-wrap">
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Mail className="h-3 w-3" /> {contact.email}
          </span>
          {contact.phone && (
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Phone className="h-3 w-3" /> {contact.phone}
            </span>
          )}
        </div>
        
        {/* Programs interested */}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          {contact.programs_interested && contact.programs_interested.length > 0 && (
            <div className="flex items-center gap-1">
              <GraduationCap className="h-3 w-3 text-purple-400" />
              {contact.programs_interested.map((program: string, idx: number) => (
                <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0 border-purple-500/30 text-purple-400">
                  {program}
                </Badge>
              ))}
            </div>
          )}
          
          <NiveauBadge
            contactId={contact.id}
            classe={contact.classe}
            classeAnnee={contact.classe_annee}
            inferenceTexts={[contact.notes]}
          />
        </div>

        {/* Notes preview */}
        {contact.notes && (
          <p className="mt-1.5 text-xs text-muted-foreground/70 italic line-clamp-1 max-w-xl">
            📝 {contact.notes}
          </p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 ml-2 shrink-0">
        {signals?.lastInteraction && (
          <>
            <span className="text-[11px] text-muted-foreground/80 whitespace-nowrap">
              il y a {formatDistanceToNowStrict(signals.lastInteraction, { locale: fr })}
            </span>
            <span className="text-[10px] text-muted-foreground/60 whitespace-nowrap">
              {format(signals.lastInteraction, 'd MMM yyyy', { locale: fr })}
            </span>
          </>
        )}
        <div className="flex items-center gap-1 mt-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            title={contact.is_priority ? 'Retirer de Priorité Parcoursup' : 'Ajouter à Priorité Parcoursup'}
            onClick={(e) => {
              e.stopPropagation();
              togglePriorityMutation.mutate({ contactId: contact.id, isPriority: !contact.is_priority });
            }}
          >
            <Star
              className={cn(
                'h-4 w-4',
                contact.is_priority ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'
              )}
            />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7">
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
    );
  };


  return (
    <>
      {/* Error Banner */}
      {contactsError && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <p className="text-sm text-red-400">
              Erreur de chargement des données. Vérifiez votre connexion et réessayez.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="border-red-500/30 text-red-400 hover:bg-red-500/20"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
              queryClient.invalidateQueries({ queryKey: ['crm-candidatures'] });
              queryClient.invalidateQueries({ queryKey: ['crm-stage-enrollments'] });
              queryClient.invalidateQueries({ queryKey: ['crm-jpo-registrations'] });
            }}
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Réessayer
          </Button>
        </div>
      )}

      {/* KPI Dashboard */}
      <CRMDashboard onContactClick={handleOpenProfile} />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <TabsList className="bg-[hsl(220,20%,14%)] p-1 flex-wrap">
            <TabsTrigger value="tous" className="data-[state=active]:bg-primary">
              <Users className="h-4 w-4 mr-2" />
              Tous ({stats.total})
            </TabsTrigger>
            <TabsTrigger value="priorite" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white">
              <Star className="h-4 w-4 mr-2" />
              Priorité Parcoursup ({priorityContacts.length})
            </TabsTrigger>
            <TabsTrigger value="ascension" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <GraduationCap className="h-4 w-4 mr-2" />
              Ascension
            </TabsTrigger>
            <TabsTrigger value="brochures" className="data-[state=active]:bg-primary">
              <BookOpen className="h-4 w-4 mr-2" />
              Brochures
            </TabsTrigger>
            <TabsTrigger value="publicite" className="data-[state=active]:bg-primary">
              <GraduationCap className="h-4 w-4 mr-2" />
              Publicité
            </TabsTrigger>
            <TabsTrigger value="jpo" className="data-[state=active]:bg-primary">
              <CalendarDays className="h-4 w-4 mr-2" />
              Événements
            </TabsTrigger>
            <TabsTrigger value="candidatures" className="data-[state=active]:bg-primary">
              <GraduationCap className="h-4 w-4 mr-2" />
              Candidatures
            </TabsTrigger>
            <TabsTrigger value="inscriptions" className="data-[state=active]:bg-primary">
              <CalendarCheck className="h-4 w-4 mr-2" />
              Stages ({stats.stageEnrollments})
            </TabsTrigger>
            <TabsTrigger value="recrutement" className="data-[state=active]:bg-primary">
              <Briefcase className="h-4 w-4 mr-2" />
              Recrutement RH
            </TabsTrigger>
            <TabsTrigger value="annee_precedente" className="data-[state=active]:bg-gray-600">
              <History className="h-4 w-4 mr-2" />
              Année préc. ({stats.previousYear})
            </TabsTrigger>
            <TabsTrigger value="doublons" className="data-[state=active]:bg-amber-600">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Doublons
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => setAddContactOpen(true)} className="h-9">
              <UserPlus className="h-4 w-4 mr-2" />
              Ajouter un lead
            </Button>

            {/* View mode toggle */}
          <div className="flex items-center gap-1 bg-[hsl(220,20%,14%)] p-1 rounded-lg">
            <Button
              size="sm"
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              onClick={() => setViewMode('list')}
              className="h-8 px-3"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'kanban' ? 'default' : 'ghost'}
              onClick={() => setViewMode('kanban')}
              className="h-8 px-3"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          </div>
        </div>

        {/* Pipe Ascension */}
        <TabsContent value="ascension">
          <AscensionPipe />
        </TabsContent>

        {/* Priorité Parcoursup */}
        <TabsContent value="priorite">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4 flex-wrap">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            <Select value={priorityReasonFilter} onValueChange={setPriorityReasonFilter}>
              <SelectTrigger className="w-full sm:w-56 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Source de priorité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les sources</SelectItem>
                <SelectItem value="manual">⭐ Marqué manuellement</SelectItem>
                <SelectItem value="past_jpo">JPO passée sans suite</SelectItem>
                <SelectItem value="partial_candidature">Candidature non terminée</SelectItem>
                <SelectItem value="won_candidature">Candidature gagnée</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityCallFilter} onValueChange={setPriorityCallFilter}>
              <SelectTrigger className="w-full sm:w-52 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Statut d'appel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts d'appel</SelectItem>
                <SelectItem value="pending">📞 À appeler</SelectItem>
                <SelectItem value="no_answer">📵 Sans réponse</SelectItem>
                <SelectItem value="follow_up">🔁 Relancés · à rappeler</SelectItem>
                <SelectItem value="qualified">✅ Qualifiés</SelectItem>
                <SelectItem value="won">🏆 Gagné</SelectItem>
                <SelectItem value="lost">❌ Parti ailleurs</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityTrackFilter} onValueChange={setPriorityTrackFilter}>
              <SelectTrigger className="w-full sm:w-44 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Filière" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes filières</SelectItem>
                {(Object.entries(PREPA_TRACK_LABELS) as [PrepaTrack, string][]).map(([k, label]) => (
                  <SelectItem key={k} value={k}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={priorityYearFilter} onValueChange={setPriorityYearFilter}>
              <SelectTrigger className="w-full sm:w-44 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Année visée" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes années</SelectItem>
                {(Object.entries(CANDIDATURE_YEAR_LABELS) as [CandidatureYear, string][]).map(([k, label]) => (
                  <SelectItem key={k} value={k}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <CopyEmailsButton emails={priorityContactsFiltered.map((c: any) => c.email)} />
          </div>
          <PriorityLeadsTable
            contacts={priorityContactsFiltered}
            summaryContacts={priorityContacts}
            signalsMap={contactSignals as any}
            followUpsByContact={followUpsByContact}
            brochureInteractionByContact={brochureInteractionByContact}
            emailOpenedContactIds={emailOpenedContactIds}
            heatScoreMap={heatScoreByContact}
            priorityMap={priorityMap}
            upcomingEventContactIds={upcomingEventContactIds}
            pastEventContactIds={pastEventContactIds}
            partialCandidatureContactIds={partialCandidatureContactIds}
            candidateContactIds={
              new Set((candidatures || []).map((c: any) => c.contact_id).filter(Boolean) as string[])
            }
            completeCandidatureContactIds={completeCandidatureContactIds}
            householdWinsByContact={householdWinsByContact}
            showSummary
            variant="parcoursup"
            onContactClick={handleOpenProfile}
            onTogglePriority={(contactId, isPriority) =>
              togglePriorityMutation.mutate({ contactId, isPriority })
            }
          />
        </TabsContent>

        {/* Brochures - Priority Sales Tab */}
        <TabsContent value="brochures">
          <BrochureLeadsTable
            onContactClick={handleOpenProfile}
            heatScoreMap={heatScoreByContact}
            upcomingEventContactIds={upcomingEventContactIds}
          />

        </TabsContent>

        {/* Publicité - Leads from landing pages */}
        <TabsContent value="publicite">
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground mb-4">
                Consultez les leads publicitaires et statistiques détaillées dans la section dédiée.
              </p>
              <Button onClick={() => window.location.href = '/admin/publicite'}>
                Voir la page Publicité →
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* JPO with Call Confirmation */}
        <TabsContent value="jpo">
          <JPOConfirmationTable onContactClick={handleOpenProfile} />
        </TabsContent>

        {/* Candidatures with Source Attribution */}
        <TabsContent value="candidatures">
          <CandidatureSourceView onContactClick={handleOpenProfile} />
        </TabsContent>

        {/* Tous les contacts */}
        <TabsContent value="tous">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4 flex-wrap">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-44 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {DERIVED_STATUS_CONFIG.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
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
            <CopyEmailsButton emails={filteredContacts.map((c: any) => c.email)} />


            {viewMode === 'kanban' && (
              <div className="ml-auto inline-flex rounded-md border border-[hsl(220,20%,20%)] bg-[hsl(220,20%,14%)] p-0.5">
                {(['status','source','niveau','action'] as const).map(g => (
                  <Button
                    key={g}
                    variant={kanbanGroupBy === g ? 'secondary' : 'ghost'}
                    size="sm"
                    className="h-7 px-3 text-xs capitalize"
                    onClick={() => setKanbanGroupBy(g)}
                  >
                    {g === 'status' ? 'Statut' : g === 'source' ? 'Source' : g === 'niveau' ? 'Niveau' : 'Action'}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {viewMode === 'kanban' ? (
            kanbanGroupBy === 'status' ? (
              <CRMKanbanView 
                contacts={filteredContacts}
                derivedSignals={derivedSignalsMap as any}
                onContactClick={handleOpenProfile}
                onStatusChange={handleStatusChange}
              />
            ) : (
              <PriorityKanbanView
                contacts={filteredContacts as any}
                signalsMap={contactSignals as any}
                callNotesMap={
                  new Map(
                    (brochureFollowUps || [])
                      .filter((f: any) => f.contact_id && f.call_notes)
                      .map((f: any) => [f.contact_id, f.call_notes as string])
                  )
                }
                followUpsMap={followUpsByContact as any}
                upcomingEventContactIds={upcomingEventContactIds}
                hotWarmContactIds={
                  new Set(
                    (brochureFollowUps || [])
                      .filter((f: any) => f.qualification === 'hot' || f.qualification === 'warm')
                      .map((f: any) => f.contact_id)
                      .filter(Boolean) as string[]
                  )
                }
                candidateContactIds={
                  new Set((candidatures || []).map((c: any) => c.contact_id).filter(Boolean) as string[])
                }
                onContactClick={handleOpenProfile}
                initialGroupBy={kanbanGroupBy as any}
              />
            )
          ) : (
            <PriorityLeadsTable
              contacts={filteredContacts}
              signalsMap={contactSignals as any}
              followUpsByContact={followUpsByContact}
              brochureInteractionByContact={brochureInteractionByContact}
              emailOpenedContactIds={emailOpenedContactIds}
              priorityMap={priorityMap}
              upcomingEventContactIds={upcomingEventContactIds}
              pastEventContactIds={pastEventContactIds}
              partialCandidatureContactIds={partialCandidatureContactIds}
              candidateContactIds={
                new Set((candidatures || []).map((c: any) => c.contact_id).filter(Boolean) as string[])
              }
              onContactClick={handleOpenProfile}
              onTogglePriority={(contactId, isPriority) =>
                togglePriorityMutation.mutate({ contactId, isPriority })
              }
            />
          )}

        </TabsContent>


        {/* Inscriptions stages */}
        <TabsContent value="inscriptions">
          <div className="flex justify-end mb-4">
            <CopyEmailsButton emails={(stageEnrollments || []).map((e: any) => e.contact?.email)} />
          </div>
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {stageEnrollments && stageEnrollments.length > 0 ? (
                <div className="divide-y divide-[hsl(220,20%,20%)]">
                  {stageEnrollments.map((enrollment: any) => (
                    <div 
                      key={enrollment.id} 
                      className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                      onClick={() => enrollment.contact && handleOpenProfile(enrollment.contact)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-foreground">
                            {enrollment.contact?.first_name} {enrollment.contact?.last_name}
                          </h3>
                          {enrollment.contact?.status && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(enrollment.contact.status)}`}>
                              {getStatusLabel(enrollment.contact.status)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-muted-foreground">
                            {enrollment.stage?.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(enrollment.created_at), "d MMM yyyy", { locale: fr })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge 
                            variant="outline" 
                            className={enrollment.payment_status === 'paid' 
                              ? 'bg-green-500/10 text-green-400 border-green-500/30' 
                              : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                            }
                          >
                            {enrollment.payment_status === 'paid' ? 'Payé' : 'En attente'}
                          </Badge>
                          {enrollment.amount_paid_cents && (
                            <span className="text-sm text-foreground">
                              {(enrollment.amount_paid_cents / 100).toFixed(0)}€
                            </span>
                          )}
                        </div>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">Aucune inscription</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recrutement / Candidatures RH */}
        <TabsContent value="recrutement">
          <HRApplicationsTable onContactClick={handleOpenProfile} />
        </TabsContent>

        {/* Année Précédente */}
        <TabsContent value="annee_precedente">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-4">
            <p className="text-sm text-amber-400">
              Ces contacts n'ont eu aucune interaction depuis le 1er septembre {schoolYearStart.getFullYear()} et ne sont pas comptabilisés dans les statistiques principales.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4 flex-wrap">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-44 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {DERIVED_STATUS_CONFIG.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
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
            <Button
              variant={priorityOnly ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPriorityOnly(v => !v)}
              className={cn('h-9', priorityOnly && 'bg-amber-500 hover:bg-amber-600 text-white')}
              title="Afficher uniquement les leads prioritaires (étoile)"
            >
              <Star className={cn('h-4 w-4 mr-2', priorityOnly && 'fill-current')} />
              Prioritaires
            </Button>
            <CopyEmailsButton emails={filteredPreviousYearContacts.map((c: any) => c.email)} />

            {/* Date range filter (spécifique à l'année précédente) */}
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-[140px] justify-start text-left font-normal bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]",
                      !dateFrom && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "dd/MM/yyyy") : "Du"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus locale={fr} className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-[140px] justify-start text-left font-normal bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]",
                      !dateTo && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "dd/MM/yyyy") : "Au"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus locale={fr} className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>
              {(dateFrom || dateTo) && (
                <Button variant="ghost" size="icon" onClick={() => { setDateFrom(undefined); setDateTo(undefined); }} className="h-8 w-8">
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {viewMode === 'kanban' && (
              <div className="ml-auto inline-flex rounded-md border border-[hsl(220,20%,20%)] bg-[hsl(220,20%,14%)] p-0.5">
                {(['status','source','niveau','action'] as const).map(g => (
                  <Button
                    key={g}
                    variant={kanbanGroupBy === g ? 'secondary' : 'ghost'}
                    size="sm"
                    className="h-7 px-3 text-xs capitalize"
                    onClick={() => setKanbanGroupBy(g)}
                  >
                    {g === 'status' ? 'Statut' : g === 'source' ? 'Source' : g === 'niveau' ? 'Niveau' : 'Action'}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {viewMode === 'kanban' ? (
            kanbanGroupBy === 'status' ? (
              <CRMKanbanView
                contacts={filteredPreviousYearContacts}
                derivedSignals={derivedSignalsMap as any}
                onContactClick={handleOpenProfile}
                onStatusChange={handleStatusChange}
              />
            ) : (
              <PriorityKanbanView
                contacts={filteredPreviousYearContacts as any}
                signalsMap={contactSignals as any}
                callNotesMap={
                  new Map(
                    (brochureFollowUps || [])
                      .filter((f: any) => f.contact_id && f.call_notes)
                      .map((f: any) => [f.contact_id, f.call_notes as string])
                  )
                }
                followUpsMap={followUpsByContact as any}
                upcomingEventContactIds={upcomingEventContactIds}
                hotWarmContactIds={
                  new Set(
                    (brochureFollowUps || [])
                      .filter((f: any) => f.qualification === 'hot' || f.qualification === 'warm')
                      .map((f: any) => f.contact_id)
                      .filter(Boolean) as string[]
                  )
                }
                candidateContactIds={
                  new Set((candidatures || []).map((c: any) => c.contact_id).filter(Boolean) as string[])
                }
                onContactClick={handleOpenProfile}
                initialGroupBy={kanbanGroupBy as any}
              />
            )
          ) : (
            <PriorityLeadsTable
              contacts={filteredPreviousYearContacts}
              signalsMap={contactSignals as any}
              followUpsByContact={followUpsByContact}
              brochureInteractionByContact={brochureInteractionByContact}
              emailOpenedContactIds={emailOpenedContactIds}
              priorityMap={priorityMap}
              upcomingEventContactIds={upcomingEventContactIds}
              pastEventContactIds={pastEventContactIds}
              partialCandidatureContactIds={partialCandidatureContactIds}
              candidateContactIds={
                new Set((candidatures || []).map((c: any) => c.contact_id).filter(Boolean) as string[])
              }
              onContactClick={handleOpenProfile}
              onTogglePriority={(contactId, isPriority) =>
                togglePriorityMutation.mutate({ contactId, isPriority })
              }
            />
          )}

        </TabsContent>


        {/* Duplicate Detection */}
        <TabsContent value="doublons">
          <DuplicateContactsSection onContactClick={handleOpenProfile} />
        </TabsContent>
      </Tabs>

      <AddContactDialog
        open={addContactOpen}
        onOpenChange={setAddContactOpen}
        onCreated={(c) => handleOpenProfile(c)}
      />
    </>
  );
};

// Outer component: wraps in AdminLayout so ContactProfileProvider is available
const AdminCRM = () => {
  return (
    <AdminLayout title="CRM" description="Gestion centralisée des contacts">
      <AdminCRMInner />
    </AdminLayout>
  );
};

export default AdminCRM;
