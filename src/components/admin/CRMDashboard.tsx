import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Phone, CalendarCheck, TrendingUp, Flame, 
  Users, ArrowRight, Clock, CalendarDays
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { isToday, isTomorrow, differenceInDays, subDays, startOfDay } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useContactProfile } from '@/hooks/useContactProfile';
import { useEventDates } from '@/hooks/useEventDates';
import { getDerivedBrochureStatus, computeLastCallDate } from '@/lib/brochureLeadStatus';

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
  });

  // Fetch brochure interactions (avec pagination .range pour dépasser la limite Supabase de 1000 lignes)
  const { data: brochureInteractions } = useQuery({
    queryKey: ['crm-dashboard-brochures'],
    queryFn: async () => {
      const since = getAcademicYearStart();
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      // boucle paginée
      while (true) {
        const { data, error } = await supabase
          .from('interactions')
          .select('contact_id, created_at')
          .eq('interaction_type', 'brochure')
          .gte('created_at', since)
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
  });

  // Fetch candidatures (avec pagination)
  const { data: candidatures } = useQuery({
    queryKey: ['crm-dashboard-candidatures'],
    queryFn: async () => {
      const since = getAcademicYearStart();
      const all: any[] = [];
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('candidatures')
          .select('contact_id, source_type, created_at')
          .gte('created_at', since)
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
  });

  // Fetch contacts for hot leads
  const { data: contacts } = useQuery({
    queryKey: ['crm-dashboard-contacts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .gte('created_at', getAcademicYearStart());
      if (error) throw error;
      return data;
    },
    retry: 2,
    refetchOnWindowFocus: true,
  });

  // Calculate KPIs
  const kpis = useMemo(() => {
    // À rappeler aujourd'hui — aligné sur l'onglet « À rappeler » du CRM :
    // statut brut 'pending', déjà appelé OU demande d'avant aujourd'hui,
    // ET dernier appel strictement antérieur à aujourd'hui.
    const todayStart = startOfDay(new Date());
    const todayFollowUps = followUps?.filter(f => {
      if ((f.call_status || 'pending') !== 'pending') return false;
      const last = f.call_date ? new Date(f.call_date) : null;
      const created = f.created_at ? new Date(f.created_at) : null;
      const hasBeenCalled = !!last;
      const requestedBeforeToday = created ? created < todayStart : false;
      const lastBeforeToday = last ? last < todayStart : true;
      return (hasBeenCalled || requestedBeforeToday) && lastBeforeToday;
    }) || [];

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

    // Brochure to candidature conversion
    const brochureContactIds = new Set(brochureInteractions?.map(b => b.contact_id) || []);
    const candidaturesFromBrochure = candidatures?.filter(c => 
      brochureContactIds.has(c.contact_id) || c.source_type === 'brochure'
    ).length || 0;
    const totalBrochures = brochureContactIds.size;
    const conversionRate = totalBrochures > 0 
      ? Math.round((candidaturesFromBrochure / totalBrochures) * 100) 
      : 0;

    // Hot leads - contacts with high engagement
    const engagedContactIds = new Set<string>();
    emailEvents?.forEach(e => {
      if ((e.open_count || 0) >= 2 || (e.click_count || 0) >= 1) {
        engagedContactIds.add(e.contact_id);
      }
    });

    const hotLeads = contacts?.filter(c => {
      const isEngaged = engagedContactIds.has(c.id);
      const isRecent = differenceInDays(new Date(), new Date(c.created_at)) <= 7;
      const hasMultiplePrograms = (c.programs_interested?.length || 0) >= 2;
      return isEngaged || (isRecent && hasMultiplePrograms);
    }).slice(0, 5) || [];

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
      hotLeads,
    };
  }, [followUps, allEventRegistrations, eventDates, brochureInteractions, candidatures, emailEvents, contacts]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* À recontacter — synthèse rappels du jour + sans réponse > 21 jours */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Phone className="h-4 w-4 text-orange-400" />
            À recontacter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">
              {kpis.todayFollowUps.length + kpis.noAnswerOverdue.length}
            </span>
            {kpis.tomorrowFollowUps.length > 0 && (
              <span className="text-sm text-muted-foreground">
                +{kpis.tomorrowFollowUps.length} demain
              </span>
            )}
          </div>

          <div className="mt-3 space-y-1.5">
            <button
              type="button"
              onClick={() => navigate('/admin/crm?leadStatus=pending')}
              className="w-full flex items-center justify-between p-2 rounded bg-amber-500/10 hover:bg-amber-500/20 transition-colors text-left"
            >
              <span className="text-xs text-amber-300 flex items-center gap-1.5">
                <Phone className="h-3 w-3" />
                À rappeler aujourd'hui
              </span>
              <span className="text-sm font-semibold text-amber-300">
                {kpis.todayFollowUps.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/crm?leadStatus=no_answer')}
              className="w-full flex items-center justify-between p-2 rounded bg-orange-500/10 hover:bg-orange-500/20 transition-colors text-left"
            >
              <span className="text-xs text-orange-300 flex items-center gap-1.5">
                <Clock className="h-3 w-3" />
                Sans réponse depuis +21j
              </span>
              <span className="text-sm font-semibold text-orange-300">
                {kpis.noAnswerOverdue.length}
              </span>
            </button>
          </div>

          {kpis.todayFollowUps.length === 0 && kpis.noAnswerOverdue.length === 0 && (
            <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
              <CalendarCheck className="h-3 w-3" /> Tout est à jour !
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

      {/* Hot Leads */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Flame className="h-4 w-4 text-red-400" />
            Leads chauds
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
                  <Flame className="h-3 w-3 text-red-400" />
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
  );
};

export default CRMDashboard;
