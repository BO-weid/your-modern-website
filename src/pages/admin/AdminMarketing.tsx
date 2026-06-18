import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart3, Send, GitBranch, FileText, Tags, MailCheck, MousePointerClick, UserMinus, Activity, AlertTriangle } from 'lucide-react';
import AdminCampaigns from './AdminCampaigns';
import AdminWorkflows from './AdminWorkflows';
import AdminEmailTemplates from './AdminEmailTemplates';
import AdminEmails from './AdminEmails';
import UnsubscribesTab from '@/components/admin/marketing/UnsubscribesTab';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const TAB_KEYS = ['overview', 'campaigns', 'workflows', 'templates', 'emails', 'unsubscribes', 'tags'] as const;
type TabKey = typeof TAB_KEYS[number];

function pct(num: number, den: number) {
  if (!den) return 0;
  return Math.round((num / den) * 1000) / 10;
}

function OverviewTab() {
  const since = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString();
  }, []);

  const { data: workflows } = useQuery({
    queryKey: ['mkt-workflows-active'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflows')
        .select('id, name, is_active');
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: campaignsRecent } = useQuery({
    queryKey: ['mkt-campaigns-recent', since],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .select('id, name, subject, status, sent_at, recipient_count, delivered_count, opened_count, clicked_count, unsubscribe_count, bounce_count')
        .eq('status', 'sent')
        .gte('sent_at', since)
        .order('sent_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: workflowEvents } = useQuery({
    queryKey: ['mkt-workflow-events', since],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select('email_type, status, opened_at, clicked_at, sent_at, campaign_id')
        .gte('sent_at', since)
        .is('campaign_id', null);
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: unsubs30 } = useQuery({
    queryKey: ['mkt-unsubs-30', since],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('email_unsubscribes')
        .select('*', { count: 'exact', head: true })
        .gte('unsubscribed_at', since);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const stats = useMemo(() => {
    const camp = campaignsRecent ?? [];
    const wfEv = workflowEvents ?? [];

    const campSent = camp.reduce((s, c) => s + (c.recipient_count ?? 0), 0);
    const campOpened = camp.reduce((s, c) => s + (c.opened_count ?? 0), 0);
    const campClicked = camp.reduce((s, c) => s + (c.clicked_count ?? 0), 0);
    const campUnsub = camp.reduce((s, c) => s + (c.unsubscribe_count ?? 0), 0);

    const wfSent = wfEv.length;
    const wfOpened = wfEv.filter((e) => e.opened_at).length;
    const wfClicked = wfEv.filter((e) => e.clicked_at).length;

    const totalSent = campSent + wfSent;
    const totalOpened = campOpened + wfOpened;
    const totalClicked = campClicked + wfClicked;
    const totalUnsub = (unsubs30 ?? 0) + campUnsub;

    return {
      activeWorkflows: (workflows ?? []).filter((w) => w.is_active).length + 3, // +3 system workflows always available
      totalSent,
      openRate: pct(totalOpened, totalSent),
      clickRate: pct(totalClicked, totalSent),
      unsubCount: totalUnsub,
      unsubRate: pct(totalUnsub, totalSent),
    };
  }, [campaignsRecent, workflowEvents, unsubs30, workflows]);

  const topWorkflows = useMemo(() => {
    const map = new Map<string, { type: string; sent: number; opened: number }>();
    (workflowEvents ?? []).forEach((e) => {
      const key = e.email_type ?? 'autre';
      const cur = map.get(key) ?? { type: key, sent: 0, opened: 0 };
      cur.sent += 1;
      if (e.opened_at) cur.opened += 1;
      map.set(key, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.sent - a.sent).slice(0, 5);
  }, [workflowEvents]);

  const kpis = [
    { label: 'Workflows actifs', value: stats.activeWorkflows, icon: GitBranch, accent: 'text-emerald-400' },
    { label: 'Mails envoyés (30j)', value: stats.totalSent.toLocaleString('fr-FR'), icon: Send, accent: 'text-blue-400' },
    { label: "Taux d'ouverture moyen", value: `${stats.openRate}%`, icon: MailCheck, accent: 'text-indigo-400' },
    { label: 'Taux de clic moyen', value: `${stats.clickRate}%`, icon: MousePointerClick, accent: 'text-violet-400' },
    {
      label: 'Désabonnements (30j)',
      value: `${stats.unsubCount} (${stats.unsubRate}%)`,
      icon: UserMinus,
      accent: stats.unsubRate > 1 ? 'text-red-400' : 'text-amber-400',
      alert: stats.unsubRate > 1,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">{k.label}</p>
                <k.icon className={`h-4 w-4 ${k.accent}`} />
              </div>
              <div className="flex items-baseline gap-2">
                <p className="text-2xl font-semibold text-foreground">{k.value}</p>
                {k.alert && <AlertTriangle className="h-4 w-4 text-red-400" />}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="h-4 w-4 text-primary" />
              <h3 className="font-serif text-lg text-foreground">Dernières campagnes envoyées</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
                  <TableHead>Nom</TableHead>
                  <TableHead className="text-right">Envoyés</TableHead>
                  <TableHead className="text-right">Ouv.</TableHead>
                  <TableHead className="text-right">Clics</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(campaignsRecent ?? []).slice(0, 8).map((c) => {
                  const sent = c.recipient_count ?? 0;
                  return (
                    <TableRow key={c.id} className="border-[hsl(220,20%,18%)]">
                      <TableCell className="font-medium text-foreground">
                        <div className="truncate max-w-[220px]">{c.name}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[220px]">{c.subject}</div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{sent}</TableCell>
                      <TableCell className="text-right tabular-nums">{pct(c.opened_count ?? 0, sent)}%</TableCell>
                      <TableCell className="text-right tabular-nums">{pct(c.clicked_count ?? 0, sent)}%</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {c.sent_at ? format(new Date(c.sent_at), 'dd MMM', { locale: fr }) : '—'}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {(!campaignsRecent || campaignsRecent.length === 0) && (
                  <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">Aucune campagne envoyée sur les 30 derniers jours</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <GitBranch className="h-4 w-4 text-primary" />
              <h3 className="font-serif text-lg text-foreground">Workflows les plus actifs (30j)</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Envoyés</TableHead>
                  <TableHead className="text-right">Taux d'ouverture</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topWorkflows.map((w) => (
                  <TableRow key={w.type} className="border-[hsl(220,20%,18%)]">
                    <TableCell className="font-medium text-foreground capitalize">{w.type.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="text-right tabular-nums">{w.sent}</TableCell>
                    <TableCell className="text-right tabular-nums">{pct(w.opened, w.sent)}%</TableCell>
                  </TableRow>
                ))}
                {topWorkflows.length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-6">Aucun email automatique envoyé sur les 30 derniers jours</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminMarketing() {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const current: TabKey = (TAB_KEYS as readonly string[]).includes(tab ?? '')
    ? (tab as TabKey)
    : 'overview';

  const handleChange = (v: string) => {
    if (v === 'overview') navigate('/admin/marketing');
    else navigate(`/admin/marketing/${v}`);
  };

  return (
    <AdminLayout title="Marketing" description="Campagnes, workflows et templates email">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-serif text-foreground">Marketing</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pilotez vos campagnes, vos automatisations et vos templates en un seul endroit.
          </p>
        </div>

        <Tabs value={current} onValueChange={handleChange}>
          <TabsList className="bg-[hsl(220,20%,16%)]">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <BarChart3 className="h-4 w-4 mr-2" />Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="campaigns" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Send className="h-4 w-4 mr-2" />Campagnes
            </TabsTrigger>
            <TabsTrigger value="workflows" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <GitBranch className="h-4 w-4 mr-2" />Workflows
            </TabsTrigger>
            <TabsTrigger value="templates" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <FileText className="h-4 w-4 mr-2" />Templates
            </TabsTrigger>
            <TabsTrigger value="emails" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <MailCheck className="h-4 w-4 mr-2" />Suivi
            </TabsTrigger>
            <TabsTrigger value="unsubscribes" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <UserMinus className="h-4 w-4 mr-2" />Désinscriptions
            </TabsTrigger>
            <TabsTrigger value="tags" disabled className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Tags className="h-4 w-4 mr-2" />Tags
              <Badge variant="outline" className="ml-2 text-[10px]">Bientôt</Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <OverviewTab />
          </TabsContent>
          <TabsContent value="campaigns" className="mt-6">
            <AdminCampaigns embedded />
          </TabsContent>
          <TabsContent value="workflows" className="mt-6">
            <AdminWorkflows embedded />
          </TabsContent>
          <TabsContent value="templates" className="mt-6">
            <AdminEmailTemplates embedded />
          </TabsContent>
          <TabsContent value="emails" className="mt-6">
            <AdminEmails embedded />
          </TabsContent>
          <TabsContent value="unsubscribes" className="mt-6">
            <UnsubscribesTab />
          </TabsContent>
          </TabsContent>
          <TabsContent value="tags" className="mt-6">
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
              <CardContent className="p-10 text-center text-muted-foreground">
                <Tags className="h-10 w-10 mx-auto mb-3 opacity-60" />
                <p className="font-medium text-foreground">Gestion des tags — bientôt disponible</p>
                <p className="text-sm mt-1">Vous pourrez bientôt segmenter vos contacts par tags personnalisés.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
