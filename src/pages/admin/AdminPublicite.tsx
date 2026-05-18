import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Megaphone, Users, TrendingUp, BarChart3, BookOpen, Circle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { useContactProfile } from '@/hooks/useContactProfile';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const AdminPubliciteInner = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [brochureFilter, setBrochureFilter] = useState<'all' | 'with' | 'without'>('all');
  const navigate = useNavigate();
  const { openContactProfile } = useContactProfile();

  // Fetch landing pages
  const { data: landingPages = [] } = useQuery({
    queryKey: ['admin-landing-pages-pub'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('landing_pages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch all ad leads (interactions from landing pages)
  const { data: adLeads = [] } = useQuery({
    queryKey: ['ad-leads'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          *,
          contact:contacts(id, first_name, last_name, email, phone)
        `)
        .like('form_source', 'landing_page_%')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch all brochure download interactions (paginated) → used to flag ad leads
  const { data: brochureContactIds = new Set<string>() } = useQuery({
    queryKey: ['ad-leads-brochure-ids'],
    queryFn: async () => {
      const ids = new Set<string>();
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from('interactions')
          .select('contact_id')
          .eq('interaction_type', 'brochure')
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        data.forEach((r: any) => r.contact_id && ids.add(r.contact_id));
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return ids;
    },
  });

  const hasBrochure = (lead: any) =>
    !!lead.contact?.id && brochureContactIds.has(lead.contact.id);

  // Group leads by landing page slug
  const leadsBySlug = useMemo(() => {
    const map: Record<string, any[]> = {};
    adLeads.forEach((lead: any) => {
      const slug = lead.form_source?.replace('landing_page_', '') || 'unknown';
      if (!map[slug]) map[slug] = [];
      map[slug].push(lead);
    });
    return map;
  }, [adLeads]);

  // Filter leads (search + brochure filter)
  const filteredLeads = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return adLeads.filter((lead: any) => {
      const contact = lead.contact;
      const matchesSearch = !term || (
        contact?.first_name?.toLowerCase().includes(term) ||
        contact?.last_name?.toLowerCase().includes(term) ||
        contact?.email?.toLowerCase().includes(term) ||
        lead.form_source?.toLowerCase().includes(term)
      );
      const has = hasBrochure(lead);
      const matchesBrochure =
        brochureFilter === 'all' ||
        (brochureFilter === 'with' && has) ||
        (brochureFilter === 'without' && !has);
      return matchesSearch && matchesBrochure;
    });
  }, [adLeads, searchTerm, brochureFilter, brochureContactIds]);

  const withBrochureCount = useMemo(
    () => adLeads.filter((l: any) => hasBrochure(l)).length,
    [adLeads, brochureContactIds]
  );

  return (
    <>
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Megaphone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{landingPages.length}</p>
                <p className="text-sm text-muted-foreground">Campagnes</p>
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
                <p className="text-2xl font-bold text-foreground">{adLeads.length}</p>
                <p className="text-sm text-muted-foreground">Total leads pub</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {landingPages.filter(p => p.status === 'published').length}
                </p>
                <p className="text-sm text-muted-foreground">Campagnes actives</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns summary */}
      <h2 className="text-lg font-serif font-semibold text-foreground mb-3">Par campagne</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {landingPages.map((page) => {
          const slugLeads = leadsBySlug[page.slug] || [];
          return (
            <Card key={page.id} className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => navigate(`/admin/landing-pages/${page.id}/stats`)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-foreground truncate">{page.title}</h3>
                  <Badge variant={page.status === 'published' ? 'default' : 'secondary'} className="text-xs ml-2 shrink-0">
                    {page.status === 'published' ? 'Active' : 'Brouillon'}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-3">/lp/{page.slug}</p>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-foreground font-semibold">{slugLeads.length} leads</span>
                  <Button variant="ghost" size="sm" className="ml-auto">
                    <BarChart3 className="h-4 w-4 mr-1" /> Stats
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* All ad leads */}
      <h2 className="text-lg font-serif font-semibold text-foreground mb-3">Tous les leads publicitaires</h2>
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={brochureFilter} onValueChange={(v) => setBrochureFilter(v as any)}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="Brochure" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous ({adLeads.length})</SelectItem>
            <SelectItem value="with">Avec brochure ({withBrochureCount})</SelectItem>
            <SelectItem value="without">Sans brochure ({adLeads.length - withBrochureCount})</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-card border-border">
        <CardContent className="p-0">
          {filteredLeads.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">Aucun lead publicitaire</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Campagne</TableHead>
                  <TableHead>Brochure</TableHead>
                  <TableHead>Source UTM</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.map((lead: any) => {
                  const has = hasBrochure(lead);
                  return (
                  <TableRow key={lead.id} className="cursor-pointer" onClick={() => lead.contact && openContactProfile(lead.contact)}>
                    <TableCell className="font-medium">
                      {lead.contact?.first_name} {lead.contact?.last_name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{lead.contact?.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                        {lead.form_source?.replace('landing_page_', '')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {has ? (
                        <Badge variant="outline" className="text-xs bg-green-500/10 text-green-400 border-green-500/30 gap-1">
                          <BookOpen className="h-3 w-3" /> Téléchargée
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs bg-muted/30 text-muted-foreground border-border gap-1">
                          <Circle className="h-3 w-3" /> Sans brochure
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {lead.utm_source || 'direct'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(lead.created_at), 'dd MMM yyyy HH:mm', { locale: fr })}
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
};

const AdminPublicite = () => (
  <AdminLayout title="Publicité" description="Leads issus des campagnes publicitaires">
    <AdminPubliciteInner />
  </AdminLayout>
);

export default AdminPublicite;
