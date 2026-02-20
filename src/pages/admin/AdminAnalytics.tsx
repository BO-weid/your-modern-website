import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAdminAnalytics, type AnalyticsPeriod } from '@/hooks/useAdminAnalytics';
import { Eye, Users, Clock, TrendingDown, MousePointer, Route, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const periodOptions: { value: AnalyticsPeriod; label: string }[] = [
  { value: '7d', label: '7 jours' },
  { value: '30d', label: '30 jours' },
  { value: '90d', label: '90 jours' },
];

const formatDuration = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}m ${sec}s`;
};

const AdminAnalytics = () => {
  const [period, setPeriod] = useState<AnalyticsPeriod>('30d');
  const analytics = useAdminAnalytics(period);

  const kpis = [
    { label: 'Visiteurs uniques', value: analytics.uniqueVisitors, icon: Users, color: 'text-blue-400 bg-blue-500/10' },
    { label: 'Pages vues', value: analytics.totalPageViews, icon: Eye, color: 'text-green-400 bg-green-500/10' },
    { label: 'Temps moyen / page', value: formatDuration(analytics.avgTimeOnPage), icon: Clock, color: 'text-amber-400 bg-amber-500/10' },
    { label: 'Taux de rebond', value: `${analytics.bounceRate}%`, icon: TrendingDown, color: 'text-red-400 bg-red-500/10' },
  ];

  // Format chart data for display
  const chartData = analytics.dailyData.map(d => ({
    ...d,
    label: new Date(d.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
  }));

  return (
    <AdminLayout title="Analytics" description="Statistiques détaillées de votre site">
      {/* Period selector */}
      <div className="flex gap-2 mb-6">
        {periodOptions.map(opt => (
          <Button
            key={opt.value}
            variant={period === opt.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPeriod(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {analytics.isLoading ? (
        <div className="flex items-center justify-center h-64 text-muted-foreground">Chargement des données...</div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {kpis.map(kpi => (
              <Card key={kpi.label} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{kpi.label}</p>
                      <p className="text-2xl font-bold text-foreground mt-1">{kpi.value}</p>
                    </div>
                    <div className={`h-10 w-10 rounded-lg ${kpi.color} flex items-center justify-center`}>
                      <kpi.icon className="h-5 w-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Evolution chart */}
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] mb-8">
            <CardHeader>
              <CardTitle className="text-foreground font-serif flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Évolution du trafic
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,20%,20%)" />
                    <XAxis
                      dataKey="label"
                      stroke="hsl(220,10%,50%)"
                      tick={{ fontSize: 11 }}
                      interval={period === '7d' ? 0 : period === '30d' ? 4 : 13}
                    />
                    <YAxis stroke="hsl(220,10%,50%)" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(220,20%,12%)',
                        border: '1px solid hsl(220,20%,25%)',
                        borderRadius: '8px',
                        color: 'hsl(220,10%,90%)',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="pageViews"
                      name="Pages vues"
                      stroke="hsl(210,100%,60%)"
                      strokeWidth={2}
                      dot={period === '7d'}
                    />
                    <Line
                      type="monotone"
                      dataKey="uniqueVisitors"
                      name="Visiteurs uniques"
                      stroke="hsl(150,80%,50%)"
                      strokeWidth={2}
                      dot={period === '7d'}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground text-center py-8">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Top pages */}
            <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-foreground font-serif flex items-center gap-2">
                  <Eye className="h-5 w-5 text-primary" />
                  Pages les plus visitées
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analytics.topPages.length > 0 ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-[1fr_60px_70px_70px] gap-2 text-xs text-muted-foreground pb-2 border-b border-[hsl(220,20%,20%)]">
                      <span>Page</span>
                      <span className="text-right">Vues</span>
                      <span className="text-right">Temps moy.</span>
                      <span className="text-right">Rebond</span>
                    </div>
                    {analytics.topPages.map((page, i) => (
                      <div key={page.path} className="grid grid-cols-[1fr_60px_70px_70px] gap-2 items-center p-2 rounded-lg bg-[hsl(220,20%,18%)]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-medium text-primary bg-primary/10 h-5 w-5 rounded-full flex items-center justify-center shrink-0">
                            {i + 1}
                          </span>
                          <span className="text-sm text-foreground truncate">{page.path}</span>
                        </div>
                        <span className="text-sm text-right text-foreground">{page.views}</span>
                        <span className="text-sm text-right text-muted-foreground">{formatDuration(page.avgDuration)}</span>
                        <span className="text-sm text-right text-muted-foreground">{page.bounceRate}%</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">Aucune donnée</p>
                )}
              </CardContent>
            </Card>

            {/* Top clicks */}
            <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-foreground font-serif flex items-center gap-2">
                  <MousePointer className="h-5 w-5 text-primary" />
                  Clics et interactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analytics.topClicks.length > 0 ? (
                  <div className="space-y-2">
                    {analytics.topClicks.map((click, i) => (
                      <div key={`${click.text}-${click.page}-${i}`} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(220,20%,18%)]">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-foreground truncate font-medium">{click.text}</p>
                          <p className="text-xs text-muted-foreground truncate">{click.page}</p>
                        </div>
                        <span className="text-sm font-medium text-primary ml-3 shrink-0">{click.count}×</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">Aucune donnée de clics</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* User paths */}
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader>
              <CardTitle className="text-foreground font-serif flex items-center gap-2">
                <Route className="h-5 w-5 text-primary" />
                Parcours utilisateurs les plus fréquents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.userPaths.length > 0 ? (
                <div className="space-y-3">
                  {analytics.userPaths.map((up, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(220,20%,18%)]">
                      <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
                        {up.path.map((step, j) => (
                          <span key={j} className="flex items-center gap-1">
                            <span className="text-sm text-foreground bg-primary/10 px-2 py-0.5 rounded">{step}</span>
                            {j < up.path.length - 1 && <span className="text-muted-foreground text-xs">→</span>}
                          </span>
                        ))}
                      </div>
                      <span className="text-sm font-medium text-primary ml-3 shrink-0">{up.count}×</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  Pas encore assez de données pour afficher les parcours (il faut au moins 2 pages vues par session)
                </p>
              )}
            </CardContent>
          </Card>

          {/* Info note */}
          <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Note :</strong> Le tracking est anonyme et respecte le consentement cookies.
              Les pages admin ne sont pas trackées. Les données s'accumuleront au fil des visites sur le site public.
            </p>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminAnalytics;
