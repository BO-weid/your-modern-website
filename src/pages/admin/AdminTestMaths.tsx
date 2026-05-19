// src/pages/admin/AdminTestMaths.tsx
//
// Page dédiée au test de maths dans l'espace admin.
// Deux onglets :
//   1. "Candidatures" — liste toutes les candidatures avec saisie/résultats du test
//   2. "Barème" — configure les bonnes réponses et les points ECG / MPSI

import { useMemo, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Search, GraduationCap, CheckCircle2, XCircle, MinusCircle, HelpCircle, Settings2, CalendarDays, Trophy } from 'lucide-react';
import { MathTestTab } from '@/components/math-test/MathTestTab';
import { MathTestBaremeAdmin } from '@/components/math-test/MathTestBaremeAdmin';
import { useMathTestReponses, useMathTestConfig, computeMathScore } from '@/hooks/useMathTest';
import { normalizeProgram } from '@/types/mathTest';
import { buildInscriptionsIndex, resolveEffectiveProgram, type InscriptionsIndex } from '@/lib/mathTestEffectiveProgram';
import { MathTestSessionsTab } from '@/components/admin/MathTestSessionsTab';
import { MathTestClassementTab } from '@/components/admin/MathTestClassementTab';

// ─── Ligne candidat avec score inline ────────────────────────────────────────
const CandidatureRow = ({
  candidature,
  inscriptionsIndex,
  onClick,
}: {
  candidature: any;
  inscriptionsIndex: InscriptionsIndex;
  onClick: () => void;
}) => {
  const effectiveProgram = resolveEffectiveProgram(
    { id: candidature.id, program: candidature.program, email: candidature.contacts?.email ?? null },
    inscriptionsIndex,
  );
  const { data: reponses } = useMathTestReponses(candidature.id);
  const { data: config } = useMathTestConfig(effectiveProgram);

  const hasScore = reponses && reponses.length > 0 && config && config.some(c => c.reponse_correcte);
  let scoreLabel: string | null = null;
  let scorePercent = 0;

  if (hasScore) {
    const score = computeMathScore(config!, reponses!, effectiveProgram);
    scoreLabel = `${score.score_total.toFixed(1)} / ${score.score_max.toFixed(0)}`;
    scorePercent = score.score_max > 0 ? Math.round((score.score_total / score.score_max) * 100) : 0;
  }

  const programLabels: Record<string, string> = {
    'prepa-ecg': 'ECG',
    'prepa-mpsi': 'MPSI',
    'school-talents': 'Talents',
    'WeiD Prépa ECG': 'ECG',
    'WeiD Prépa MPSI/MP2I': 'MPSI',
  };

  return (
    <div
      onClick={onClick}
      className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-[hsl(220,20%,16%)] cursor-pointer transition-colors border border-transparent hover:border-[hsl(220,20%,22%)]"
    >
      {/* Nom */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {candidature.contacts?.first_name} {candidature.contacts?.last_name}
        </p>
        <p className="text-xs text-muted-foreground truncate">{candidature.contacts?.email}</p>
      </div>

      {/* Programme */}
      <Badge variant="outline" className="text-xs shrink-0">
        {programLabels[candidature.program] || candidature.program}
      </Badge>

      {/* Statut candidature */}
      <span className={`text-xs shrink-0 ${candidature.submitted_at ? 'text-green-400' : 'text-amber-400'}`}>
        {candidature.submitted_at ? 'Complète' : 'Partielle'}
      </span>

      {/* Score test */}
      <div className="w-28 text-right shrink-0">
        {scoreLabel ? (
          <div className="flex items-center justify-end gap-2">
            <div className="w-16 h-1.5 rounded-full bg-[hsl(220,20%,22%)] overflow-hidden">
              <div
                className={`h-full rounded-full ${scorePercent >= 70 ? 'bg-emerald-500' : scorePercent >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
            <span className="text-xs font-mono text-foreground">{scoreLabel}</span>
          </div>
        ) : reponses && reponses.length > 0 ? (
          <span className="text-xs text-amber-400">Barème manquant</span>
        ) : (
          <span className="text-xs text-muted-foreground">Non saisi</span>
        )}
      </div>
    </div>
  );
};

// ─── Page principale ──────────────────────────────────────────────────────────
const AdminTestMaths = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProgram, setFilterProgram] = useState('all');
  const [selectedCandidature, setSelectedCandidature] = useState<any>(null);

  const { data: candidatures, isLoading } = useQuery({
    queryKey: ['admin-candidatures-test-maths'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          *,
          contacts (id, first_name, last_name, email)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: inscriptions } = useQuery({
    queryKey: ['admin-math-test-inscriptions-for-effective-program'],
    queryFn: async () => {
      const pageSize = 1000;
      const all: any[] = [];
      let from = 0;
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { data, error } = await supabase
          .from('math_test_inscriptions')
          .select('program, candidature_id, email, updated_at, created_at')
          .range(from, from + pageSize - 1);
        if (error) throw error;
        const chunk = data ?? [];
        all.push(...chunk);
        if (chunk.length < pageSize) break;
        from += pageSize;
      }
      return all;
    },
  });

  const inscriptionsIndex = useMemo(
    () => buildInscriptionsIndex(inscriptions ?? []),
    [inscriptions],
  );

  const getEffective = (c: any) =>
    resolveEffectiveProgram(
      { id: c.id, program: c.program, email: c.contacts?.email ?? null },
      inscriptionsIndex,
    );

  const filtered = candidatures?.filter(c => {
    const matchSearch =
      searchTerm === '' ||
      c.contacts?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contacts?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contacts?.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchProgram =
      filterProgram === 'all' ||
      normalizeProgram(getEffective(c)) === filterProgram;

    return matchSearch && matchProgram;
  });

  // Groupes ECG / MPSI / autres (sur la filière effective)
  const ecgCandidatures = filtered?.filter(c => normalizeProgram(getEffective(c)) === 'prepa-ecg') || [];
  const mpsiCandidatures = filtered?.filter(c => normalizeProgram(getEffective(c)) === 'prepa-mpsi') || [];
  const otherCandidatures = filtered?.filter(
    c => !['prepa-ecg', 'prepa-mpsi'].includes(normalizeProgram(getEffective(c)))
  ) || [];

  return (
    <AdminLayout title="Test de maths" description="Saisie et correction des tests de mathématiques">
      <Tabs defaultValue="sessions">
        <TabsList className="mb-6">
          <TabsTrigger value="sessions" className="gap-2">
            <CalendarDays className="h-4 w-4" />
            Sessions
          </TabsTrigger>
          <TabsTrigger value="candidatures" className="gap-2">
            <GraduationCap className="h-4 w-4" />
            Candidatures
          </TabsTrigger>
          <TabsTrigger value="classement" className="gap-2">
            <Trophy className="h-4 w-4" />
            Classement
          </TabsTrigger>
          <TabsTrigger value="bareme" className="gap-2">
            <Settings2 className="h-4 w-4" />
            Barème & Correction
          </TabsTrigger>
        </TabsList>

        {/* ── Onglet Sessions ── */}
        <TabsContent value="sessions">
          <MathTestSessionsTab />
        </TabsContent>

        {/* ── Onglet Candidatures ── */}
        <TabsContent value="candidatures">
          {/* Filtres */}
          <div className="flex gap-3 mb-5">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un candidat..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            <Select value={filterProgram} onValueChange={setFilterProgram}>
              <SelectTrigger className="w-44 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Programme" />
              </SelectTrigger>
              <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="prepa-ecg">Prépa ECG</SelectItem>
                <SelectItem value="prepa-mpsi">Prépa MPSI</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* ECG */}
              {(filterProgram === 'all' || filterProgram === 'prepa-ecg') && ecgCandidatures.length > 0 && (
                <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(220,20%,20%)]">
                      <h3 className="font-medium text-foreground text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
                        Prépa ECG — 50 questions
                      </h3>
                      <Badge variant="secondary">{ecgCandidatures.length}</Badge>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto p-2">
                      {ecgCandidatures.map(c => (
                        <CandidatureRow inscriptionsIndex={inscriptionsIndex}
                          key={c.id}
                          candidature={c}
                          onClick={() => setSelectedCandidature(c)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* MPSI */}
              {(filterProgram === 'all' || filterProgram === 'prepa-mpsi') && mpsiCandidatures.length > 0 && (
                <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(220,20%,20%)]">
                      <h3 className="font-medium text-foreground text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-purple-400 inline-block" />
                        Prépa MPSI — 55 questions
                      </h3>
                      <Badge variant="secondary">{mpsiCandidatures.length}</Badge>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto p-2">
                      {mpsiCandidatures.map(c => (
                        <CandidatureRow inscriptionsIndex={inscriptionsIndex}
                          key={c.id}
                          candidature={c}
                          onClick={() => setSelectedCandidature(c)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Autres */}
              {filterProgram === 'all' && otherCandidatures.length > 0 && (
                <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(220,20%,20%)]">
                      <h3 className="font-medium text-foreground text-sm">Autres programmes</h3>
                      <Badge variant="secondary">{otherCandidatures.length}</Badge>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto p-2">
                      {otherCandidatures.map(c => (
                        <CandidatureRow inscriptionsIndex={inscriptionsIndex}
                          key={c.id}
                          candidature={c}
                          onClick={() => setSelectedCandidature(c)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {filtered?.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  Aucune candidature trouvée
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* ── Onglet Classement ── */}
        <TabsContent value="classement">
          <MathTestClassementTab onSelect={(c) => setSelectedCandidature(c)} />
        </TabsContent>

        {/* ── Onglet Barème ── */}
        <TabsContent value="bareme">
          <div className="grid lg:grid-cols-2 gap-6 max-w-5xl">
            <MathTestBaremeAdmin program="prepa-ecg" />
            <MathTestBaremeAdmin program="prepa-mpsi" />
          </div>
        </TabsContent>
      </Tabs>

      {/* Sheet saisie/résultats d'un candidat */}
      <Sheet open={!!selectedCandidature} onOpenChange={() => setSelectedCandidature(null)}>
        <SheetContent className="w-full sm:max-w-xl bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] overflow-y-auto">
          <SheetHeader className="pb-4">
            <SheetTitle className="text-foreground font-serif text-lg">
              {selectedCandidature?.contacts?.first_name} {selectedCandidature?.contacts?.last_name}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                — {selectedCandidature?.program}
              </span>
            </SheetTitle>
          </SheetHeader>
          {selectedCandidature && (
            <MathTestTab
              candidatureId={selectedCandidature.id}
              program={selectedCandidature.program}
            />
          )}
        </SheetContent>
      </Sheet>
    </AdminLayout>
  );
};

export default AdminTestMaths;
