import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, GraduationCap, TrendingUp, Eye, UserPlus, Calendar } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const AdminDashboard = () => {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [postsRes, contactsRes, formationsRes, eventsRes] = await Promise.all([
        supabase.from('blog_posts').select('id', { count: 'exact', head: true }),
        supabase.from('contacts').select('id', { count: 'exact', head: true }),
        supabase.from('formations').select('id', { count: 'exact', head: true }),
        supabase.from('analytics_events').select('id', { count: 'exact', head: true }).gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
      ]);
      
      return {
        posts: postsRes.count || 0,
        contacts: contactsRes.count || 0,
        formations: formationsRes.count || 0,
        weeklyViews: eventsRes.count || 0,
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

  const statCards = [
    { name: 'Articles publiés', value: stats?.posts || 0, icon: FileText, color: 'bg-blue-500/10 text-blue-400' },
    { name: 'Contacts', value: stats?.contacts || 0, icon: Users, color: 'bg-green-500/10 text-green-400' },
    { name: 'Formations', value: stats?.formations || 0, icon: GraduationCap, color: 'bg-purple-500/10 text-purple-400' },
    { name: 'Vues (7j)', value: stats?.weeklyViews || 0, icon: Eye, color: 'bg-orange-500/10 text-orange-400' },
  ];

  return (
    <AdminLayout title="Dashboard" description="Vue d'ensemble de votre activité">
      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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
              <div className="space-y-4">
                {recentContacts.map((contact: any) => (
                  <div key={contact.id} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(220,20%,18%)]">
                    <div>
                      <p className="font-medium text-foreground">{contact.first_name} {contact.last_name}</p>
                      <p className="text-sm text-muted-foreground">{contact.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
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
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Actions rapides
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <a 
              href="/admin/blog" 
              className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors"
            >
              <FileText className="h-5 w-5 text-blue-400" />
              <div>
                <p className="font-medium text-foreground">Nouvel article</p>
                <p className="text-sm text-muted-foreground">Créer un article de blog</p>
              </div>
            </a>
            <a 
              href="/admin/formations" 
              className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors"
            >
              <GraduationCap className="h-5 w-5 text-purple-400" />
              <div>
                <p className="font-medium text-foreground">Gérer formations</p>
                <p className="text-sm text-muted-foreground">Ajouter ou modifier des formations</p>
              </div>
            </a>
            <a 
              href="/admin/contacts" 
              className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors"
            >
              <Users className="h-5 w-5 text-green-400" />
              <div>
                <p className="font-medium text-foreground">Voir les contacts</p>
                <p className="text-sm text-muted-foreground">Gérer votre CRM</p>
              </div>
            </a>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
