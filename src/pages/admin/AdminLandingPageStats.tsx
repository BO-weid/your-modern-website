import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Eye, Users, TrendingUp, MousePointerClick } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const AdminLandingPageStats = () => {
  const { id } = useParams<{ id: string }>();

  const { data: page } = useQuery({
    queryKey: ['landing-page', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('landing_pages')
        .select('*')
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch page views
  const { data: pageViews = [] } = useQuery({
    queryKey: ['landing-page-views', page?.slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('event_type', 'landing_page_view')
        .eq('page_path', `/lp/${page!.slug}`)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!page?.slug,
  });

  // Fetch leads (interactions) — use the actual form_source from the landing page record
  const effectiveFormSource = page?.form_source || `landing_page_${page?.slug}`;
  const { data: leads = [] } = useQuery({
    queryKey: ['landing-page-leads', effectiveFormSource],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          *,
          contact:contacts(id, first_name, last_name, email, phone)
        `)
        .eq('form_source', effectiveFormSource)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!page,
  });

  // Compute stats
  const totalVisits = pageViews.length;
  const totalLeads = leads.length;
  const conversionRate = totalVisits > 0 ? ((totalLeads / totalVisits) * 100).toFixed(1) : '0';

  // UTM breakdown
  const utmBreakdown = useMemo(() => {
    const map: Record<string, { source: string; medium: string; campaign: string; count: number }> = {};
    leads.forEach((lead: any) => {
      const key = `${lead.utm_source || 'direct'}|${lead.utm_medium || '-'}|${lead.utm_campaign || '-'}`;
      if (!map[key]) {
        map[key] = {
          source: lead.utm_source || 'direct',
          medium: lead.utm_medium || '-',
          campaign: lead.utm_campaign || '-',
          count: 0,
        };
      }
      map[key].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [leads]);

  // Timeline data (daily aggregation)
  const timelineData = useMemo(() => {
    const dayMap: Record<string, { date: string; visits: number; leads: number }> = {};
    
    pageViews.forEach((pv: any) => {
      const day = format(new Date(pv.created_at), 'yyyy-MM-dd');
      if (!dayMap[day]) dayMap[day] = { date: day, visits: 0, leads: 0 };
      dayMap[day].visits++;
    });

    leads.forEach((l: any) => {
      const day = format(new Date(l.created_at), 'yyyy-MM-dd');
      if (!dayMap[day]) dayMap[day] = { date: day, visits: 0, leads: 0 };
      dayMap[day].leads++;
    });

    return Object.values(dayMap)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(d => ({ ...d, dateLabel: format(new Date(d.date), 'dd MMM', { locale: fr }) }));
  }, [pageViews, leads]);

  if (!page) {
    return (
      <AdminLayout title="Statistiques" description="Chargement...">
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`Stats : ${page.title}`} description={`/lp/${page.slug}`}>
      <div className="space-y-6">
        {/* Back button */}
        <Button variant="ghost" size="sm" asChild>
          <Link to="/admin/landing-pages">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux landing pages
          </Link>
        </Button>

        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Eye className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalVisits}</p>
                  <p className="text-sm text-muted-foreground">Visites</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Users className="h-5 w-5 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalLeads}</p>
                  <p className="text-sm text-muted-foreground">Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{conversionRate}%</p>
                  <p className="text-sm text-muted-foreground">Taux de conversion</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <MousePointerClick className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{utmBreakdown.length}</p>
                  <p className="text-sm text-muted-foreground">Sources UTM</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline chart */}
        {timelineData.length > 0 && (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground font-serif">Évolution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,20%,20%)" />
                    <XAxis dataKey="dateLabel" stroke="hsl(220,10%,50%)" fontSize={12} />
                    <YAxis stroke="hsl(220,10%,50%)" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(220,20%,14%)', border: '1px solid hsl(220,20%,20%)', borderRadius: '8px' }}
                      labelStyle={{ color: 'hsl(220,10%,80%)' }}
                    />
                    <Area type="monotone" dataKey="visits" name="Visites" stroke="hsl(210,80%,60%)" fill="hsl(210,80%,60%)" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="leads" name="Leads" stroke="hsl(140,70%,50%)" fill="hsl(140,70%,50%)" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* UTM Breakdown */}
        {utmBreakdown.length > 0 && (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground font-serif">Répartition UTM</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source</TableHead>
                    <TableHead>Medium</TableHead>
                    <TableHead>Campagne</TableHead>
                    <TableHead className="text-right">Leads</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {utmBreakdown.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell><Badge variant="outline">{row.source}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{row.medium}</TableCell>
                      <TableCell className="text-muted-foreground">{row.campaign}</TableCell>
                      <TableCell className="text-right font-medium">{row.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Leads list */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground font-serif">Leads ({totalLeads})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {leads.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">Aucun lead pour cette campagne</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map((lead: any) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">
                        {lead.contact?.first_name} {lead.contact?.last_name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{lead.contact?.email}</TableCell>
                      <TableCell className="text-muted-foreground">{lead.contact?.phone || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {lead.utm_source || 'direct'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(lead.created_at), 'dd MMM yyyy HH:mm', { locale: fr })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminLandingPageStats;
