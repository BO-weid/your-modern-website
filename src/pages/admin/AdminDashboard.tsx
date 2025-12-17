import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, GraduationCap, Eye, UserPlus, Calendar, TrendingUp, Briefcase, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const AdminDashboard = () => {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

      const [postsRes, contactsRes, candidaturesRes, hrRes, eventsThisWeek, eventsLastWeek] = await Promise.all([
        supabase.from('blog_posts').select('id', { count: 'exact', head: true }),
        supabase.from('contacts').select('id', { count: 'exact', head: true }),
        supabase.from('candidatures').select('id', { count: 'exact', head: true }),
        supabase.from('hr_applications').select('id', { count: 'exact', head: true }),
        supabase.from('analytics_events').select('id', { count: 'exact', head: true }).gte('created_at', weekAgo.toISOString()),
        supabase.from('analytics_events').select('id', { count: 'exact', head: true }).gte('created_at', twoWeeksAgo.toISOString()).lt('created_at', weekAgo.toISOString()),
      ]);

      const weeklyViews = eventsThisWeek.count || 0;
      const lastWeekViews = eventsLastWeek.count || 0;
      const viewsTrend = lastWeekViews > 0 ? ((weeklyViews - lastWeekViews) / lastWeekViews * 100).toFixed(0) : 0;
      
      return {
        posts: postsRes.count || 0,
        contacts: contactsRes.count || 0,
        candidatures: candidaturesRes.count || 0,
        hrApplications: hrRes.count || 0,
        weeklyViews,
        viewsTrend: Number(viewsTrend),
      };
    },
  });

  const { data: recentContacts } = useQuery({
    queryKey: ['recent-contacts'],
    queryFn: async () => {
      const { data } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      return data || [];
    },
  });

  const { data: candidaturesByStatus } = useQuery({
    queryKey: ['candidatures-by-status'],
    queryFn: async () => {
      const { data } = await supabase
        .from('candidatures')
        .select('status');
      
      const counts: Record<string, number> = {
        en_cours: 0,
        complete: 0,
        entretien: 0,
        acceptee: 0,
        refusee: 0,
      };
      
      data?.forEach(c => {
        if (c.status && counts[c.status] !== undefined) {
          counts[c.status]++;
        }
      });
      
      return counts;
    },
  });

  const { data: recentInteractions } = useQuery({
    queryKey: ['recent-interactions'],
    queryFn: async () => {
      const { data } = await supabase
        .from('interactions')
        .select(`
          *,
          contacts (first_name, last_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(8);
      return data || [];
    },
  });

  const statCards = [
    { name: 'Contacts', value: stats?.contacts || 0, icon: Users, color: 'bg-green-500/10 text-green-400', href: '/admin/contacts' },
    { name: 'Candidatures', value: stats?.candidatures || 0, icon: GraduationCap, color: 'bg-purple-500/10 text-purple-400', href: '/admin/candidatures' },
    { name: 'Recrutement', value: stats?.hrApplications || 0, icon: Briefcase, color: 'bg-blue-500/10 text-blue-400', href: '/admin/recrutement' },
    { 
      name: 'Vues (7j)', 
      value: stats?.weeklyViews || 0, 
      icon: Eye, 
      color: 'bg-orange-500/10 text-orange-400',
      trend: stats?.viewsTrend,
      href: '/admin/analytics'
    },
  ];

  const interactionTypeLabels: Record<string, string> = {
    jpo: 'JPO',
    candidature: 'Candidature',
    contact: 'Contact',
    brochure: 'Brochure',
    assister_cours: 'Assister cours',
    candidature_rh: 'Candidature RH',
  };

  return (
    <AdminLayout title="Dashboard" description="Vue d'ensemble de votre activité">
      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <Link key={stat.name} to={stat.href}>
            <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.name}</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                      {stat.trend !== undefined && stat.trend !== 0 && (
                        <span className={`flex items-center text-xs ${stat.trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {stat.trend > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {Math.abs(stat.trend)}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={`h-12 w-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Candidatures Pipeline */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Pipeline Candidatures
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { key: 'en_cours', label: 'En cours', color: 'bg-yellow-500' },
                { key: 'complete', label: 'Complète', color: 'bg-blue-500' },
                { key: 'entretien', label: 'Entretien', color: 'bg-purple-500' },
                { key: 'acceptee', label: 'Acceptée', color: 'bg-green-500' },
                { key: 'refusee', label: 'Refusée', color: 'bg-red-500' },
              ].map(status => {
                const count = candidaturesByStatus?.[status.key] || 0;
                const total = Object.values(candidaturesByStatus || {}).reduce((a, b) => a + b, 0) || 1;
                const percentage = Math.round((count / total) * 100);
                
                return (
                  <div key={status.key} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{status.label}</span>
                      <span className="text-foreground font-medium">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[hsl(220,20%,20%)]">
                      <div 
                        className={`h-full rounded-full ${status.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <Link 
              to="/admin/candidatures"
              className="block mt-4 text-sm text-primary hover:underline"
            >
              Voir toutes les candidatures →
            </Link>
          </CardContent>
        </Card>

        {/* Recent contacts */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Derniers contacts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentContacts && recentContacts.length > 0 ? (
              <div className="space-y-3">
                {recentContacts.map((contact: any) => (
                  <div key={contact.id} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(220,20%,18%)]">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground truncate">{contact.first_name} {contact.last_name}</p>
                      <p className="text-sm text-muted-foreground truncate">{contact.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                      contact.status === 'new' ? 'bg-green-500/10 text-green-400' :
                      contact.status === 'contacted' ? 'bg-blue-500/10 text-blue-400' :
                      'bg-gray-500/10 text-gray-400'
                    }`}>
                      {contact.status === 'new' ? 'Nouveau' : 
                       contact.status === 'contacted' ? 'Contacté' : contact.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">Aucun contact pour le moment</p>
            )}
            <Link 
              to="/admin/contacts"
              className="block mt-4 text-sm text-primary hover:underline"
            >
              Voir tous les contacts →
            </Link>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Activité récente
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentInteractions && recentInteractions.length > 0 ? (
              <div className="space-y-3">
                {recentInteractions.map((interaction: any) => (
                  <div key={interaction.id} className="flex items-start gap-3 p-3 rounded-lg bg-[hsl(220,20%,18%)]">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">
                          {interaction.contacts?.first_name} {interaction.contacts?.last_name}
                        </span>
                        {' '}
                        <span className="text-muted-foreground">
                          - {interactionTypeLabels[interaction.interaction_type] || interaction.interaction_type}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(new Date(interaction.created_at), "d MMM 'à' HH:mm", { locale: fr })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">Aucune activité récente</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] mt-6">
        <CardHeader>
          <CardTitle className="text-foreground font-serif">Actions rapides</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link 
            to="/admin/blog" 
            className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors"
          >
            <FileText className="h-5 w-5 text-blue-400" />
            <span className="font-medium text-foreground">Nouvel article</span>
          </Link>
          <Link 
            to="/admin/candidatures" 
            className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors"
          >
            <GraduationCap className="h-5 w-5 text-purple-400" />
            <span className="font-medium text-foreground">Candidatures</span>
          </Link>
          <Link 
            to="/admin/portes-ouvertes" 
            className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors"
          >
            <Calendar className="h-5 w-5 text-orange-400" />
            <span className="font-medium text-foreground">JPO</span>
          </Link>
          <Link 
            to="/admin/import" 
            className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors"
          >
            <Users className="h-5 w-5 text-green-400" />
            <span className="font-medium text-foreground">Import CSV</span>
          </Link>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminDashboard;
