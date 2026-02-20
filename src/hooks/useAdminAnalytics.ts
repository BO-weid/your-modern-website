import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type AnalyticsPeriod = '7d' | '30d' | '90d';

interface AnalyticsEvent {
  id: string;
  event_type: string;
  page_path: string | null;
  created_at: string;
  metadata: any;
  session_id?: string;
  duration_seconds?: number;
}

interface TopPage {
  path: string;
  views: number;
  avgDuration: number;
  bounceRate: number;
}

interface UserPath {
  path: string[];
  count: number;
}

interface TopClick {
  text: string;
  page: string;
  count: number;
}

interface DailyData {
  date: string;
  pageViews: number;
  uniqueVisitors: number;
}

export interface AdminAnalyticsData {
  uniqueVisitors: number;
  totalPageViews: number;
  avgTimeOnPage: number;
  bounceRate: number;
  dailyData: DailyData[];
  topPages: TopPage[];
  userPaths: UserPath[];
  topClicks: TopClick[];
  isLoading: boolean;
}

const getPeriodStart = (period: AnalyticsPeriod): Date => {
  const now = new Date();
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
};

const getSessionId = (event: AnalyticsEvent): string => {
  // Try direct column first, then metadata fallback
  if ((event as any).session_id) return (event as any).session_id;
  if (event.metadata?.session_id) return event.metadata.session_id;
  return event.id; // fallback: treat each event as unique session
};

export const useAdminAnalytics = (period: AnalyticsPeriod): AdminAnalyticsData => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics-v2', period],
    queryFn: async () => {
      const periodStart = getPeriodStart(period);

      // Fetch all events for the period (page_view, page_exit, click)
      const { data: events, error } = await supabase
        .from('analytics_events')
        .select('id, event_type, page_path, created_at, metadata, session_id, duration_seconds')
        .gte('created_at', periodStart.toISOString())
        .in('event_type', ['page_view', 'page_exit', 'click'])
        .order('created_at', { ascending: true });

      if (error) throw error;
      return (events || []) as any[];
    },
  });

  const events = (data || []) as AnalyticsEvent[];

  // Compute KPIs
  const pageViews = events.filter(e => e.event_type === 'page_view');
  const pageExits = events.filter(e => e.event_type === 'page_exit');
  const clicks = events.filter(e => e.event_type === 'click');

  // Unique visitors (distinct sessions)
  const sessionSet = new Set(pageViews.map(getSessionId));
  const uniqueVisitors = sessionSet.size;

  // Total page views
  const totalPageViews = pageViews.length;

  // Average time on page (from page_exit events)
  const durations = pageExits
    .map(e => (e as any).duration_seconds ?? e.metadata?.duration_seconds)
    .filter((d): d is number => typeof d === 'number' && d > 0 && d < 3600);
  const avgTimeOnPage = durations.length > 0
    ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
    : 0;

  // Bounce rate: sessions with only 1 page_view
  const sessionPageCounts: Record<string, number> = {};
  pageViews.forEach(e => {
    const sid = getSessionId(e);
    sessionPageCounts[sid] = (sessionPageCounts[sid] || 0) + 1;
  });
  const totalSessions = Object.keys(sessionPageCounts).length;
  const bounceSessions = Object.values(sessionPageCounts).filter(c => c === 1).length;
  const bounceRate = totalSessions > 0 ? Math.round((bounceSessions / totalSessions) * 100) : 0;

  // Daily data
  const periodStart = getPeriodStart(period);
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  const dailyData: DailyData[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    const dayViews = pageViews.filter(e => e.created_at.split('T')[0] === dateStr);
    const daySessionSet = new Set(dayViews.map(getSessionId));
    dailyData.push({
      date: dateStr,
      pageViews: dayViews.length,
      uniqueVisitors: daySessionSet.size,
    });
  }

  // Top pages
  const pageStats: Record<string, { views: number; durations: number[]; sessions: Set<string> }> = {};
  pageViews.forEach(e => {
    const p = e.page_path || '/';
    if (!pageStats[p]) pageStats[p] = { views: 0, durations: [], sessions: new Set() };
    pageStats[p].views++;
    pageStats[p].sessions.add(getSessionId(e));
  });
  pageExits.forEach(e => {
    const p = e.page_path || '/';
    const d = (e as any).duration_seconds ?? e.metadata?.duration_seconds;
    if (pageStats[p] && typeof d === 'number' && d > 0 && d < 3600) {
      pageStats[p].durations.push(d);
    }
  });

  // Per-page bounce rate: sessions where this was the only page viewed
  const sessionPages: Record<string, string[]> = {};
  pageViews.forEach(e => {
    const sid = getSessionId(e);
    if (!sessionPages[sid]) sessionPages[sid] = [];
    sessionPages[sid].push(e.page_path || '/');
  });

  const topPages: TopPage[] = Object.entries(pageStats)
    .map(([path, stats]) => {
      const avgD = stats.durations.length > 0
        ? Math.round(stats.durations.reduce((a, b) => a + b, 0) / stats.durations.length)
        : 0;
      // Bounce: sessions that visited ONLY this page
      let bounces = 0;
      stats.sessions.forEach(sid => {
        if (sessionPages[sid]?.length === 1) bounces++;
      });
      const br = stats.sessions.size > 0 ? Math.round((bounces / stats.sessions.size) * 100) : 0;
      return { path, views: stats.views, avgDuration: avgD, bounceRate: br };
    })
    .sort((a, b) => b.views - a.views)
    .slice(0, 15);

  // User paths (top 10 session page sequences)
  const pathCounts: Record<string, number> = {};
  Object.values(sessionPages).forEach(pages => {
    if (pages.length < 2) return;
    const key = pages.slice(0, 5).join(' → ');
    pathCounts[key] = (pathCounts[key] || 0) + 1;
  });
  const userPaths: UserPath[] = Object.entries(pathCounts)
    .map(([key, count]) => ({ path: key.split(' → '), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Top clicks
  const clickCounts: Record<string, { text: string; page: string; count: number }> = {};
  clicks.forEach(e => {
    const text = e.metadata?.text || e.metadata?.track_label || 'Inconnu';
    const page = e.page_path || '/';
    const key = `${text}|||${page}`;
    if (!clickCounts[key]) clickCounts[key] = { text, page, count: 0 };
    clickCounts[key].count++;
  });
  const topClicks: TopClick[] = Object.values(clickCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  return {
    uniqueVisitors,
    totalPageViews,
    avgTimeOnPage,
    bounceRate,
    dailyData,
    topPages,
    userPaths,
    topClicks,
    isLoading,
  };
};
