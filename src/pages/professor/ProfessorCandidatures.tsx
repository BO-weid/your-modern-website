import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import ProfessorLayout from '@/components/professor/ProfessorLayout';
import { useProfessorCandidatures } from '@/hooks/useProfessorCandidatures';
import { useProfessorCheck } from '@/hooks/useProfessorCheck';
import { useReviewsByCandidature } from '@/hooks/useProfessorReviews';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Loader2,
  FileText,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  MinusCircle,
  FileQuestion,
} from 'lucide-react';

const PROGRAM_LABELS: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa Scientifique',
  'school-talents': 'School Talents',
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  en_cours: { label: 'En cours', color: 'bg-yellow-500/10 text-yellow-600' },
  complete: { label: 'Complète', color: 'bg-blue-500/10 text-blue-600' },
  en_review: { label: 'En examen', color: 'bg-purple-500/10 text-purple-600' },
  accepte: { label: 'Accepté', color: 'bg-green-500/10 text-green-600' },
  refuse: { label: 'Refusé', color: 'bg-red-500/10 text-red-600' },
  en_attente: { label: 'En attente', color: 'bg-orange-500/10 text-orange-600' },
  entretien: { label: 'Entretien', color: 'bg-indigo-500/10 text-indigo-600' },
};

const VERDICT_DISPLAY: Record<string, { label: string; icon: typeof CheckCircle2; color: string }> = {
  favorable: { label: 'Favorable', icon: CheckCircle2, color: 'text-green-600' },
  reserve: { label: 'Réservé', icon: MinusCircle, color: 'text-yellow-600' },
  defavorable: { label: 'Défavorable', icon: XCircle, color: 'text-red-600' },
};

const ProfessorCandidatures = () => {
  const { professorId } = useProfessorCheck();
  const [programFilter, setProgramFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reviewFilter, setReviewFilter] = useState<string>('all');

  // Fetch professor's filieres
  const { data: filieres } = useQuery({
    queryKey: ['my-filieres', professorId],
    queryFn: async () => {
      if (!professorId) return [];
      const { data, error } = await supabase
        .from('professor_filieres')
        .select('program')
        .eq('professor_id', professorId);
      if (error) throw error;
      return data?.map(f => f.program) ?? [];
    },
    enabled: !!professorId,
  });

  const { data: candidatures, isLoading } = useProfessorCandidatures(
    programFilter !== 'all' ? programFilter : undefined
  );

  // Fetch all reviews by this professor for badge display
  const { data: myReviews } = useQuery({
    queryKey: ['all-my-reviews', professorId],
    queryFn: async () => {
      if (!professorId) return [];
      const { data, error } = await supabase
        .from('professor_reviews')
        .select('candidature_id, verdict')
        .eq('professor_id', professorId);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!professorId,
  });

  const myReviewsMap = useMemo(() => {
    const map = new Map<string, string>();
    myReviews?.forEach(r => map.set(r.candidature_id, r.verdict));
    return map;
  }, [myReviews]);

  const filteredCandidatures = useMemo(() => {
    if (!candidatures) return [];
    return candidatures.filter(c => {
      // Search by first name
      if (searchQuery) {
        const name = c.contact?.first_name?.toLowerCase() ?? '';
        if (!name.includes(searchQuery.toLowerCase())) return false;
      }
      // Review filter
      if (reviewFilter === 'reviewed') {
        if (!myReviewsMap.has(c.id)) return false;
      } else if (reviewFilter === 'not_reviewed') {
        if (myReviewsMap.has(c.id)) return false;
      }
      return true;
    });
  }, [candidatures, searchQuery, reviewFilter, myReviewsMap]);

  const docCount = (c: typeof filteredCandidatures[0]) => {
    let count = 0;
    if (c.bulletins_urls?.length) count += c.bulletins_urls.length;
    if (c.copies_bac_urls?.length) count += c.copies_bac_urls.length;
    if (c.cv_url) count++;
    if (c.lettre_motivation_url) count++;
    return count;
  };

  return (
    <ProfessorLayout
      title="Candidatures"
      description={`${filteredCandidatures.length} candidature(s) dans vos filières`}
    >
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par prénom..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"
          />
        </div>
        {filieres && filieres.length > 1 && (
          <Select value={programFilter} onValueChange={setProgramFilter}>
            <SelectTrigger className="w-[180px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
              <SelectValue placeholder="Filière" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les filières</SelectItem>
              {filieres.map(p => (
                <SelectItem key={p} value={p}>{PROGRAM_LABELS[p] ?? p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Select value={reviewFilter} onValueChange={setReviewFilter}>
          <SelectTrigger className="w-[180px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
            <SelectValue placeholder="Avis" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="not_reviewed">Non évalué</SelectItem>
            <SelectItem value="reviewed">Évalué</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredCandidatures.length === 0 ? (
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="py-12 text-center">
            <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucune candidature trouvée</p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-lg border border-[hsl(220,20%,20%)] overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                <TableHead className="text-muted-foreground">Prénom</TableHead>
                <TableHead className="text-muted-foreground">Programme</TableHead>
                <TableHead className="text-muted-foreground">Niveau</TableHead>
                <TableHead className="text-muted-foreground">Statut</TableHead>
                <TableHead className="text-muted-foreground text-center">Docs</TableHead>
                <TableHead className="text-muted-foreground text-center">Test maths</TableHead>
                <TableHead className="text-muted-foreground text-center">Mon avis</TableHead>
                <TableHead className="text-muted-foreground text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCandidatures.map((c) => {
                const myVerdict = myReviewsMap.get(c.id);
                const verdictInfo = myVerdict ? VERDICT_DISPLAY[myVerdict] : null;
                const statusInfo = STATUS_LABELS[c.status ?? ''];

                return (
                  <TableRow key={c.id} className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,14%)]">
                    <TableCell className="font-medium text-foreground">
                      {c.contact?.first_name ?? '—'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {PROGRAM_LABELS[c.program] ?? c.program}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {c.niveau ?? '—'}
                    </TableCell>
                    <TableCell>
                      {statusInfo ? (
                        <Badge className={`${statusInfo.color} border-0 text-xs`}>
                          {statusInfo.label}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">{c.status ?? '—'}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{docCount(c)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {c.test_maths_passed === true ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                      ) : c.test_maths_passed === false ? (
                        <XCircle className="h-4 w-4 text-red-500 mx-auto" />
                      ) : c.test_maths_date ? (
                        <Clock className="h-4 w-4 text-yellow-500 mx-auto" />
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {verdictInfo ? (
                        <div className="flex items-center justify-center gap-1">
                          <verdictInfo.icon className={`h-4 w-4 ${verdictInfo.color}`} />
                          <span className={`text-xs font-medium ${verdictInfo.color}`}>
                            {verdictInfo.label}
                          </span>
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-xs text-muted-foreground">
                          Non évalué
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" asChild>
                        <Link to={`/professeur/candidature/${c.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          Voir
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </ProfessorLayout>
  );
};

export default ProfessorCandidatures;
