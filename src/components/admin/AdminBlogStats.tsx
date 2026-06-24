import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, TrendingUp, FileText } from 'lucide-react';

interface Ranking {
  slug: string;
  title: string | null;
  views: number;
}

const useRankings = (days: number | null) =>
  useQuery({
    queryKey: ['blog-rankings', days],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('blog_view_rankings', {
        days,
        max_rows: 20,
      });
      if (error) throw error;
      return (data ?? []) as Ranking[];
    },
  });

const RankingTable = ({ rows }: { rows: Ranking[] }) => {
  if (!rows.length) {
    return (
      <p className="p-6 text-sm text-muted-foreground">
        Aucune donnée de vues pour l'instant. Les statistiques apparaîtront une fois la
        synchronisation Google Analytics effectuée.
      </p>
    );
  }
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-[hsl(220,20%,20%)]">
          <TableHead className="w-10">#</TableHead>
          <TableHead>Article</TableHead>
          <TableHead className="text-right">Vues</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r, i) => (
          <TableRow key={r.slug} className="border-[hsl(220,20%,20%)]">
            <TableCell className="text-muted-foreground">{i + 1}</TableCell>
            <TableCell>
              <a
                href={`/blog/${r.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary transition-colors"
              >
                {r.title || `/blog/${r.slug}`}
              </a>
              <div className="text-xs text-muted-foreground truncate">/blog/{r.slug}</div>
            </TableCell>
            <TableCell className="text-right font-medium text-foreground">
              {r.views.toLocaleString('fr-FR')}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

const Kpi = ({ icon: Icon, label, value }: { icon: typeof Eye; label: string; value: string }) => (
  <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
    <CardContent className="p-4 flex items-center gap-3">
      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <div className="text-2xl font-semibold text-foreground">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </CardContent>
  </Card>
);

const AdminBlogStats = () => {
  const allTime = useRankings(null);
  const week = useRankings(7);

  const totalAllTime = (allTime.data ?? []).reduce((s, r) => s + r.views, 0);
  const totalWeek = (week.data ?? []).reduce((s, r) => s + r.views, 0);

  const { data: publishedCount } = useQuery({
    queryKey: ['blog-published-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('blog_posts')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'published');
      if (error) throw error;
      return count ?? 0;
    },
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Kpi icon={Eye} label="Vues cumulées (top 20)" value={totalAllTime.toLocaleString('fr-FR')} />
        <Kpi icon={TrendingUp} label="Vues sur 7 jours (top 20)" value={totalWeek.toLocaleString('fr-FR')} />
        <Kpi icon={FileText} label="Articles publiés" value={(publishedCount ?? 0).toLocaleString('fr-FR')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif text-lg">Les plus consultés — de tous les temps</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {allTime.isLoading ? (
              <p className="p-6 text-sm text-muted-foreground">Chargement…</p>
            ) : (
              <RankingTable rows={allTime.data ?? []} />
            )}
          </CardContent>
        </Card>

        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif text-lg">Les plus consultés — cette semaine</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {week.isLoading ? (
              <p className="p-6 text-sm text-muted-foreground">Chargement…</p>
            ) : (
              <RankingTable rows={week.data ?? []} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminBlogStats;
