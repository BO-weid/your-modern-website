import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Phone, CalendarCheck, TrendingUp, Flame, 
  Users, ArrowRight, Clock, CalendarDays, Info
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { isToday, isTomorrow, differenceInDays, subDays, startOfDay, startOfWeek } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useContactProfile } from '@/hooks/useContactProfile';
import { useEventDates } from '@/hooks/useEventDates';
import { getDerivedBrochureStatus, computeLastCallDate } from '@/lib/brochureLeadStatus';
import { classifyProgram } from '@/lib/contactUniverse';
import { indexHouseholdMatches, type HouseholdMatch } from '@/lib/householdMatch';
import { normalizeNiveau } from '@/lib/niveau';
import { promoteNiveauBucket } from '@/lib/niveauActuel';
import { normalizeStatus } from '@/lib/contactStatus';
import { computeContactPriority } from '@/lib/contactPriority';

interface CRMDashboardProps {
  onContactClick?: (contact: any) => void;
}

const getAcademicYearStart = () => {
  const now = new Date();
  const year = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return new Date(year, 8, 1).toISOString();
};

const CRMDashboard = ({ onContactClick }: CRMDashboardProps) => {
  const { openContactProfile } = useContactProfile();
  const { data: eventDates } = useEventDates();
  const navigate = useNavigate();

  // Panneau « voir qui a converti »
  const [convOpen, setConvOpen] = useState(false);
  const [convScope, setConvScope] = useState<'rolling' | 'since'>('rolling');

  const handleContactClick = (contact: any) => {
    openContactProfile(contact);
    onContactClick?.(contact);
  };
  // Fetch brochure follow-ups
  const { data: followUps } = useQuery({
    queryKey: ['crm-dashboard-followups'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('brochure_follow_ups')
        .select(`
          *,
          contact:contacts(*)
        `)
        .in('call_status', ['pending', 'follow_up', 'no_answer'])
        .order('next_follow_up_date', { ascending: true });
      if (error) throw error;
      return data;
    },
    retry: 2,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });


  // Fetch ALL event registrations (JPO + Réunions d'information)
  const { data: allEventRegistrations } = useQuery({
    queryKey: ['crm-dashboard-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*, contact:contacts(*)')
        .or('interaction_type.eq.jpo,interaction_type.eq.reunion_info,event_type.ilike.%journée portes ouvertes%,event_type.ilike.%jpo%,event_type.ilike.%réunion%')
        .gte('created_at', getAcademicYearStart());
      if (error) throw error;
      return data;
    },
    retry: 2,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  // Fetch brochure leads (mêmes règles de scope que BrochureLeadsTable :
  // toutes les demandes de brochure SAUF school-talents, sans filtre date)
  const { data: brochureLeads } = useQuery({
    queryKey: ['crm-dashboard-brochure-leads'],
    queryFn: async () => {
      // 1) Toutes les interactions brochure (paginé pour dépasser 1000)
      const interactions: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('interactions')
          .select('id, contact_id, created_at, program')
          .eq('interaction_type', 'brochure')
          .neq('program', 'school-talents')
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        interactions.push(...data);
        if (data.length < pageSize) break;
        from += pageSize;
      }

      const interactionIds = interactions.map(i => i.id);
      const contactIds = Array.from(
        new Set(interactions.map(i => i.contact_id).filter(Boolean) as string[])
      );

      if (interactionIds.length === 0) return [];

      // Helper : découpe les .in(...) par chunks pour éviter de dépasser la
      // limite d'URL PostgREST (~8 KB) qui faisait échouer silencieusement les
      // requêtes quand on dépasse ~250 UUID (bug qui gonflait "à recontacter"
      // et remettait à 0 le compteur d'appels).
      const CHUNK = 200;
      const chunkedIn = async <T,>(
        table: 'brochure_follow_ups' | 'candidatures' | 'contact_tasks' | 'contact_reminders' | 'contact_scheduled_activities',
        column: string,
        ids: string[],
        select: string,
        extra?: (q: any) => any,
      ): Promise<T[]> => {
        const out: T[] = [];
        for (let i = 0; i < ids.length; i += CHUNK) {
          const slice = ids.slice(i, i + CHUNK);
          let q: any = (supabase.from(table as any) as any).select(select).in(column, slice);
          if (extra) q = extra(q);
          const { data, error } = await q;
          if (error) throw error;
          if (data) out.push(...(data as T[]));
        }
        return out;
      };

      const [followUps, candidaturesRows, tasksRows, remindersRows, scheduledRows] = await Promise.all([
        chunkedIn<any>(
          'brochure_follow_ups',
          'interaction_id',
          interactionIds,
          'interaction_id, contact_id, call_status, qualification, first_call_status, second_call_status, call_notes, manual_to_follow, call_date, next_follow_up_date, updated_at, created_at',
        ),
        chunkedIn<any>('candidatures', 'contact_id', contactIds, 'contact_id, created_at, submitted_at, status'),
        chunkedIn<any>('contact_tasks', 'contact_id', contactIds, 'contact_id', q => q.eq('status', 'pending')),
        chunkedIn<any>('contact_reminders', 'contact_id', contactIds, 'contact_id', q => q.eq('status', 'pending')),
        chunkedIn<any>('contact_scheduled_activities', 'contact_id', contactIds, 'contact_id', q => q.eq('status', 'scheduled')),
      ]);


      const candidateSet = new Set((candidaturesRows || []).map(r => r.contact_id));
      // Candidature « partielle » = au moins une candidature non soumise
      // OU explicitement `status = 'en_cours'`. Sert à ne déclencher la
      // priorité `partial_candidature` que pour ces contacts, pas pour ceux
      // qui ont finalisé (cf. computeContactPriority).
      const partialCandidateSet = new Set<string>();
      (candidaturesRows || []).forEach(r => {
        if (!r.contact_id) return;
        // 'abandonne' = plus une candidature « non terminée » (cf. espace Candidatures).
        if ((r.submitted_at == null || r.status === 'en_cours') && r.status !== 'abandonne') {
          partialCandidateSet.add(r.contact_id);
        }
      });
      const candidatureDateByContact = new Map<string, Date>();
      (candidaturesRows || []).forEach(r => {
        if (!r.contact_id || !r.created_at) return;
        const d = new Date(r.created_at);
        const existing = candidatureDateByContact.get(r.contact_id);
        if (!existing || d < existing) candidatureDateByContact.set(r.contact_id, d);
      });
      const plannedSet = new Set<string>([
        ...(tasksRows || []).map(r => r.contact_id),
        ...(remindersRows || []).map(r => r.contact_id),
        ...(scheduledRows || []).map(r => r.contact_id),
      ]);

      return interactions.map(interaction => {
        const followUp = (followUps || []).find(f => f.interaction_id === interaction.id);
        const cid = interaction.contact_id as string | null;
        const isCandidate = !!cid && candidateSet.has(cid);
        const isPartialCandidate = !!cid && partialCandidateSet.has(cid);
        const hasPlanned = !!cid && plannedSet.has(cid);
        const isManualToFollow = !!(followUp as any)?.manual_to_follow;
        const rawStatus = followUp?.call_status || 'pending';
        const isExcludedFromToFollow =
          isCandidate ||
          rawStatus === 'qualified' ||
          rawStatus === 'lost' ||
          !!followUp?.qualification;
        const isToFollow = !isExcludedFromToFollow && (hasPlanned || isManualToFollow);
        const candidatureDate = cid ? candidatureDateByContact.get(cid) || null : null;

        return {
          ...interaction,
          followUp,
          lastCallDate: computeLastCallDate(followUp),
          isCandidate,
          isPartialCandidate,
          isToFollow,
          candidatureDate,
        };
      });
    },
    retry: 2,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  // Fetch contacts with recent email engagement
  const { data: emailEvents } = useQuery({
    queryKey: ['crm-dashboard-emails'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select('contact_id, opened_at, clicked_at, open_count, click_count')
        .gte('created_at', subDays(new Date(), 7).toISOString())
        .or('open_count.gt.0,click_count.gt.0');
      if (error) throw error;
      return data;
    },
    retry: 2,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  // Toutes les candidatures (ids + date la plus ancienne par contact).
  //   - `ids`      : exclusion stricte des leads chauds ;
  //   - `dateById` : date de candidature par contact, y compris pour des contacts
  //                  sans lead brochure — indispensable pour créditer un appel
  //                  quand c'est un AUTRE membre du foyer qui candidate.
  const { data: allCandidatureContacts } = useQuery({
    queryKey: ['crm-dashboard-candidatures-contact-ids'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select('contact_id, created_at, submitted_at, status');
      if (error) throw error;

      // Mêmes règles que l'onglet Priorité Parcoursup (AdminCRM) :
      // — COMPLÈTE (à soi) : soumise et pas 'en_cours'.
      // — GAGNÉE (crédite aussi le foyer) : statut WON + soumise après le 2 juin.
      // — PARTIELLE : non soumise OU 'en_cours' — mais une complète PRIME.
      const WON_STATUSES = new Set([
        'complete', 'accepte', 'liste_attente', 'acompte_verse',
        'proposition_acceptee', 'proposition_acceptation', 'entretien_fixe',
        'a_ete_recontacte', 'delai_depasse', 'refuse',
      ]);
      const WON_AFTER = new Date('2026-06-02T00:00:00Z');

      const ids = new Set<string>();
      const dateById = new Map<string, Date>();
      const partialRawIds = new Set<string>();
      const completeIds = new Set<string>();
      const wonHouseholdBaseIds = new Set<string>();
      (data || []).forEach(r => {
        if (!r.contact_id) return;
        ids.add(r.contact_id);
        if ((r.submitted_at == null || r.status === 'en_cours') && r.status !== 'abandonne') {
          partialRawIds.add(r.contact_id);
        }
        if (r.submitted_at !== null && r.status !== 'en_cours') {
          completeIds.add(r.contact_id);
        }
        if (r.status && WON_STATUSES.has(r.status) && r.submitted_at) {
          const d = new Date(r.submitted_at);
          if (!Number.isNaN(d.getTime()) && d >= WON_AFTER) {
            wonHouseholdBaseIds.add(r.contact_id);
          }
        }
        if (!r.created_at) return;
        const d = new Date(r.created_at);
        const ex = dateById.get(r.contact_id);
        if (!ex || d < ex) dateById.set(r.contact_id, d);
      });
      // Une candidature complète prime : le contact n'est plus « partiel ».
      const partialIds = new Set<string>(
        [...partialRawIds].filter(id => !completeIds.has(id)),
      );
      return { ids, dateById, partialIds, completeIds, wonHouseholdBaseIds };
    },
    retry: 2,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  // Fetch TOUS les brochure_follow_ups (payload contact-level, paginé .range
  // sans .in — même pattern éprouvé que 'crm-brochure-followups-full' côté
  // AdminCRM). C'est la source de vérité des statuts d'appel de l'onglet
  // Priorité, Y COMPRIS pour les contacts sans lead brochure (JPO, candidature
  // partielle) dont le follow-up n'est lié à aucune interaction.
  const { data: allFollowUpsRows } = useQuery({
    queryKey: ['crm-dashboard-followups-all'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('brochure_follow_ups')
          .select('interaction_id, contact_id, qualification, call_status, call_date, first_call_status, second_call_status, manual_to_follow, updated_at')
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
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  // Fetch contacts for hot leads — paginated to bypass the 1000-row Supabase cap
  const { data: contacts } = useQuery({
    queryKey: ['crm-dashboard-contacts'],
    queryFn: async () => {
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      const yearStart = getAcademicYearStart();
      while (true) {
        const { data, error } = await supabase
          .from('contacts_prepa' as any)
          .select('*')
          .gte('created_at', yearStart)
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
    refetchOnMount: 'always',
  });

  // Calculate KPIs
  const kpis = useMemo(() => {
    // Index contacts par id (pour retrouver nom/prénom des convertis)
    const contactById = new Map<string, any>();
    (contacts || []).forEach((c: any) => {
      if (c?.id) contactById.set(c.id, c);
    });
    const buildConverted = (
      cid: string,
      calledAt: Date | null,
      candidatureDate: Date,
      via: HouseholdMatch | null = null,
    ) => {
      const c = contactById.get(cid);
      const name = c
        ? `${c.first_name ?? ''} ${c.last_name ?? ''}`.trim() || 'Contact sans nom'
        : 'Contact';
      return { contact: c || { id: cid }, name, calledAt, candidatureDate, via };
    };

    // Rapprochement « foyer » (lecture seule) : on crédite un appel passé à un
    // contact quand LUI ou un membre de son foyer a candidaté. Cible = tous les
    // contacts ayant une candidature ; pour chaque contact on retrouve ses
    // membres de foyer candidats (même tél, même nom + code postal, ou — choix
    // explicite de l'utilisatrice « plutôt trop large » — même nom de famille
    // seul). includeLastNameOnly N'EST activé QUE pour ce compteur, pas pour la
    // liste Priorité (l'élargir là-bas masquerait des leads à rappeler).
    const candDateById = allCandidatureContacts?.dateById ?? new Map<string, Date>();
    const candidatedIds = allCandidatureContacts?.ids ?? new Set<string>();
    const householdMatches = indexHouseholdMatches((contacts || []) as any[], candidatedIds, {
      includeLastNameOnly: true,
    });
    // Date de candidature « du foyer » pour un contact :
    //   - sa propre candidature en priorité (attribution directe, via = null) ;
    //   - sinon la plus ancienne candidature d'un membre rapproché du foyer.
    const householdCandidature = (cid: string): { date: Date | null; via: HouseholdMatch | null } => {
      const own = candDateById.get(cid) || null;
      if (own) return { date: own, via: null };
      let best: Date | null = null;
      let bestVia: HouseholdMatch | null = null;
      for (const m of householdMatches.get(cid) || []) {
        const d = candDateById.get(m.contactId) || null;
        if (d && (!best || d < best)) { best = d; bestVia = m; }
      }
      return { date: best, via: bestVia };
    };

    // Contacts inscrits à un événement (JPO/réunion) À VENIR — même règle que
    // AdminCRM.upcomingEventContactIds (event_date >= maintenant). Un lead brochure
    // présent ici bascule en statut dérivé « événement » et n'est donc plus compté
    // « à rappeler aujourd'hui » (harmonisation onglet Brochure ↔ onglet général).
    const nowTs = Date.now();
    const upcomingEventContactIds = new Set<string>();
    const pastEventContactIds = new Set<string>();
    (allEventRegistrations || []).forEach((r: any) => {
      if (!r.contact_id || !r.event_date) return;
      const evTs = new Date(r.event_date).getTime();
      if (Number.isNaN(evTs)) return;
      if (evTs >= nowTs) upcomingEventContactIds.add(r.contact_id);
      else pastEventContactIds.add(r.contact_id);
    });

    // Statut dérivé par lead brochure (mêmes règles que BrochureLeadsTable)
    const leadsWithDerived = (brochureLeads || []).map(l => ({
      lead: l,
      derived: getDerivedBrochureStatus({
        ...l,
        isEvent: (l as any).contact_id ? upcomingEventContactIds.has((l as any).contact_id) : false,
      }),
    }));

    // À rappeler aujourd'hui — strictement = `stats.pending` du tableau Brochures.
    // Exclut donc candidat / lost / follow_up / qualified / to_follow / event / no_answer.
    const todayFollowUps = leadsWithDerived.filter(x => x.derived === 'pending').map(x => x.lead);

    // === Décomposition « À recontacter » en 3 blocs (à appeler / à relancer / plus tard) ===
    const contactByIdLocal = new Map<string, any>();
    (contacts || []).forEach((c: any) => { if (c?.id) contactByIdLocal.set(c.id, c); });
    // Niveau à l'INSTANT T — même calcul que le badge de l'onglet Priorité :
    // classe déclarée (normalizeNiveau) promue via l'ancre classe_annee
    // (une Première 2025/2026 s'affiche et se compte Terminale dès la rentrée
    // 2026). Sans ancre (migration pas appliquée / ligne historique) → déclaré brut.
    const niveauDeclareById = new Map<string, ReturnType<typeof normalizeNiveau>>();
    contactByIdLocal.forEach((c, cid) => {
      niveauDeclareById.set(
        cid,
        promoteNiveauBucket(normalizeNiveau(c?.classe ?? null), c?.classe_annee ?? null).bucket,
      );
    });

    // Pour chaque contact, retrouver le lead brochure le plus récent → son statut dérivé
    // et son followUp (qualification / manual_to_follow / call_status).
    const latestLeadByContact = new Map<string, { derived: string; followUp: any; created_at: string | null }>();
    const partialCandidateByContact = new Set<string>();
    leadsWithDerived.forEach(({ lead, derived }) => {
      const cid = (lead as any).contact_id as string | null;
      if (!cid) return;
      if ((lead as any).isPartialCandidate) partialCandidateByContact.add(cid);
      const created = (lead as any).created_at ?? null;
      const prev = latestLeadByContact.get(cid);
      if (!prev || (created && (!prev.created_at || new Date(created) > new Date(prev.created_at)))) {
        latestLeadByContact.set(cid, { derived, followUp: (lead as any).followUp ?? null, created_at: created });
      }
    });

    // ── Source de vérité alignée sur l'onglet Priorité Parcoursup ──────────
    // 1) Statut d'appel au NIVEAU CONTACT (dernier follow-up par updated_at),
    //    y compris pour les contacts sans lead brochure (JPO, candidature).
    const fuByContact = new Map<string, any>();
    (allFollowUpsRows || []).forEach((f: any) => {
      if (!f.contact_id) return;
      const prev = fuByContact.get(f.contact_id);
      if (!prev) { fuByContact.set(f.contact_id, f); return; }
      const a = new Date(prev.updated_at || 0).getTime();
      const b = new Date(f.updated_at || 0).getTime();
      if (b > a) fuByContact.set(f.contact_id, f);
    });

    // 2) « Gagné » = candidature complète (à soi) OU aboutie dans le foyer —
    //    mêmes ensembles que le badge ✅ Gagné de l'onglet.
    const ownCompleteIds = allCandidatureContacts?.completeIds ?? new Set<string>();
    const partialCandIds = allCandidatureContacts?.partialIds ?? new Set<string>();
    const wonHouseholdBase = allCandidatureContacts?.wonHouseholdBaseIds ?? new Set<string>();
    const householdWonIds = new Set<string>();
    indexHouseholdMatches((contacts || []) as any[], wonHouseholdBase).forEach((arr, cid) => {
      const hasOtherWin = arr.some(
        (m: any) =>
          m.contactId !== cid &&
          (m.confidence === 'high' || m.confidence === 'medium') &&
          (m.via === 'phone' || m.via === 'name_zip'),
      );
      if (hasOtherWin) householdWonIds.add(cid);
    });
    const isWon = (cid: string) => ownCompleteIds.has(cid) || householdWonIds.has(cid);

    // 3) Bucket d'appel effectif — MÊME cascade que priorityCallBucket de
    //    l'onglet : Perdu prime, puis Gagné, puis le statut d'appel.
    const contactBucket = (cid: string): string => {
      const cs = fuByContact.get(cid)?.call_status || 'pending';
      if (cs === 'lost') return 'lost';
      if (isWon(cid)) return 'won';
      return cs; // pending | no_answer | follow_up | qualified | called
    };

    // 4) Priorité Parcoursup (stade 2 du funnel) — même règle que l'onglet :
    //    JPO passée sans suite / candidature partielle / étoile (+ won/lost
    //    conservés pour les compteurs). Les purs leads brochure et les
    //    Secondes/Premières déclarées n'entrent plus (cf. contactPriority.ts).
    const priorityByContact = new Map<string, boolean>();
    contactByIdLocal.forEach((c, cid) => {
      const fu = fuByContact.get(cid);
      const result = computeContactPriority({
        isManualPriority: !!c.is_priority,
        hasPastJpo: pastEventContactIds.has(cid),
        hasFutureJpo: upcomingEventContactIds.has(cid),
        hasCandidature: candidatedIds.has(cid),
        hasPartialCandidature: partialCandIds.has(cid),
        hasWonCandidature: isWon(cid),
        isLost: normalizeStatus(c.status) === 'lost' || fu?.call_status === 'lost',
        brochureQualification: fu?.qualification ?? null,
        brochureManualToFollow: !!fu?.manual_to_follow,
        brochureCallStatus: fu?.call_status ?? null,
        priorityDismissedAt: c.priority_dismissed_at ? new Date(c.priority_dismissed_at) : null,
        niveauBucket: niveauDeclareById.get(cid) ?? null,
      });
      priorityByContact.set(cid, result.isPriority);
    });

    // BLOC 1 — À appeler aujourd'hui.
    //  • Priorités Parcoursup « à appeler » = même règle que le chip de
    //    l'onglet (bucket pending — exclut gagnés/perdus/sans réponse/qualifiés).
    //  • Brochures stade 1 (hors priorités) jamais appelées, Terminale/Post-Bac.
    const bloc1Parcoursup = new Set<string>();
    priorityByContact.forEach((isPrio, cid) => {
      if (isPrio && contactBucket(cid) === 'pending') bloc1Parcoursup.add(cid);
    });
    const bloc1Terminale = new Set<string>();
    const bloc1PostBac = new Set<string>();
    latestLeadByContact.forEach((latest, cid) => {
      if (latest.derived !== 'pending') return;
      if (priorityByContact.get(cid)) return; // déjà stade 2
      const b = contactBucket(cid);
      if (b === 'won' || b === 'lost') return;
      const niv = niveauDeclareById.get(cid);
      if (niv === 'terminale') bloc1Terminale.add(cid);
      else if (niv === 'post_bac') bloc1PostBac.add(cid);
      // seconde_avant / premiere / inconnu → bloc 3
    });
    const bloc1All = new Set<string>([...bloc1Parcoursup, ...bloc1Terminale, ...bloc1PostBac]);

    // BLOC 2 — À relancer : statut « à relancer » posé à l'appel (contact-level
    // pour les priorités, dérivé brochure pour le stade 1).
    const bloc2Parcoursup = new Set<string>();
    priorityByContact.forEach((isPrio, cid) => {
      if (isPrio && contactBucket(cid) === 'follow_up') bloc2Parcoursup.add(cid);
    });
    const bloc2Brochures = new Set<string>();
    latestLeadByContact.forEach((latest, cid) => {
      if (latest.derived !== 'follow_up') return;
      if (priorityByContact.get(cid)) return;
      const b = contactBucket(cid);
      if (b === 'won' || b === 'lost') return;
      bloc2Brochures.add(cid);
    });
    const bloc2All = new Set<string>([...bloc2Parcoursup, ...bloc2Brochures]);

    // Sans réponse (priorités) — pas urgent, à retenter plus tard. Affiché en
    // ligne discrète pour que ces contacts ne disparaissent pas des radars.
    const sansReponseParcoursup = new Set<string>();
    priorityByContact.forEach((isPrio, cid) => {
      if (isPrio && contactBucket(cid) === 'no_answer') sansReponseParcoursup.add(cid);
    });

    // BLOC 3 — Ultérieurement à qualifier : brochures stade 1 jamais appelées,
    // Secondes / Premières (vivier 2027+) et niveau inconnu (à qualifier).
    const bloc3Secondes = new Set<string>();
    const bloc3Premieres = new Set<string>();
    const bloc3Inconnus = new Set<string>();
    latestLeadByContact.forEach((latest, cid) => {
      if (latest.derived !== 'pending') return;
      if (priorityByContact.get(cid) || bloc1All.has(cid)) return;
      const b = contactBucket(cid);
      if (b === 'won' || b === 'lost') return;
      const niv = niveauDeclareById.get(cid);
      if (niv === 'seconde_avant') bloc3Secondes.add(cid);
      else if (niv === 'premiere') bloc3Premieres.add(cid);
      else if (niv === 'inconnu') bloc3Inconnus.add(cid);
    });

    const recontacterBuckets = {
      toCallToday: {
        all: Array.from(bloc1All),
        terminale: Array.from(bloc1Terminale),
        postBac: Array.from(bloc1PostBac),
        parcoursup: Array.from(bloc1Parcoursup),
      },
      toRelance: {
        all: Array.from(bloc2All),
        brochures: Array.from(bloc2Brochures),
        parcoursup: Array.from(bloc2Parcoursup),
      },
      sansReponse: Array.from(sansReponseParcoursup),
      laterSecondes: Array.from(bloc3Secondes),
      laterPremieres: Array.from(bloc3Premieres),
      laterInconnus: Array.from(bloc3Inconnus),
    };



    // Sans réponse depuis +21 jours — leads en no_answer dont le dernier appel
    // (ou la dernière mise à jour si pas d'appel) date d'il y a plus de 21 jours.
    const cutoff21 = subDays(new Date(), 21);
    const noAnswerOverdue = followUps?.filter(f => {
      if (f.call_status !== 'no_answer') return false;
      const ref = f.call_date ? new Date(f.call_date) : (f.updated_at ? new Date(f.updated_at) : null);
      return ref ? ref <= cutoff21 : false;
    }) || [];

    const tomorrowFollowUps = followUps?.filter(f => {
      if (!f.next_follow_up_date) return false;
      return isTomorrow(new Date(f.next_follow_up_date));
    }) || [];

    // Split registrations by type
    const jpoRegistrations = allEventRegistrations?.filter(r => 
      r.interaction_type === 'jpo' || 
      (r.event_type && !r.event_type.toLowerCase().includes('réunion'))
    ) || [];
    
    const reunionRegistrations = allEventRegistrations?.filter(r => 
      r.interaction_type === 'reunion_info' || 
      (r.event_type && r.event_type.toLowerCase().includes('réunion'))
    ) || [];

    // Helper to get nb participants from comments
    const getNbParticipants = (r: any) => {
      const match = r.comments?.match(/Nombre de personnes:\s*(\d+)/);
      return match ? parseInt(match[1]) : 1;
    };

    // JPO confirmation rates by date (dynamic from eventDates)
    const jpoStats = (eventDates?.jpo || []).map(date => {
      const registrations = jpoRegistrations.filter(r => 
        r.event_date?.split('T')[0] === date.date_evenement
      );
      const totalParticipants = registrations.reduce((sum, r) => sum + getNbParticipants(r), 0);
      const confirmedParticipants = registrations.filter(r => r.call_confirmed).reduce((sum, r) => sum + getNbParticipants(r), 0);
      return {
        value: date.date_evenement,
        label: date.label.split(' ')[0] + ' ' + date.label.split(' ')[1]?.substring(0, 3),
        total: totalParticipants,
        confirmed: confirmedParticipants,
        rate: totalParticipants > 0 ? Math.round((confirmedParticipants / totalParticipants) * 100) : 0,
        eventType: 'jpo' as const,
      };
    }).filter(d => d.total > 0);

    // Reunion confirmation rates by date
    const reunionStats = (eventDates?.reunions || []).map(date => {
      const registrations = reunionRegistrations.filter(r => 
        r.event_date?.split('T')[0] === date.date_evenement
      );
      const totalParticipants = registrations.reduce((sum, r) => sum + getNbParticipants(r), 0);
      const confirmedParticipants = registrations.filter(r => r.call_confirmed).reduce((sum, r) => sum + getNbParticipants(r), 0);
      return {
        value: date.date_evenement,
        label: date.label.split(' ')[0] + ' ' + date.label.split(' ')[1]?.substring(0, 3),
        total: totalParticipants,
        confirmed: confirmedParticipants,
        rate: totalParticipants > 0 ? Math.round((confirmedParticipants / totalParticipants) * 100) : 0,
        eventType: 'reunion' as const,
      };
    }).filter(d => d.total > 0);

    // Brochure → candidature : aligné sur les compteurs du tableau Brochures.
    // Dénominateur = nombre de demandes de brochure ; numérateur = celles dont le contact a candidaté.
    const totalBrochures = leadsWithDerived.length;
    const candidaturesFromBrochure = leadsWithDerived.filter(x => x.derived === 'candidate').length;
    const conversionRate = totalBrochures > 0
      ? Math.round((candidaturesFromBrochure / totalBrochures) * 100)
      : 0;

    // Conversion appels effectifs → candidatures (PRÉPA UNIQUEMENT, depuis la rentrée)
    const academicStart = new Date(getAcademicYearStart());
    // Contacts prépa = au moins une brochure prépa depuis la rentrée. On classe via
    // classifyProgram (matche mpsi / pcsi / ecg / prépa / mp52…) au lieu d'une liste
    // figée de 4 slugs : sinon les leads dont le program vaut 'prepa-mpsi',
    // 'programme-officiel-pcsi', un slug de landing page, etc. étaient exclus →
    // compteur d'appels prépa faussement à 0.
    const prepaContactIds = new Set<string>(
      ((brochureLeads || []) as any[])
        .filter(l => classifyProgram(l.program) === 'prepa')
        .filter(l => l.created_at && new Date(l.created_at) >= academicStart)
        .map(l => l.contact_id)
        .filter(Boolean)
    );

    // Agrège TOUS les follow-ups (toutes brochures confondues) par contact_id,
    // pour ne pas rater un appel logué sur une autre brochure du même contact.
    const realCallsByContact = new Map<string, Date[]>(); // dates des appels réels
    const recentCallByContact = new Map<string, Date>(); // dernier appel (pour leads chauds)
    const allFollowUpsRaw = new Map<string, any[]>();
    for (const lead of (brochureLeads || []) as any[]) {
      const fu = lead.followUp;
      const cid = lead.contact_id as string | null;
      if (!cid || !fu) continue;
      // Dédoublonne par interaction_id (un même follow_up peut apparaître via plusieurs leads)
      const bucket = allFollowUpsRaw.get(cid) || [];
      if (!bucket.some(f => f.interaction_id === fu.interaction_id)) {
        bucket.push(fu);
        allFollowUpsRaw.set(cid, bucket);
      }
    }
    allFollowUpsRaw.forEach((fus, cid) => {
      for (const fu of fus) {
        const isRealCall =
          fu.first_call_status === 'done' ||
          fu.second_call_status === 'done' ||
          !!(fu.call_notes && String(fu.call_notes).trim()) ||
          ['called', 'qualified', 'follow_up', 'lost'].includes(fu.call_status);
        if (!isRealCall) continue;
        const callDate = fu.call_date ? new Date(fu.call_date)
                       : fu.updated_at ? new Date(fu.updated_at)
                       : null;
        if (callDate) {
          const prev = recentCallByContact.get(cid);
          if (!prev || callDate > prev) recentCallByContact.set(cid, callDate);
          const arr = realCallsByContact.get(cid) || [];
          arr.push(callDate);
          realCallsByContact.set(cid, arr);
        } else {
          // Appel réel sans date → on garde quand même le contact comme "appelé"
          if (!realCallsByContact.has(cid)) realCallsByContact.set(cid, []);
        }
      }
    });

    // Contacts prépa effectivement appelés (depuis la rentrée)
    const calledByContact = new Map<string, { calledAt: Date | null }>();
    const allCallDatesPrepa: Date[] = [];
    prepaContactIds.forEach(cid => {
      if (!realCallsByContact.has(cid)) return;
      const dates = realCallsByContact.get(cid)!;
      // Garde la date d'appel la plus ancienne (pour mesurer la conversion post-appel)
      const earliest = dates.length > 0
        ? dates.reduce((min, d) => (d < min ? d : min))
        : null;
      calledByContact.set(cid, { calledAt: earliest });
      dates.forEach(d => allCallDatesPrepa.push(d));
    });

    const calledTotal = calledByContact.size;

    const convertedSinceStart: Array<{ contact: any; name: string; calledAt: Date | null; candidatureDate: Date; via: HouseholdMatch | null }> = [];
    calledByContact.forEach(({ calledAt }, cid) => {
      const { date: candDate, via } = householdCandidature(cid);
      if (!candDate) return;
      if (!calledAt || candDate > calledAt) {
        convertedSinceStart.push(buildConverted(cid, calledAt ?? null, candDate, via));
      }
    });
    convertedSinceStart.sort((a, b) => b.candidatureDate.getTime() - a.candidatureDate.getTime());
    const calledThenCandidated = convertedSinceStart.length;
    const callConversionRate = calledTotal > 0
      ? Math.round((calledThenCandidated / calledTotal) * 100)
      : 0;

    // Mois calendaire en cours vs mois précédent (à date équivalente)
    const now = new Date();
    // Fenêtre « mois roulant » : 30 derniers jours glissants (comparée aux 30 jours précédents)
    const rollingStart = subDays(now, 30);
    const prevRollingStart = subDays(now, 60);
    const callsThisMonth = allCallDatesPrepa.filter(d => d > rollingStart && d <= now).length;
    const callsLastMonth = allCallDatesPrepa.filter(d => d > prevRollingStart && d <= rollingStart).length;
    const monthlyDelta = callsThisMonth - callsLastMonth;

    // Conversion sur 30 jours glissants : contacts prépa appelés dans la fenêtre → ayant candidaté depuis cet appel
    let monthlyCalledContacts = 0;
    const convertedRolling: Array<{ contact: any; name: string; calledAt: Date | null; candidatureDate: Date; via: HouseholdMatch | null }> = [];
    calledByContact.forEach(({ calledAt }, cid) => {
      if (!calledAt || calledAt < rollingStart || calledAt > now) return;
      monthlyCalledContacts += 1;
      const { date: candDate, via } = householdCandidature(cid);
      if (candDate && candDate >= calledAt) {
        convertedRolling.push(buildConverted(cid, calledAt, candDate, via));
      }
    });
    convertedRolling.sort((a, b) => b.candidatureDate.getTime() - a.candidatureDate.getTime());
    const monthlyCalledThenCandidated = convertedRolling.length;
    const monthlyCallConversionRate = monthlyCalledContacts > 0
      ? Math.round((monthlyCalledThenCandidated / monthlyCalledContacts) * 100)
      : 0;


    // Hot leads — nouveau scoring
    const fiveDaysAgo = subDays(new Date(), 5);
    const thirtyDaysAgo = subDays(new Date(), 30);

    const brochureCountByContact = new Map<string, number>();
    ((brochureLeads || []) as any[]).forEach(l => {
      if (!l.contact_id) return;
      brochureCountByContact.set(l.contact_id, (brochureCountByContact.get(l.contact_id) || 0) + 1);
    });

    const jpoByContact = new Map<string, { registered: boolean; attended: boolean }>();
    const reunionByContact = new Set<string>();
    (allEventRegistrations || []).forEach(r => {
      const cid = r.contact_id;
      if (!cid) return;
      const isReunion = r.interaction_type === 'reunion_info' ||
        (r.event_type && r.event_type.toLowerCase().includes('réunion'));
      if (isReunion) {
        reunionByContact.add(cid);
      } else {
        const prev = jpoByContact.get(cid) || { registered: false, attended: false };
        jpoByContact.set(cid, { registered: true, attended: prev.attended || !!r.attended });
      }
    });

    const emailByContact = new Map<string, { opens: number; clicks: number }>();
    (emailEvents || []).forEach(e => {
      if (!e.contact_id) return;
      const prev = emailByContact.get(e.contact_id) || { opens: 0, clicks: 0 };
      prev.opens += e.open_count || 0;
      prev.clicks += e.click_count || 0;
      emailByContact.set(e.contact_id, prev);
    });

    const candidatedSet = allCandidatureContacts?.ids || new Set<string>();

    const scored = (contacts || [])
      .filter(c => !candidatedSet.has(c.id))
      .filter(c => {
        const last = recentCallByContact.get(c.id);
        return !last || last < fiveDaysAgo;
      })
      .map(c => {
        const em = emailByContact.get(c.id) || { opens: 0, clicks: 0 };
        const jp = jpoByContact.get(c.id);
        const brochures = brochureCountByContact.get(c.id) || 0;
        const lastCall = recentCallByContact.get(c.id);
        let score = 0;
        score += Math.min(em.opens * 5, 20);
        score += Math.min(em.clicks * 10, 20);
        if (jp?.registered) score += 25;
        if (jp?.attended) score += 10;
        if (reunionByContact.has(c.id)) score += 15;
        if (brochures >= 2) score += Math.min((brochures - 1) * 10, 20);
        if (lastCall && lastCall < fiveDaysAgo && lastCall > thirtyDaysAgo) score += 5;
        if (!lastCall && em.opens + em.clicks > 0) score += 10;
        return { contact: c, score: Math.min(score, 100) };
      })
      .filter(x => x.score >= 20)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const hotLeads = scored.map(s => ({ ...s.contact, _score: s.score }));

    return {
      todayFollowUps,
      tomorrowFollowUps,
      noAnswerOverdue,
      jpoStats,
      reunionStats,
      totalJpo: jpoRegistrations.reduce((sum, r) => sum + getNbParticipants(r), 0),
      totalReunions: reunionRegistrations.reduce((sum, r) => sum + getNbParticipants(r), 0),
      conversionRate,
      candidaturesFromBrochure,
      totalBrochures,
      callConversionRate,
      calledTotal,
      calledThenCandidated,
      callsThisMonth,
      callsLastMonth,
      monthlyDelta,
      monthlyCalledContacts,
      monthlyCalledThenCandidated,
      monthlyCallConversionRate,
      convertedSinceStart,
      convertedRolling,
      hotLeads,
      recontacterBuckets,
    };
  }, [followUps, allEventRegistrations, eventDates, brochureLeads, emailEvents, contacts, allCandidatureContacts, allFollowUpsRows]);

  const convList = convScope === 'rolling' ? kpis.convertedRolling : kpis.convertedSinceStart;
  const fmtDate = (d: Date | null) =>
    d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
      {/* À recontacter — 3 blocs : à appeler / à relancer / ultérieurement */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Phone className="h-4 w-4 text-orange-400" />
            À recontacter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* BLOC 1 — À appeler aujourd'hui */}
          <div>
            <button
              type="button"
              onClick={() => navigate('/admin/crm?tab=priorite')}
              className="w-full text-left"
            >
              <div className="text-[11px] uppercase tracking-wide text-orange-300/80 font-medium">
                À appeler · aujourd'hui
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl font-bold text-foreground">
                  {kpis.recontacterBuckets.toCallToday.all.length}
                </span>
                <span className="text-xs text-muted-foreground">à traiter</span>
              </div>
            </button>
            <div className="mt-1.5 space-y-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => navigate('/admin/crm?tab=priorite')}
                className="w-full flex items-center justify-between text-muted-foreground hover:text-foreground"
              >
                <span>• Priorités Parcoursup (JPO · candidatures)</span>
                <span className="font-medium text-foreground">
                  {kpis.recontacterBuckets.toCallToday.parcoursup.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/crm?tab=brochures&leadStatus=pending')}
                className="w-full flex items-center justify-between text-muted-foreground hover:text-foreground"
              >
                <span>• Brochures Terminale — jamais appelées</span>
                <span className="font-medium text-foreground">
                  {kpis.recontacterBuckets.toCallToday.terminale.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/crm?tab=brochures&leadStatus=pending')}
                className="w-full flex items-center justify-between text-muted-foreground hover:text-foreground"
              >
                <span>• Brochures Post-Bac / réorientation</span>
                <span className="font-medium text-foreground">
                  {kpis.recontacterBuckets.toCallToday.postBac.length}
                </span>
              </button>
            </div>
          </div>

          {/* BLOC 2 — À relancer */}
          <div className="pt-2 border-t border-[hsl(220,20%,20%)]">
            <button
              type="button"
              onClick={() => navigate('/admin/crm?tab=priorite')}
              className="w-full text-left"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] uppercase tracking-wide text-blue-300/80 font-medium">
                  À relancer
                </span>
                <span className="text-lg font-semibold text-foreground">
                  {kpis.recontacterBuckets.toRelance.all.length}
                </span>
              </div>
            </button>
            <div className="mt-1 space-y-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => navigate('/admin/crm?tab=priorite')}
                className="w-full flex items-center justify-between text-muted-foreground hover:text-foreground"
              >
                <span>• Priorités Parcoursup à relancer</span>
                <span className="font-medium text-foreground">
                  {kpis.recontacterBuckets.toRelance.parcoursup.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/crm?tab=brochures&leadStatus=follow_up')}
                className="w-full flex items-center justify-between text-muted-foreground hover:text-foreground"
              >
                <span>• Brochures « à relancer »</span>
                <span className="font-medium text-foreground">
                  {kpis.recontacterBuckets.toRelance.brochures.length}
                </span>
              </button>
              <div className="flex items-center justify-between text-muted-foreground/60 pt-0.5">
                <span>Sans réponse — à retenter plus tard</span>
                <span className="font-medium">
                  {kpis.recontacterBuckets.sansReponse.length}
                </span>
              </div>
            </div>
          </div>

          {/* BLOC 3 — Ultérieurement à qualifier */}
          <div className="pt-2 border-t border-[hsl(220,20%,20%)] space-y-1">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
              Ultérieurement à qualifier
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/crm?tab=brochures&leadStatus=pending')}
              className="w-full flex items-center justify-between text-[12px] text-muted-foreground hover:text-foreground"
            >
              <span>Secondes</span>
              <span className="font-medium text-foreground">
                {kpis.recontacterBuckets.laterSecondes.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/crm?tab=brochures&leadStatus=pending')}
              className="w-full flex items-center justify-between text-[12px] text-muted-foreground hover:text-foreground"
            >
              <span>Premières</span>
              <span className="font-medium text-foreground">
                {kpis.recontacterBuckets.laterPremieres.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/crm?tab=brochures&leadStatus=pending')}
              className="w-full flex items-center justify-between text-[12px] text-muted-foreground hover:text-foreground"
            >
              <span>Niveau inconnu (à qualifier)</span>
              <span className="font-medium text-foreground">
                {kpis.recontacterBuckets.laterInconnus.length}
              </span>
            </button>
            <p className="text-[10px] text-muted-foreground/70 pt-1 leading-tight">
              Secondes / Premières = vivier 2027+ — hors Priorité Parcoursup (sauf ⭐ manuelle ou candidature). Niveau à l'instant T : classe déclarée, promue à chaque rentrée (badge ✨).
            </p>
          </div>

          {kpis.tomorrowFollowUps.length > 0 && (
            <p className="text-[11px] text-muted-foreground pt-1">
              +{kpis.tomorrowFollowUps.length} prévus demain
            </p>
          )}
        </CardContent>
      </Card>





      {/* Taux confirmation JPO */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-orange-400" />
            Confirmations JPO ({kpis.totalJpo})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {kpis.jpoStats.length > 0 ? (
            <div className="space-y-2">
              {kpis.jpoStats.map(stat => (
                <div key={stat.value} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{stat.label}</span>
                    <span className="text-foreground font-medium">
                      {stat.confirmed}/{stat.total} ({stat.rate}%)
                    </span>
                  </div>
                  <Progress 
                    value={stat.rate} 
                    className="h-1.5"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Aucune JPO programmée</p>
          )}
        </CardContent>
      </Card>

      {/* Taux confirmation Réunions d'info */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-blue-400" />
            Réunions d'info ({kpis.totalReunions})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {kpis.reunionStats.length > 0 ? (
            <div className="space-y-2">
              {kpis.reunionStats.map(stat => (
                <div key={stat.value} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{stat.label}</span>
                    <span className="text-foreground font-medium">
                      {stat.confirmed}/{stat.total} ({stat.rate}%)
                    </span>
                  </div>
                  <Progress 
                    value={stat.rate} 
                    className="h-1.5 [&>*]:bg-blue-400"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Aucune réunion programmée</p>
          )}
        </CardContent>
      </Card>

      {/* Conversion brochure → candidature */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            Conversion Brochure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">
              {kpis.conversionRate}%
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            <span>{kpis.totalBrochures} brochures</span>
            <ArrowRight className="h-3 w-3" />
            <span>{kpis.candidaturesFromBrochure} candidatures</span>
          </div>
          <Progress 
            value={kpis.conversionRate} 
            className="h-2 mt-3"
          />
        </CardContent>
      </Card>

      {/* Conversion appels effectifs → candidatures */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Phone className="h-4 w-4 text-green-400" />
            Conversion appels
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-bold text-foreground">
              {kpis.callsThisMonth}
            </span>
            <span className="text-xs text-muted-foreground">appels (30 derniers jours)</span>
            {kpis.monthlyDelta !== 0 && (
              <span className={`text-[11px] font-medium ${kpis.monthlyDelta > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {kpis.monthlyDelta > 0 ? '↑' : '↓'} {Math.abs(kpis.monthlyDelta)} vs 30 j préc.
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => { setConvScope('rolling'); setConvOpen(true); }}
            disabled={kpis.monthlyCalledThenCandidated === 0}
            className="w-full mt-3 p-2 rounded bg-green-500/10 hover:bg-green-500/20 transition-colors text-left disabled:cursor-default disabled:hover:bg-green-500/10"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="text-green-300">Conversion (30 j glissants)</span>
              <span className="text-green-300 font-semibold">
                {kpis.monthlyCalledThenCandidated}/{kpis.monthlyCalledContacts} · {kpis.monthlyCallConversionRate}%
              </span>
            </div>
            <Progress value={kpis.monthlyCallConversionRate} className="h-1.5 mt-1.5" />
            {kpis.monthlyCalledThenCandidated > 0 && (
              <span className="text-[10px] text-green-300/80 mt-1.5 block">→ Voir qui a converti</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => { setConvScope('since'); setConvOpen(true); }}
            disabled={kpis.calledThenCandidated === 0}
            className="flex items-center gap-2 mt-3 text-xs text-muted-foreground flex-wrap hover:text-foreground transition-colors disabled:cursor-default disabled:hover:text-muted-foreground"
          >
            <Phone className="h-3 w-3" />
            <span>Depuis la rentrée : {kpis.calledTotal} appelés</span>
            <ArrowRight className="h-3 w-3" />
            <span className="underline decoration-dotted underline-offset-2">{kpis.calledThenCandidated} candidats · {kpis.callConversionRate}%</span>
          </button>
          <p className="text-[10px] text-muted-foreground mt-2 leading-tight">
            Appelé = statut « done », note d'appel renseignée, ou contact marqué called/qualified/follow_up/lost · Prépa Scientifique &amp; ECG uniquement · Cumul depuis le 1ᵉʳ sept. · Fenêtre = 30 derniers jours glissants · Une candidature d'un membre du même foyer (même tél, même nom + code postal, ou même nom de famille) crédite aussi l'appel · Cliquez un chiffre de conversion pour voir les candidats
          </p>
        </CardContent>
      </Card>

      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Flame className="h-4 w-4 text-red-400" />
            Leads chauds
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" className="text-muted-foreground/70 hover:text-foreground transition-colors">
                    <Info className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs text-xs">
                  Score calculé : ouverture/clic email, inscription &amp; présence JPO, RDV pris,
                  téléchargements multiples de brochure, dernier appel récent. Seuil ≥ 20/100.
                  Ces leads sont issus du scoring, pas d&apos;un filtre du tableau.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">
              {kpis.hotLeads.length}
            </span>
            <span className="text-sm text-muted-foreground">
              à prioriser
            </span>
          </div>
          {kpis.hotLeads.length > 0 ? (
            <div className="mt-3 space-y-1.5 max-h-24 overflow-y-auto">
              {kpis.hotLeads.map(lead => (
                <div 
                  key={lead.id}
                  className="text-xs flex items-center justify-between p-1.5 rounded bg-red-500/10 cursor-pointer hover:bg-red-500/20"
                  onClick={() => handleContactClick(lead)}
                >
                  <span className="text-foreground truncate">
                    {lead.first_name} {lead.last_name}
                  </span>
                  <span className="flex items-center gap-1 text-red-300 font-semibold">
                    {(lead as any)._score ?? ''}
                    <Flame className="h-3 w-3 text-red-400" />
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Clock className="h-3 w-3" /> Pas de leads chauds détectés
            </p>
          )}
        </CardContent>
      </Card>
    </div>

    <Dialog open={convOpen} onOpenChange={setConvOpen}>
      <DialogContent className="max-w-lg bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-green-400" />
            Candidats convertis {convScope === 'rolling' ? '(30 derniers jours)' : '(depuis la rentrée)'}
          </DialogTitle>
          <DialogDescription>
            Contacts prépa appelés puis ayant candidaté après l'appel — directement ou via un membre du même foyer (mention « via foyer »). Cliquez un nom pour ouvrir la fiche.
          </DialogDescription>
        </DialogHeader>
        {convList.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Aucun candidat converti sur cette période.</p>
        ) : (
          <ScrollArea className="max-h-[60vh]">
            <div className="divide-y divide-[hsl(220,20%,18%)]">
              {convList.map((item, idx) => (
                <button
                  key={(item.contact?.id ?? '') + idx}
                  type="button"
                  onClick={() => { setConvOpen(false); handleContactClick(item.contact); }}
                  className="w-full text-left p-3 hover:bg-[hsl(220,20%,15%)] transition-colors flex items-center justify-between gap-3"
                >
                  <span className="min-w-0 flex flex-col">
                    <span className="font-medium text-foreground truncate">{item.name}</span>
                    {item.via && (
                      <span className="text-[11px] text-amber-300/90 truncate flex items-center gap-1">
                        <Users className="h-3 w-3 shrink-0" />
                        via foyer · {item.via.name}
                        {item.via.via === 'phone'
                          ? ' · même tél.'
                          : item.via.via === 'name_zip'
                            ? ' · même nom + CP'
                            : ' · même nom de famille'}
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1.5">
                    Appel {fmtDate(item.calledAt)}
                    <ArrowRight className="h-3 w-3" />
                    Candidature {fmtDate(item.candidatureDate)}
                  </span>
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
};

export default CRMDashboard;
