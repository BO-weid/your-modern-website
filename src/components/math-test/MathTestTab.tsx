// src/components/math-test/MathTestTab.tsx

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  HelpCircle,
  Save,
  BarChart3,
  ClipboardList,
  AlertTriangle,
} from 'lucide-react';
import {
  useMathTestConfig,
  useMathTestReponses,
  useActiveBaremeVersion,
  useSaveAllReponses,
  computeMathScore,
} from '@/hooks/useMathTest';
import {
  MathReponse,
  MathTestQuestionResult,
  getQuestionsCount,
  normalizeProgram,
} from '@/types/mathTest';
import { cn } from '@/lib/utils';

const REPONSES: MathReponse[] = ['A', 'B', 'C', 'D', 'E'];
const REPONSE_COLORS: Record<string, string> = {
  A: 'bg-blue-100 text-blue-700 border-blue-300',
  B: 'bg-purple-100 text-purple-700 border-purple-300',
  C: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  D: 'bg-orange-100 text-orange-700 border-orange-300',
  E: 'bg-rose-100 text-rose-700 border-rose-300',
};

interface MathTestTabProps {
  candidatureId: string;
  program: string;
  contactEmail?: string | null;
  contactFirstName?: string | null;
  contactLastName?: string | null;
}

const normalizeIdentityText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const useEffectiveMathTestProgram = ({
  candidatureId,
  program,
  contactEmail,
  contactFirstName,
  contactLastName,
}: MathTestTabProps) => {
  const candidatureProgram = normalizeProgram(program);
  const contactNameKey = normalizeIdentityText(`${contactFirstName ?? ''} ${contactLastName ?? ''}`);

  const { data: inscriptionProgram } = useQuery({
    queryKey: ['math-test-effective-program', candidatureId, contactEmail, contactNameKey],
    queryFn: async () => {
      const rows: Array<{
        program: string;
        updated_at: string | null;
        created_at: string | null;
        email: string | null;
        first_name: string | null;
        last_name: string | null;
        candidature_id: string | null;
      }> = [];

      const { data: linked, error: linkedError } = await (supabase
        .from('math_test_inscriptions')
        .select('program, updated_at, created_at, email, first_name, last_name, candidature_id')
        .eq('candidature_id', candidatureId)
        .order('updated_at', { ascending: false })
        .limit(5) as any);
      if (linkedError) throw linkedError;
      rows.push(...((linked as any[]) ?? []));

      const email = contactEmail?.trim();
      if (email) {
        const { data: byEmail, error: emailError } = await (supabase
          .from('math_test_inscriptions')
          .select('program, updated_at, created_at, email, first_name, last_name, candidature_id')
          .ilike('email', email)
          .order('updated_at', { ascending: false })
          .limit(5) as any);
        if (emailError) throw emailError;
        rows.push(...((byEmail as any[]) ?? []));
      }

      const candidates = rows
        .filter(row => ['prepa-ecg', 'prepa-mpsi'].includes(normalizeProgram(row.program)))
        .sort((a, b) => {
          const aLinked = a.candidature_id === candidatureId ? 2 : 0;
          const bLinked = b.candidature_id === candidatureId ? 2 : 0;
          const aName = contactNameKey && normalizeIdentityText(`${a.first_name ?? ''} ${a.last_name ?? ''}`) === contactNameKey ? 1 : 0;
          const bName = contactNameKey && normalizeIdentityText(`${b.first_name ?? ''} ${b.last_name ?? ''}`) === contactNameKey ? 1 : 0;
          const aTime = new Date(a.updated_at ?? a.created_at ?? 0).getTime();
          const bTime = new Date(b.updated_at ?? b.created_at ?? 0).getTime();
          return (bLinked + bName) - (aLinked + aName) || bTime - aTime;
        });

      return candidates[0]?.program ?? null;
    },
    enabled: !!candidatureId,
  });

  const normalizedInscriptionProgram = inscriptionProgram ? normalizeProgram(inscriptionProgram) : null;

  if (candidatureProgram === 'prepa-ecg' && normalizedInscriptionProgram === 'prepa-mpsi') {
    return 'prepa-mpsi';
  }

  return candidatureProgram;
};

// ─── Onglet saisie ────────────────────────────────────────────────────────────
function SaisieReponses(props: MathTestTabProps) {
  const { candidatureId } = props;
  const effectiveProgram = useEffectiveMathTestProgram(props);
  const nbQuestions = getQuestionsCount(effectiveProgram);
  const { data: reponses, isLoading } = useMathTestReponses(candidatureId);
  const { data: activeVersion } = useActiveBaremeVersion(effectiveProgram);
  const saveAll = useSaveAllReponses();

  const [localReponses, setLocalReponses] = useState<Record<number, MathReponse>>({});
  const [hasChanges, setHasChanges] = useState(false);

  // Version utilisée : celle des réponses existantes (si déjà saisies) ou la version active
  const candidateVersion =
    reponses && reponses.length > 0
      ? reponses[0].bareme_version ?? 1
      : (activeVersion ?? 1);

  const isNewVersion =
    reponses && reponses.length > 0 && activeVersion !== undefined &&
    reponses[0].bareme_version !== activeVersion;

  useEffect(() => {
    if (reponses) {
      const map: Record<number, MathReponse> = {};
      reponses.forEach(r => { map[r.question_number] = r.reponse; });
      setLocalReponses(map);
      setHasChanges(false);
    }
  }, [reponses]);

  const toggleReponse = (qn: number, r: MathReponse) => {
    setLocalReponses(prev => ({
      ...prev,
      [qn]: prev[qn] === r ? null : r,
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    const rows = Array.from({ length: nbQuestions }, (_, i) => ({
      question_number: i + 1,
      reponse: localReponses[i + 1] ?? null,
    }));
    saveAll.mutate({
      candidature_id: candidatureId,
      reponses: rows,
      bareme_version: activeVersion ?? 1,
    });
    setHasChanges(false);
  };

  const filledCount = Object.values(localReponses).filter(Boolean).length;
  const progress = Math.round((filledCount / nbQuestions) * 100);

  if (isLoading) return <div className="text-sm text-muted-foreground p-4">Chargement...</div>;

  const groups = Array.from({ length: Math.ceil(nbQuestions / 10) }, (_, g) => {
    const start = g * 10 + 1;
    return { start, end: Math.min(start + 9, nbQuestions) };
  });

  return (
    <div className="space-y-4">
      {/* Bandeau version */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Barème actif : <strong className="text-foreground">v{activeVersion ?? 1}</strong>
          {candidateVersion !== (activeVersion ?? 1) && reponses && reponses.length > 0 && (
            <span className="ml-2 text-amber-500">
              (réponses saisies sur v{candidateVersion})
            </span>
          )}
        </span>
      </div>

      {/* Alerte changement de version */}
      {isNewVersion && (
        <div className="flex items-start gap-2 rounded-md bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-600">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>
            Les réponses existantes ont été saisies avec le barème v{candidateVersion}.
            Si vous modifiez et sauvegardez, elles seront recalculées avec le barème v{activeVersion}.
          </span>
        </div>
      )}

      {/* Progression */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{filledCount} / {nbQuestions} réponses saisies</span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Grille */}
      <ScrollArea className="h-[460px]">
        <div className="space-y-4 pr-2">
          {groups.map(({ start, end }) => (
            <div key={start}>
              <p className="text-xs font-medium text-muted-foreground mb-2">
                Questions {start} – {end}
              </p>
              <div className="space-y-1">
                {Array.from({ length: end - start + 1 }, (_, i) => {
                  const qn = start + i;
                  const current = localReponses[qn] ?? null;
                  return (
                    <div
                      key={qn}
                      className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-muted/40 transition-colors"
                    >
                      <span className="w-7 text-right text-xs font-mono text-muted-foreground shrink-0">
                        {qn}
                      </span>
                      <div className="flex gap-1.5">
                        {REPONSES.map(r => (
                          <button
                            key={r}
                            onClick={() => toggleReponse(qn, r)}
                            className={cn(
                              'w-9 h-8 rounded text-sm font-semibold border transition-all',
                              current === r
                                ? REPONSE_COLORS[r!] + ' ring-2 ring-offset-1 ring-current scale-105'
                                : 'bg-background border-border text-muted-foreground hover:border-foreground/50'
                            )}
                          >
                            {r}
                          </button>
                        ))}
                        <button
                          onClick={() => toggleReponse(qn, null)}
                          className={cn(
                            'w-9 h-8 rounded text-xs border transition-all',
                            current === null
                              ? 'bg-gray-100 border-gray-400 text-gray-600 ring-2 ring-offset-1 ring-gray-400'
                              : 'bg-background border-dashed border-border text-muted-foreground/50 hover:border-foreground/30'
                          )}
                          title="Sans réponse"
                        >
                          —
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Separator className="mt-3" />
            </div>
          ))}
        </div>
      </ScrollArea>

      <Button
        className="w-full"
        onClick={handleSave}
        disabled={saveAll.isPending || !hasChanges}
        variant={hasChanges ? 'default' : 'secondary'}
      >
        <Save className="h-4 w-4 mr-2" />
        {saveAll.isPending
          ? 'Enregistrement...'
          : hasChanges
          ? `Enregistrer avec barème v${activeVersion ?? 1}`
          : 'Réponses enregistrées'}
      </Button>
    </div>
  );
}

// ─── Onglet résultats ─────────────────────────────────────────────────────────
function ResultatsTest(props: MathTestTabProps) {
  const { candidatureId } = props;
  const effectiveProgram = useEffectiveMathTestProgram(props);
  const { data: reponses, isLoading: loadingReponses } = useMathTestReponses(candidatureId);

  // Version utilisée = celle stockée dans les réponses du candidat
  const candidateVersion =
    reponses && reponses.length > 0 ? reponses[0].bareme_version ?? 1 : 1;

  // On charge la config de LA version du candidat (pas forcément la version active)
  const { data: config, isLoading: loadingConfig } = useMathTestConfig(
    effectiveProgram,
    reponses && reponses.length > 0 ? candidateVersion : undefined
  );

  if (loadingConfig || loadingReponses)
    return <div className="text-sm text-muted-foreground p-4">Calcul en cours...</div>;

  if (!reponses || reponses.length === 0)
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <ClipboardList className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Aucune réponse saisie pour ce candidat.
        </p>
      </div>
    );

  if (!config || !config.some(c => c.reponse_correcte))
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <AlertTriangle className="h-8 w-8 text-amber-500" />
        <p className="text-sm text-muted-foreground">
          Le barème v{candidateVersion} n'a pas de réponses configurées.
        </p>
      </div>
    );

  const score = computeMathScore(config, reponses, effectiveProgram);
  const scorePercent =
    score.score_max > 0
      ? Math.round((score.score_total / score.score_max) * 100)
      : 0;
  const scoreBadgeVariant =
    scorePercent >= 70 ? 'default' : scorePercent >= 50 ? 'secondary' : 'destructive';

  return (
    <div className="space-y-5">
      {/* Indicateur de version */}
      <div className="text-xs text-muted-foreground text-right">
        Calculé avec le barème <strong className="text-foreground">v{score.bareme_version}</strong>
      </div>

      {/* Score global */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="col-span-2">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Score total</p>
                <p className="text-3xl font-bold tabular-nums">
                  {score.score_total.toFixed(1)}
                  <span className="text-lg text-muted-foreground font-normal">
                    /{score.score_max.toFixed(0)}
                  </span>
                </p>
              </div>
              <Badge variant={scoreBadgeVariant} className="text-lg px-3 py-1">
                {scorePercent}%
              </Badge>
            </div>
            <Progress value={scorePercent} className="mt-3 h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <div>
                <p className="text-xs text-muted-foreground">Correctes</p>
                <p className="text-xl font-semibold text-emerald-600">{score.nb_correct}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-xs text-muted-foreground">Incorrectes</p>
                <p className="text-xl font-semibold text-red-600">{score.nb_incorrect}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2">
              <MinusCircle className="h-4 w-4 text-gray-400" />
              <div>
                <p className="text-xs text-muted-foreground">Sans réponse</p>
                <p className="text-xl font-semibold text-gray-500">{score.nb_vide}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-amber-400" />
              <div>
                <p className="text-xs text-muted-foreground">Non saisis</p>
                <p className="text-xl font-semibold text-amber-600">{score.nb_non_saisi}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grille détaillée */}
      <div>
        <p className="text-sm font-medium mb-2">Détail par question</p>
        <ScrollArea className="h-[320px] rounded-md border">
          <TooltipProvider>
            <div className="p-3">
              <div className="flex items-center gap-2 px-2 pb-2 text-xs text-muted-foreground font-medium">
                <span className="w-7 text-right shrink-0">#</span>
                <span className="w-10 text-center">Réponse</span>
                <span className="w-10 text-center">Correcte</span>
                <span className="flex-1">Résultat</span>
                <span className="w-14 text-right">Points</span>
              </div>
              <Separator className="mb-2" />
              {score.questions.map(q => (
                <QuestionResultRow key={q.question_number} q={q} />
              ))}
            </div>
          </TooltipProvider>
        </ScrollArea>
      </div>
    </div>
  );
}

function QuestionResultRow({ q }: { q: MathTestQuestionResult }) {
  const statusConfig = {
    correct: {
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
      label: 'Correct',
      rowClass: 'bg-emerald-50/50',
      pointsClass: 'text-emerald-600 font-semibold',
    },
    incorrect: {
      icon: <XCircle className="h-4 w-4 text-red-500" />,
      label: 'Incorrect',
      rowClass: 'bg-red-50/50',
      pointsClass: 'text-red-600 font-semibold',
    },
    vide: {
      icon: <MinusCircle className="h-4 w-4 text-gray-400" />,
      label: 'Sans réponse',
      rowClass: '',
      pointsClass: 'text-gray-500',
    },
    non_configure: {
      icon: <HelpCircle className="h-4 w-4 text-amber-400" />,
      label: 'Non configuré',
      rowClass: 'opacity-50',
      pointsClass: 'text-muted-foreground',
    },
  };

  const s = statusConfig[q.statut];

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors',
        s.rowClass
      )}
    >
      <span className="w-7 text-right text-xs font-mono text-muted-foreground shrink-0">
        {q.question_number}
      </span>
      <div className="w-10 text-center">
        {q.reponse_candidat ? (
          <span className={cn('inline-block w-7 h-6 rounded text-xs font-bold border leading-6 text-center', REPONSE_COLORS[q.reponse_candidat])}>
            {q.reponse_candidat}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
      <div className="w-10 text-center">
        {q.reponse_correcte ? (
          <span className={cn('inline-block w-7 h-6 rounded text-xs font-bold border leading-6 text-center', REPONSE_COLORS[q.reponse_correcte])}>
            {q.reponse_correcte}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">?</span>
        )}
      </div>
      <div className="flex-1 flex items-center gap-1.5">
        {s.icon}
        <span className="text-xs text-muted-foreground">{s.label}</span>
      </div>
      <span className={cn('w-14 text-right text-sm tabular-nums', s.pointsClass)}>
        {q.statut !== 'non_configure'
          ? `${q.points > 0 ? '+' : ''}${q.points}`
          : '—'}
      </span>
    </div>
  );
}

// ─── Composant principal ──────────────────────────────────────────────────────
export function MathTestTab(props: MathTestTabProps) {
  const { candidatureId } = props;
  const effectiveProgram = useEffectiveMathTestProgram(props);
  const { data: reponses } = useMathTestReponses(candidatureId);
  const candidateVersion =
    reponses && reponses.length > 0 ? reponses[0].bareme_version ?? 1 : undefined;
  const { data: config } = useMathTestConfig(effectiveProgram, candidateVersion);

  const hasScore =
    reponses &&
    reponses.length > 0 &&
    config &&
    config.some(c => c.reponse_correcte);

  let quickScore: string | null = null;
  if (hasScore) {
    const score = computeMathScore(config!, reponses!, effectiveProgram);
    quickScore = `${score.score_total.toFixed(1)}/${score.score_max.toFixed(0)}`;
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Test de maths
          </span>
          {quickScore && (
            <Badge variant="outline" className="font-mono text-sm">
              {quickScore}
              {candidateVersion && (
                <span className="ml-1 text-xs text-muted-foreground">v{candidateVersion}</span>
              )}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="saisie">
          <TabsList className="w-full mb-4">
            <TabsTrigger value="saisie" className="flex-1">
              <ClipboardList className="h-3.5 w-3.5 mr-1.5" />
              Saisie des réponses
            </TabsTrigger>
            <TabsTrigger value="resultats" className="flex-1">
              <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
              Résultats
            </TabsTrigger>
          </TabsList>
          <TabsContent value="saisie">
            <SaisieReponses {...props} />
          </TabsContent>
          <TabsContent value="resultats">
            <ResultatsTest {...props} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
