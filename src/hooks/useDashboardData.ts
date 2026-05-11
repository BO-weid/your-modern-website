import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { startOfWeek, subWeeks, endOfWeek, format } from 'date-fns';
import { fr } from 'date-fns/locale';

function getWeekRange(weeksAgo: number) {
  const now = new Date();
  const start = startOfWeek(subWeeks(now, weeksAgo), { weekStartsOn: 1 });
  const end = endOfWeek(subWeeks(now, weeksAgo), { weekStartsOn: 1 });
  return { start, end };
}

export function useWeeklyStats() {
  return useQuery({
    queryKey: ['dashboard-weekly-stats'],
    queryFn: async () => {
      const thisWeek = getWeekRange(0);
      const lastWeek = getWeekRange(1);

      const [
        brochuresThisWeek,
        brochuresLastWeek,
        followUpsThisWeek,
        followUpsLastWeek,
        jpoThisWeek,
        jpoLastWeek,
        candidaturesThisWeek,
        candidaturesLastWeek,
      ] = await Promise.all([
        supabase.from('interactions').select('id, program').eq('interaction_type', 'brochure').gte('created_at', thisWeek.start.toISOString()).lte('created_at', thisWeek.end.toISOString()),
        supabase.from('interactions').select('id', { count: 'exact', head: true }).eq('interaction_type', 'brochure').gte('created_at', lastWeek.start.toISOString()).lte('created_at', lastWeek.end.toISOString()),
        supabase.from('contact_activity_logs').select('contact_id').eq('action_type', 'appel_sortant').gte('created_at', thisWeek.start.toISOString()).lte('created_at', thisWeek.end.toISOString()),
        supabase.from('contact_activity_logs').select('contact_id').eq('action_type', 'appel_sortant').gte('created_at', lastWeek.start.toISOString()).lte('created_at', lastWeek.end.toISOString()),
        supabase.from('interactions').select('id', { count: 'exact', head: true }).eq('interaction_type', 'jpo').gte('created_at', thisWeek.start.toISOString()).lte('created_at', thisWeek.end.toISOString()),
        supabase.from('interactions').select('id', { count: 'exact', head: true }).eq('interaction_type', 'jpo').gte('created_at', lastWeek.start.toISOString()).lte('created_at', lastWeek.end.toISOString()),
        supabase.from('candidatures').select('id', { count: 'exact', head: true }).gte('created_at', thisWeek.start.toISOString()).lte('created_at', thisWeek.end.toISOString()),
        supabase.from('candidatures').select('id', { count: 'exact', head: true }).gte('created_at', lastWeek.start.toISOString()).lte('created_at', lastWeek.end.toISOString()),
      ]);

      // Group brochures by program
      const brochuresByProgram: Record<string, number> = {};
      (brochuresThisWeek.data || []).forEach((b) => {
        const prog = normalizeProgramLabel(b.program);
        brochuresByProgram[prog] = (brochuresByProgram[prog] || 0) + 1;
      });

      const totalBrochures = brochuresThisWeek.data?.length || 0;

      const distinctCount = (rows: { contact_id: string }[] | null | undefined) =>
        new Set((rows || []).map((r) => r.contact_id)).size;

      return {
        leads: { current: totalBrochures, previous: brochuresLastWeek.count || 0 },
        followUps: {
          current: distinctCount(followUpsThisWeek.data),
          previous: distinctCount(followUpsLastWeek.data),
        },
        jpo: { current: jpoThisWeek.count || 0, previous: jpoLastWeek.count || 0 },
        candidatures: { current: candidaturesThisWeek.count || 0, previous: candidaturesLastWeek.count || 0 },
        brochuresByProgram,
      };
    },
  });
}

export function useWeeklyInterviews() {
  return useQuery({
    queryKey: ['dashboard-weekly-interviews'],
    queryFn: async () => {
      const thisWeek = getWeekRange(0);

      const { data } = await supabase
        .from('candidatures')
        .select(`
          id, interview_date, program, status,
          contacts (first_name, last_name)
        `)
        .eq('status', 'entretien_fixe')
        .gte('interview_date', thisWeek.start.toISOString())
        .lte('interview_date', thisWeek.end.toISOString())
        .order('interview_date', { ascending: true });

      return data || [];
    },
  });
}

export function useWeeklyChartData() {
  return useQuery({
    queryKey: ['dashboard-weekly-chart'],
    queryFn: async () => {
      const eightWeeksAgo = startOfWeek(subWeeks(new Date(), 7), { weekStartsOn: 1 });

      const [brochures, followUps, jpos, candidatures] = await Promise.all([
        supabase.from('interactions').select('created_at').eq('interaction_type', 'brochure').gte('created_at', eightWeeksAgo.toISOString()),
        supabase.from('contact_activity_logs').select('contact_id, created_at').eq('action_type', 'appel_sortant').gte('created_at', eightWeeksAgo.toISOString()),
        supabase.from('interactions').select('created_at').eq('interaction_type', 'jpo').gte('created_at', eightWeeksAgo.toISOString()),
        supabase.from('candidatures').select('created_at').gte('created_at', eightWeeksAgo.toISOString()),
      ]);

      // Build 8 weeks of data
      const weeks: { label: string; brochures: number; followUps: number; jpo: number; candidatures: number }[] = [];

      for (let i = 7; i >= 0; i--) {
        const range = getWeekRange(i);
        const label = format(range.start, 'd MMM', { locale: fr });

        const followUpsInWeek = (followUps.data || []).filter((d) => {
          const dt = new Date(d.created_at);
          return dt >= range.start && dt <= range.end;
        });
        const distinctFollowUps = new Set(followUpsInWeek.map((r) => r.contact_id)).size;

        weeks.push({
          label,
          brochures: countInRange(brochures.data, range.start, range.end),
          followUps: distinctFollowUps,
          jpo: countInRange(jpos.data, range.start, range.end),
          candidatures: countInRange(candidatures.data, range.start, range.end),
        });
      }

      return weeks;
    },
  });
}

export function useCandidaturePipeline() {
  return useQuery({
    queryKey: ['dashboard-candidature-pipeline'],
    queryFn: async () => {
      const { data } = await supabase.from('candidatures').select('status');

      const counts: Record<string, number> = {};
      data?.forEach((c) => {
        const s = c.status || 'en_cours';
        counts[s] = (counts[s] || 0) + 1;
      });

      return counts;
    },
  });
}

function countInRange(data: { created_at: string }[] | null, start: Date, end: Date): number {
  if (!data) return 0;
  return data.filter((d) => {
    const dt = new Date(d.created_at);
    return dt >= start && dt <= end;
  }).length;
}

function normalizeProgramLabel(program: string | null): string {
  if (!program) return 'Autres';
  const lower = program.toLowerCase();
  if (lower.includes('ecg')) return 'Prépa ECG';
  if (lower.includes('scientifique') || lower.includes('mpsi')) return 'Prépa Scientifique';
  if (lower.includes('talent')) return 'School of Talents';
  return 'Autres';
}
