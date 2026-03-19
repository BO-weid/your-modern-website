// src/components/math-test/MathTestTab.tsx
//
// Onglet "Test de maths" à insérer dans la fiche candidat.
// Contient deux sous-onglets : Saisie des réponses | Résultats
//
// Usage dans ta fiche candidat :
//   <MathTestTab candidatureId={candidature.id} program={candidature.program} />

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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
}

// ─── Onglet saisie des réponses ───────────────────────────────────────────────
function SaisieReponses({ candidatureId, program }: MathTestTabProps) {
  const normalizedProgram = normalizeProgram(program);
  const nbQuestions = getQuestionsCount(program);
  const { data: reponses, isLoading } = useMathTestReponses(candidatureId);
  const saveAll = useSaveAllReponses();

  const [localReponses, setLocalReponses] = useState<Record<number, MathReponse>>({});
  const [hasChanges, setHasChanges] = useState(false);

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
    saveAll.mutate({ candidature_id: candidatureId, reponses: rows });
    setHasChanges(false);
  };

  const filledCount = Object.values(localReponses).filter(Boolean).length;
  const progress = Math.round((filledCount / nbQuestions) * 100);

  if (isLoading) return <div className="text-sm text-muted-foreground p-4">Chargement...</div>;

  // Groupes de 10 questions pour la lisibilité
  const groups = Array.from({ length: Math.ceil(nbQuestions / 10) }, (_, g) => {
    const start = g * 10 + 1;
    const end = Math.min(start + 9, nbQuestions);
    return { start, end };
  });

  return (
    <div className="space-y-4">
      {/* Progression */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{filledCount} / {nbQuestions} réponses saisies</span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Grille de saisie */}
      <ScrollArea className="h-[480px]">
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
                                : 'bg-background border-border text-muted-foreground hover:border-foreground/50 hover:text-foreground'
                            )}
                          >
                            {r}
                          </button>
                        ))}
                        {/* Bouton vide */}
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
        {saveAll.isPending ? 'Enregistrement...' : hasChanges ? 'Enregistrer les réponses' : 'Réponses enregistrées'}
      </Button>
    </div>
  );
}

// ─── Onglet résultats ─────────────────────────────────────────────────────────
function ResultatsTest({ candidatureId, program }: MathTestTabProps) {
  const { data: config, isLoading: loadingConfig } = useMathTestConfig(program);
  const { data: reponses, isLoading: loadingReponses } = useMathTestReponses(candidatureId);

  if (loadingConfig || loadingReponses) {
    return <div className="text-sm text-muted-foreground p-4">Calcul en cours...</div>;
  }

  if (!config || config.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <AlertTriangle className="h-8 w-8 text-amber-500" />
        <p className="text-sm text-muted-foreground">
          Le barème n'a pas encore été configuré pour ce programme.<br />
          Rendez-vous dans les paramètres d'administration.
        </p>
      </div>
    );
  }

  const score = computeMathScore(config, reponses ?? [], program);
  const scorePercent = score.score_max > 0
    ? Math.round((score.score_total / score.score_max) * 100)
    : 0;

  const scoreBadgeVariant = scorePercent >= 70 ? 'default' : scorePercent >= 50 ? 'secondary' : 'destructive';

  return (
    <div className="space-y-5">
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
                <p className="text-xl font-semibold text-amber-600">{score.nb_non_saisi + score.questions.filter(q => q.statut === 'non_configure').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grille détaillée */}
      <div>
        <p className="text-sm font-medium mb-2">Détail par question</p>
        <ScrollArea className="h-[340px] rounded-md border">
          <TooltipProvider>
            <div className="p-3">
              {/* En-tête */}
              <div className="flex items-center gap-2 px-2 pb-2 text-xs text-muted-foreground font-medium">
                <span className="w-7 text-right shrink-0">#</span>
                <span className="w-10 text-center">Réponse</span>
                <span className="w-10 text-center">Correcte</span>
                <span className="flex-1">Résultat</span>
                <span className="w-14 text-right">Points</span>
              </div>
              <Separator className="mb-2" />

              {score.questions.map((q) => (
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
      rowClass: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      pointsClass: 'text-emerald-600 font-semibold',
    },
    incorrect: {
      icon: <XCircle className="h-4 w-4 text-red-500" />,
      label: 'Incorrect',
      rowClass: 'bg-red-50/50 dark:bg-red-950/20',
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

      {/* Réponse candidat */}
      <div className="w-10 text-center">
        {q.reponse_candidat ? (
          <span className={cn('inline-block w-7 h-6 rounded text-xs font-bold border leading-6', REPONSE_COLORS[q.reponse_candidat])}>
            {q.reponse_candidat}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>

      {/* Bonne réponse */}
      <div className="w-10 text-center">
        {q.reponse_correcte ? (
          <span className={cn('inline-block w-7 h-6 rounded text-xs font-bold border leading-6', REPONSE_COLORS[q.reponse_correcte])}>
            {q.reponse_correcte}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">?</span>
        )}
      </div>

      {/* Statut */}
      <div className="flex-1 flex items-center gap-1.5">
        {s.icon}
        <span className="text-xs text-muted-foreground">{s.label}</span>
      </div>

      {/* Points */}
      <span className={cn('w-14 text-right text-sm tabular-nums', s.pointsClass)}>
        {q.statut !== 'non_configure'
          ? `${q.points > 0 ? '+' : ''}${q.points}`
          : '—'}
      </span>
    </div>
  );
}

// ─── Composant principal à intégrer dans la fiche candidat ───────────────────
export function MathTestTab({ candidatureId, program }: MathTestTabProps) {
  const { data: reponses } = useMathTestReponses(candidatureId);
  const { data: config } = useMathTestConfig(program);

  const hasScore = reponses && reponses.length > 0 && config && config.some(c => c.reponse_correcte);
  let quickScore: string | null = null;

  if (hasScore) {
    const score = computeMathScore(config!, reponses!, program);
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
            <SaisieReponses candidatureId={candidatureId} program={program} />
          </TabsContent>
          <TabsContent value="resultats">
            <ResultatsTest candidatureId={candidatureId} program={program} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
