import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, GraduationCap, Calendar, TrendingUp, UserPlus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import WeeklyStatCards from '@/components/admin/dashboard/WeeklyStatCards';
import LeadsByProgram from '@/components/admin/dashboard/LeadsByProgram';
import WeeklyChart from '@/components/admin/dashboard/WeeklyChart';
import InterviewsSection from '@/components/admin/dashboard/InterviewsSection';
import CandidaturePipeline from '@/components/admin/dashboard/CandidaturePipeline';
import { useWeeklyStats, useWeeklyInterviews, useWeeklyChartData, useCandidaturePipeline } from '@/hooks/useDashboardData';
import CarreBreakdown from '@/components/admin/dashboard/CarreBreakdown';
import ChatbotThemesDonut from '@/components/admin/dashboard/ChatbotThemesDonut';

const AdminDashboard = () => {
  const { data: stats } = useWeeklyStats();
  const { data: interviews } = useWeeklyInterviews();
  const { data: chartData } = useWeeklyChartData();
  const { data: pipelineCounts } = useCandidaturePipeline();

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

  const { data: recentInteractions } = useQuery({
    queryKey: ['recent-interactions'],
    queryFn: async () => {
      const { data } = await supabase
        .from('interactions')
        .select(`*, contacts (first_name, last_name, email)`)
        .order('created_at', { ascending: false })
        .limit(8);
      return data || [];
    },
  });

  const interactionTypeLabels: Record<string, string> = {
    jpo: 'JPO',
    candidature: 'Candidature',
    contact: 'Contact',
    brochure: 'Brochure',
    assister_cours: 'Assister cours',
    candidature_rh: 'Candidature RH',
  };

  return (
    <AdminLayout title="Dashboard" description="Performance sur 15 jours glissants et funnel commercial">
      {/* Weekly stat cards */}
      {stats && (
        <WeeklyStatCards
          leads={stats.leads}
          followUps={stats.followUps}
          jpo={stats.jpo}
          candidatures={stats.candidatures}
        />
      )}

      {/* Chart + Leads by program */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2">
          {chartData && <WeeklyChart data={chartData} />}
        </div>
        {stats && <LeadsByProgram brochuresByProgram={stats.brochuresByProgram} />}
      </div>

      {/* ECG Carré / Cube breakdown */}
      <div className="mt-6">
        <CarreBreakdown />
      </div>

      {/* Pipeline + Interviews + Recent contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {pipelineCounts && <CandidaturePipeline counts={pipelineCounts} />}
        <InterviewsSection interviews={interviews || []} />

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
            <Link to="/admin/contacts" className="block mt-4 text-sm text-primary hover:underline">
              Voir tous les contacts →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Répartition des discussions chatbot par thème */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <ChatbotThemesDonut />
      </div>

      {/* Activity + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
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
                        </span>{' '}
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

        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif">Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Link to="/admin/blog" className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors">
              <FileText className="h-5 w-5 text-blue-400" />
              <span className="font-medium text-foreground">Nouvel article</span>
            </Link>
            <Link to="/admin/candidatures" className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors">
              <GraduationCap className="h-5 w-5 text-purple-400" />
              <span className="font-medium text-foreground">Candidatures</span>
            </Link>
            <Link to="/admin/portes-ouvertes" className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors">
              <Calendar className="h-5 w-5 text-orange-400" />
              <span className="font-medium text-foreground">JPO</span>
            </Link>
            <Link to="/admin/import" className="flex items-center gap-3 p-4 rounded-lg bg-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,22%)] transition-colors">
              <Users className="h-5 w-5 text-green-400" />
              <span className="font-medium text-foreground">Import CSV</span>
            </Link>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
