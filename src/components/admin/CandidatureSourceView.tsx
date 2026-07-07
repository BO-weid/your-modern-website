import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Search, Eye, BookOpen, DoorOpen, Globe, Users, ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useContactProfile } from '@/hooks/useContactProfile';

const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'weid-school-talents': 'WeiD School Talents',
  'school-talents': 'WeiD School Talents',
  'prepa-scientifique': 'Prépa Scientifique',
};

const statusLabels: Record<string, { label: string; color: string }> = {
  'en_cours': { label: 'En cours', color: 'bg-amber-500/10 text-amber-400' },
  'complete': { label: 'Complet', color: 'bg-blue-500/10 text-blue-400' },
  'en_review': { label: 'En review', color: 'bg-purple-500/10 text-purple-400' },
  'entretien_planifie': { label: 'Entretien planifié', color: 'bg-cyan-500/10 text-cyan-400' },
  'entretien_passe': { label: 'Entretien passé', color: 'bg-indigo-500/10 text-indigo-400' },
  'accepte': { label: 'Accepté', color: 'bg-green-500/10 text-green-400' },
  'refuse': { label: 'Refusé', color: 'bg-red-500/10 text-red-400' },
  'inscrit': { label: 'Inscrit', color: 'bg-emerald-500/10 text-emerald-400' },
  'admissible': { label: 'Admissible', color: 'bg-teal-500/10 text-teal-400' },
  'liste_attente': { label: "Liste d'attente", color: 'bg-orange-500/10 text-orange-400' },
  'abandonne': { label: 'Abandonné', color: 'bg-gray-600/20 text-gray-300' },
};

const sourceConfig: Record<string, { label: string; icon: any; color: string }> = {
  'brochure': { label: 'Brochure', icon: BookOpen, color: 'bg-blue-500/10 text-blue-400' },
  'jpo': { label: 'JPO', icon: DoorOpen, color: 'bg-amber-500/10 text-amber-400' },
  'direct': { label: 'Direct', icon: Globe, color: 'bg-gray-500/10 text-gray-400' },
  'stage': { label: 'Stage', icon: Users, color: 'bg-purple-500/10 text-purple-400' },
  'referral': { label: 'Parrainage', icon: Users, color: 'bg-green-500/10 text-green-400' },
};

// JPO dates for attribution
const jpoDates = [
  { value: '2025-11-29', label: '29 novembre 2025' },
  { value: '2026-01-10', label: '10 janvier 2026' },
  { value: '2026-03-14', label: '14 mars 2026' },
  { value: '2026-05-30', label: '30 mai 2026' },
];

interface CandidatureSourceViewProps {
  onContactClick?: (contact: any) => void;
}

const CandidatureSourceView = ({ onContactClick }: CandidatureSourceViewProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSource, setFilterSource] = useState<string>('all');
  const [filterJpoDate, setFilterJpoDate] = useState<string>('all');
  const { openContactProfile } = useContactProfile();

  const handleContactClick = (contact: any) => {
    openContactProfile(contact);
    onContactClick?.(contact);
  };

  // Fetch candidatures with contact data
  const { data: candidatures, isLoading } = useQuery({
    queryKey: ['candidatures-with-source'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          *,
          contact:contacts(*)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch all interactions to determine source
  const { data: interactions } = useQuery({
    queryKey: ['all-interactions-for-source'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Calculate source for each candidature
  const candidaturesWithSource = useMemo(() => {
    if (!candidatures || !interactions) return [];

    return candidatures.map(candidature => {
      const contactId = candidature.contact_id;
      const contactInteractions = interactions.filter(i => i.contact_id === contactId);
      
      // Determine source based on first interaction type
      let source = candidature.source_type || 'direct';
      let sourceJpoDate: string | null = null;
      
      if (!candidature.source_type && contactInteractions.length > 0) {
        const firstInteraction = contactInteractions[0];
        if (firstInteraction.interaction_type === 'brochure') {
          source = 'brochure';
        } else if (firstInteraction.interaction_type === 'jpo' || 
                   firstInteraction.event_type?.toLowerCase().includes('jpo')) {
          source = 'jpo';
          sourceJpoDate = firstInteraction.event_date?.split('T')[0] || null;
        } else if (firstInteraction.interaction_type === 'stage') {
          source = 'stage';
        }
      }

      // Find the last JPO interaction before candidature
      const jpoInteraction = contactInteractions.find(i => 
        (i.interaction_type === 'jpo' || i.event_type?.toLowerCase().includes('jpo')) &&
        new Date(i.created_at) < new Date(candidature.created_at)
      );
      if (jpoInteraction) {
        sourceJpoDate = jpoInteraction.event_date?.split('T')[0] || null;
      }

      return {
        ...candidature,
        derivedSource: source,
        sourceJpoDate,
      };
    });
  }, [candidatures, interactions]);

  // Filter candidatures
  const filteredCandidatures = candidaturesWithSource.filter(c => {
    const contact = c.contact as any;
    const matchesSearch = 
      contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSource = filterSource === 'all' || c.derivedSource === filterSource;
    const matchesJpoDate = filterJpoDate === 'all' || c.sourceJpoDate === filterJpoDate;
    
    return matchesSearch && matchesSource && matchesJpoDate;
  });

  // Stats
  const stats = useMemo(() => {
    const bySource = candidaturesWithSource.reduce((acc, c) => {
      acc[c.derivedSource] = (acc[c.derivedSource] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byJpoDate = candidaturesWithSource
      .filter(c => c.derivedSource === 'jpo' && c.sourceJpoDate)
      .reduce((acc, c) => {
        acc[c.sourceJpoDate!] = (acc[c.sourceJpoDate!] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    return {
      total: candidaturesWithSource.length,
      bySource,
      byJpoDate,
    };
  }, [candidaturesWithSource]);

  return (
    <div className="space-y-4">
      {/* Source Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total candidatures</p>
          </CardContent>
        </Card>
        {Object.entries(sourceConfig).map(([key, config]) => {
          const Icon = config.icon;
          return (
            <Card key={key} className={cn("border", config.color.replace('text-', 'border-').replace('/10', '/30'))}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <p className="text-2xl font-bold">{stats.bySource[key] || 0}</p>
                </div>
                <p className="text-xs opacity-70">{config.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* JPO Attribution Stats */}
      {Object.keys(stats.byJpoDate).length > 0 && (
        <Card className="bg-amber-500/5 border-amber-500/20">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-amber-400 mb-3 flex items-center gap-2">
              <DoorOpen className="h-4 w-4" />
              Candidatures par JPO
            </p>
            <div className="flex flex-wrap gap-3">
              {jpoDates.map(date => {
                const count = stats.byJpoDate[date.value] || 0;
                if (count === 0) return null;
                return (
                  <div key={date.value} className="flex items-center gap-2 bg-amber-500/10 rounded-lg px-3 py-2">
                    <span className="text-sm text-amber-400">{date.label}</span>
                    <ArrowRight className="h-3 w-3 text-amber-400/50" />
                    <span className="text-lg font-bold text-amber-400">{count}</span>
                    <span className="text-xs text-amber-400/70">candidatures</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>
        <Select value={filterSource} onValueChange={setFilterSource}>
          <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Source" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes sources</SelectItem>
            {Object.entries(sourceConfig).map(([value, config]) => (
              <SelectItem key={value} value={value}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterJpoDate} onValueChange={setFilterJpoDate}>
          <SelectTrigger className="w-full sm:w-48 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="JPO" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes JPO</SelectItem>
            {jpoDates.map(date => (
              <SelectItem key={date.value} value={date.value}>{date.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                <TableHead className="text-muted-foreground">Contact</TableHead>
                <TableHead className="text-muted-foreground">Programme</TableHead>
                <TableHead className="text-muted-foreground">Source</TableHead>
                <TableHead className="text-muted-foreground">Statut</TableHead>
                <TableHead className="text-muted-foreground">Date candidature</TableHead>
                <TableHead className="text-muted-foreground"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredCandidatures && filteredCandidatures.length > 0 ? (
                filteredCandidatures.map((candidature: any) => {
                  const contact = candidature.contact;
                  const source = sourceConfig[candidature.derivedSource] || sourceConfig.direct;
                  const SourceIcon = source.icon;
                  const status = statusLabels[candidature.status] || { label: candidature.status, color: 'bg-gray-500/10 text-gray-400' };

                  return (
                    <TableRow 
                      key={candidature.id} 
                      className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                      onClick={() => contact && handleContactClick(contact)}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">
                            {contact?.first_name} {contact?.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {contact?.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {programLabels[candidature.program] || candidature.program}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className={cn("text-xs", source.color)}>
                            <SourceIcon className="h-3 w-3 mr-1" />
                            {source.label}
                          </Badge>
                          {candidature.sourceJpoDate && (
                            <span className="text-[10px] text-muted-foreground">
                              {jpoDates.find(d => d.value === candidature.sourceJpoDate)?.label || candidature.sourceJpoDate}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("text-xs", status.color)}>
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(candidature.created_at), 'dd MMM yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell>
                        <Button size="icon" variant="ghost">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Aucune candidature
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default CandidatureSourceView;
