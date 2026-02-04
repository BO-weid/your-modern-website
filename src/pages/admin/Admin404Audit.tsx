import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  AlertTriangle, 
  Search, 
  ExternalLink,
  TrendingUp,
  TrendingDown,
  Link2,
  Globe,
  Clock,
  RefreshCw
} from 'lucide-react';
import { formatDistanceToNow, subDays, isAfter } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Error404Event {
  id: string;
  page_path: string | null;
  referrer: string | null;
  created_at: string;
  metadata: {
    full_url?: string;
    search?: string;
    hash?: string;
  } | null;
}

interface GroupedError {
  page_path: string;
  count: number;
  last_occurrence: string;
  referrers: string[];
  first_referrer: string | null;
}

const Admin404Audit = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'7' | '30' | 'all'>('30');
  const [minOccurrences, setMinOccurrences] = useState<number>(1);

  const { data: errors404, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['404-errors', periodFilter],
    queryFn: async () => {
      let query = supabase
        .from('analytics_events')
        .select('id, page_path, referrer, created_at, metadata')
        .eq('event_type', '404')
        .order('created_at', { ascending: false });

      if (periodFilter !== 'all') {
        const daysAgo = parseInt(periodFilter);
        const dateLimit = subDays(new Date(), daysAgo).toISOString();
        query = query.gte('created_at', dateLimit);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Error404Event[];
    },
  });

  // Group errors by page_path
  const groupedErrors = useMemo(() => {
    if (!errors404) return [];

    const grouped = errors404.reduce<Record<string, GroupedError>>((acc, event) => {
      const path = event.page_path || 'unknown';
      
      if (!acc[path]) {
        acc[path] = {
          page_path: path,
          count: 0,
          last_occurrence: event.created_at,
          referrers: [],
          first_referrer: null,
        };
      }
      
      acc[path].count++;
      
      // Track referrers
      if (event.referrer && !acc[path].referrers.includes(event.referrer)) {
        acc[path].referrers.push(event.referrer);
      }
      
      // Keep the most common referrer
      if (!acc[path].first_referrer && event.referrer) {
        acc[path].first_referrer = event.referrer;
      }
      
      return acc;
    }, {});

    return Object.values(grouped)
      .filter(err => err.count >= minOccurrences)
      .filter(err => 
        searchQuery === '' || 
        err.page_path.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (err.first_referrer?.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .sort((a, b) => b.count - a.count);
  }, [errors404, minOccurrences, searchQuery]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!errors404) return { total: 0, unique: 0, trend: 0, topReferrers: 0 };

    const total = errors404.length;
    const unique = new Set(errors404.map(e => e.page_path)).size;
    
    // Calculate trend (compare last 7 days vs previous 7 days)
    const now = new Date();
    const sevenDaysAgo = subDays(now, 7);
    const fourteenDaysAgo = subDays(now, 14);
    
    const lastWeek = errors404.filter(e => isAfter(new Date(e.created_at), sevenDaysAgo)).length;
    const previousWeek = errors404.filter(e => 
      isAfter(new Date(e.created_at), fourteenDaysAgo) && 
      !isAfter(new Date(e.created_at), sevenDaysAgo)
    ).length;
    
    const trend = previousWeek > 0 
      ? Math.round(((lastWeek - previousWeek) / previousWeek) * 100)
      : lastWeek > 0 ? 100 : 0;
    
    // Count unique referrers
    const topReferrers = new Set(errors404.map(e => e.referrer).filter(Boolean)).size;

    return { total, unique, trend, topReferrers, lastWeek };
  }, [errors404]);

  const extractDomain = (url: string | null): string => {
    if (!url) return '-';
    try {
      const domain = new URL(url).hostname;
      return domain.replace('www.', '');
    } catch {
      // If it's a relative path
      if (url.startsWith('/')) return 'interne';
      return url;
    }
  };

  return (
    <AdminLayout 
      title="Audit Erreurs 404" 
      description="Identifiez les liens cassés pour améliorer l'expérience utilisateur"
    >
      <div className="space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Total erreurs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {periodFilter === 'all' ? 'Toutes périodes' : `${periodFilter} derniers jours`}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Link2 className="h-4 w-4 text-blue-500" />
                URLs uniques
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.unique}</div>
              <p className="text-xs text-muted-foreground mt-1">Pages distinctes en erreur</p>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                {stats.trend >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-red-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-green-500" />
                )}
                Tendance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${stats.trend >= 0 ? 'text-red-400' : 'text-green-400'}`}>
                {stats.trend >= 0 ? '+' : ''}{stats.trend}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">vs semaine précédente</p>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Globe className="h-4 w-4 text-purple-500" />
                Sources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.topReferrers}</div>
              <p className="text-xs text-muted-foreground mt-1">Referrers distincts</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une URL ou un referrer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]"
                />
              </div>
              
              <Select value={periodFilter} onValueChange={(v) => setPeriodFilter(v as '7' | '30' | 'all')}>
                <SelectTrigger className="w-[180px] bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
                  <SelectValue placeholder="Période" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 derniers jours</SelectItem>
                  <SelectItem value="30">30 derniers jours</SelectItem>
                  <SelectItem value="all">Toutes périodes</SelectItem>
                </SelectContent>
              </Select>

              <Select value={minOccurrences.toString()} onValueChange={(v) => setMinOccurrences(parseInt(v))}>
                <SelectTrigger className="w-[180px] bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
                  <SelectValue placeholder="Min. occurrences" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Min. 1 occurrence</SelectItem>
                  <SelectItem value="2">Min. 2 occurrences</SelectItem>
                  <SelectItem value="5">Min. 5 occurrences</SelectItem>
                  <SelectItem value="10">Min. 10 occurrences</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                variant="outline" 
                onClick={() => refetch()}
                disabled={isRefetching}
                className="border-[hsl(220,20%,20%)]"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
                Actualiser
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Errors Table */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              URLs en erreur 404
              <Badge variant="secondary" className="ml-2">
                {groupedErrors.length} URLs
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : groupedErrors.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune erreur 404 trouvée</p>
                <p className="text-sm mt-1">
                  {periodFilter !== 'all' 
                    ? `Essayez d'étendre la période de recherche`
                    : `Les erreurs 404 seront enregistrées automatiquement`}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                      <TableHead className="text-muted-foreground">URL demandée</TableHead>
                      <TableHead className="text-muted-foreground text-center w-24">Hits</TableHead>
                      <TableHead className="text-muted-foreground w-40">Dernier accès</TableHead>
                      <TableHead className="text-muted-foreground">Referrer</TableHead>
                      <TableHead className="text-muted-foreground w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {groupedErrors.map((error) => (
                      <TableRow 
                        key={error.page_path} 
                        className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,16%)]"
                      >
                        <TableCell className="font-mono text-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-red-400 truncate max-w-[300px]" title={error.page_path}>
                              {error.page_path}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge 
                            variant={error.count >= 10 ? "destructive" : error.count >= 5 ? "secondary" : "outline"}
                            className="min-w-[40px]"
                          >
                            {error.count}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDistanceToNow(new Date(error.last_occurrence), { 
                              addSuffix: true, 
                              locale: fr 
                            })}
                          </div>
                        </TableCell>
                        <TableCell>
                          {error.first_referrer ? (
                            <div className="flex items-center gap-1.5">
                              {error.first_referrer.startsWith('/') ? (
                                <Badge variant="outline" className="text-xs">
                                  interne
                                </Badge>
                              ) : (
                                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                              )}
                              <span className="text-sm text-muted-foreground truncate max-w-[200px]" title={error.first_referrer}>
                                {extractDomain(error.first_referrer)}
                              </span>
                              {error.referrers.length > 1 && (
                                <Badge variant="secondary" className="text-xs ml-1">
                                  +{error.referrers.length - 1}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-8 px-2 text-muted-foreground hover:text-foreground"
                          >
                            <a 
                              href={error.page_path} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              title="Tester l'URL"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Help text */}
        <p className="text-sm text-muted-foreground text-center">
          💡 Les erreurs 404 sont enregistrées automatiquement à chaque visite sur une page inexistante.
          Utilisez ces données pour identifier les liens cassés et créer des redirections.
        </p>
      </div>
    </AdminLayout>
  );
};

export default Admin404Audit;
