import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Eye, MousePointer, Clock, TrendingUp, Calendar } from 'lucide-react';

const AdminAnalytics = () => {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const [weeklyEvents, monthlyEvents, topPages] = await Promise.all([
        supabase
          .from('analytics_events')
          .select('*')
          .gte('created_at', weekAgo.toISOString()),
        supabase
          .from('analytics_events')
          .select('*')
          .gte('created_at', monthAgo.toISOString()),
        supabase
          .from('analytics_events')
          .select('page_path')
          .not('page_path', 'is', null),
      ]);

      // Group top pages
      const pageCount: Record<string, number> = {};
      topPages.data?.forEach((event: any) => {
        if (event.page_path) {
          pageCount[event.page_path] = (pageCount[event.page_path] || 0) + 1;
        }
      });
      const topPagesArray = Object.entries(pageCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      // Group by day for weekly chart
      const dailyViews: Record<string, number> = {};
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        dailyViews[dateStr] = 0;
      }
      weeklyEvents.data?.forEach((event: any) => {
        const dateStr = event.created_at.split('T')[0];
        if (dailyViews[dateStr] !== undefined) {
          dailyViews[dateStr]++;
        }
      });

      return {
        weeklyTotal: weeklyEvents.data?.length || 0,
        monthlyTotal: monthlyEvents.data?.length || 0,
        topPages: topPagesArray,
        dailyViews: Object.entries(dailyViews).map(([date, count]) => ({ date, count })),
      };
    },
  });

  const statCards = [
    { name: 'Vues cette semaine', value: analytics?.weeklyTotal || 0, icon: Eye, color: 'bg-blue-500/10 text-blue-400' },
    { name: 'Vues ce mois', value: analytics?.monthlyTotal || 0, icon: TrendingUp, color: 'bg-green-500/10 text-green-400' },
  ];

  return (
    <AdminLayout title="Analytics" description="Statistiques de votre site">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.name} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.name}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly chart */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Vues par jour (7 derniers jours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground">Chargement...</div>
            ) : analytics?.dailyViews && analytics.dailyViews.length > 0 ? (
              <div className="space-y-3">
                {analytics.dailyViews.map((day) => {
                  const maxCount = Math.max(...analytics.dailyViews.map(d => d.count), 1);
                  const percentage = (day.count / maxCount) * 100;
                  const dateObj = new Date(day.date);
                  const dayName = dateObj.toLocaleDateString('fr-FR', { weekday: 'short' });
                  
                  return (
                    <div key={day.date} className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground w-12">{dayName}</span>
                      <div className="flex-1 h-6 bg-[hsl(220,20%,18%)] rounded overflow-hidden">
                        <div 
                          className="h-full bg-primary/60 rounded transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground w-8 text-right">{day.count}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">Aucune donnée disponible</p>
            )}
          </CardContent>
        </Card>

        {/* Top pages */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <MousePointer className="h-5 w-5 text-primary" />
              Pages les plus visitées
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground">Chargement...</div>
            ) : analytics?.topPages && analytics.topPages.length > 0 ? (
              <div className="space-y-2">
                {analytics.topPages.map(([path, count], index) => (
                  <div key={path} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(220,20%,18%)]">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-primary bg-primary/10 h-6 w-6 rounded-full flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="text-sm text-foreground truncate max-w-[200px]">{path}</span>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">{count} vues</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">Aucune donnée disponible</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Info note */}
      <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">Note :</strong> Les analytics sont collectées automatiquement lorsque les visiteurs naviguent sur votre site. 
          Pour suivre les visites, vous pouvez ajouter un script de tracking sur vos pages publiques.
        </p>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;
