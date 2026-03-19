// src/components/math-test/MathTestBaremeAdmin.tsx

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Save, RotateCcw, Settings2, CheckCircle2, Plus, AlertTriangle } from 'lucide-react';
import {
  useMathTestConfig,
  useMathTestVersions,
  useActiveBaremeVersion,
  useSaveFullBareme,
  useCreateNewBaremeVersion,
} from '@/hooks/useMathTest';
import { MathTestConfig, MathReponse, normalizeProgram, getQuestionsCount } from '@/types/mathTest';
import { cn } from '@/lib/utils';

const REPONSES: MathReponse[] = ['A', 'B', 'C', 'D', 'E'];
const REPONSE_COLORS: Record<string, string> = {
  A: 'bg-blue-100 text-blue-800 border-blue-300 hover:bg-blue-200',
  B: 'bg-purple-100 text-purple-800 border-purple-300 hover:bg-purple-200',
  C: 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200',
  D: 'bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-200',
  E: 'bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200',
};

interface MathTestBaremeAdminProps {
  program: string;
}

// ─── Grille de saisie pour une version donnée ────────────────────────────────
function BaremeGrid({
  program,
  version,
  isActive,
}: {
  program: string;
  version: number;
  isActive: boolean;
}) {
  const normalizedProgram = normalizeProgram(program);
  const nbQuestions = getQuestionsCount(program);
  const { data: configData } = useMathTestConfig(program, version);
  const saveBareme = useSaveFullBareme();

  const [localConfig, setLocalConfig] = useState<Record<number, Partial<MathTestConfig>>>({});
  const [globalPtsCorrect, setGlobalPtsCorrect] = useState(3);
  const [globalPtsIncorrect, setGlobalPtsIncorrect] = useState(-1);
  const [globalPtsVide, setGlobalPtsVide] = useState(0);

  useEffect(() => {
    if (configData) {
      const map: Record<number, Partial<MathTestConfig>> = {};
      configData.forEach(c => { map[c.question_number] = { ...c }; });
      setLocalConfig(map);
      if (configData[0]) {
        setGlobalPtsCorrect(configData[0].pts_correct);
        setGlobalPtsIncorrect(configData[0].pts_incorrect);
        setGlobalPtsVide(configData[0].pts_vide);
      }
    }
  }, [configData]);

  const setReponse = (qn: number, reponse: MathReponse) => {
    setLocalConfig(prev => ({
      ...prev,
      [qn]: {
        ...prev[qn],
        reponse_correcte:
          prev[qn]?.reponse_correcte === reponse ? null : reponse,
      },
    }));
  };

  const setQPoints = (
    qn: number,
    field: 'pts_correct' | 'pts_incorrect' | 'pts_vide',
    value: number
  ) => {
    setLocalConfig(prev => ({ ...prev, [qn]: { ...prev[qn], [field]: value } }));
  };

  const applyGlobalBareme = () => {
    setLocalConfig(prev => {
      const updated = { ...prev };
      for (let q = 1; q <= nbQuestions; q++) {
        updated[q] = {
          ...updated[q],
          pts_correct: globalPtsCorrect,
          pts_incorrect: globalPtsIncorrect,
          pts_vide: globalPtsVide,
        };
      }
      return updated;
    });
  };

  const handleSave = () => {
    const configs = Array.from({ length: nbQuestions }, (_, i) => {
      const qn = i + 1;
      const local = localConfig[qn] ?? {};
      return {
        program: normalizedProgram,
        version,
        is_active: isActive,
        question_number: qn,
        reponse_correcte: local.reponse_correcte ?? null,
        pts_correct: local.pts_correct ?? globalPtsCorrect,
        pts_incorrect: local.pts_incorrect ?? globalPtsIncorrect,
        pts_vide: local.pts_vide ?? globalPtsVide,
      };
    });
    saveBareme.mutate(configs);
  };

  const configuredCount = Object.values(localConfig).filter(
    c => c.reponse_correcte
  ).length;

  return (
    <div className="space-y-4">
      {/* Barème global */}
      <div className="rounded-lg border bg-muted/40 p-4">
        <p className="text-sm font-medium mb-3">Barème global</p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Bonne réponse</label>
            <Input
              type="number"
              step="0.5"
              value={globalPtsCorrect}
              onChange={e => setGlobalPtsCorrect(Number(e.target.value))}
              className="h-8 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Mauvaise réponse</label>
            <Input
              type="number"
              step="0.5"
              value={globalPtsIncorrect}
              onChange={e => setGlobalPtsIncorrect(Number(e.target.value))}
              className="h-8 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Sans réponse</label>
            <Input
              type="number"
              step="0.5"
              value={globalPtsVide}
              onChange={e => setGlobalPtsVide(Number(e.target.value))}
              className="h-8 text-sm"
            />
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full"
          onClick={applyGlobalBareme}
        >
          <RotateCcw className="h-3 w-3 mr-2" />
          Appliquer à toutes les questions
        </Button>
      </div>

      {/* Questions */}
      <ScrollArea className="h-[400px] rounded-md border">
        <div className="p-3 space-y-1">
          {Array.from({ length: nbQuestions }, (_, i) => {
            const qn = i + 1;
            const q = localConfig[qn] ?? {};
            return (
              <div
                key={qn}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50 transition-colors"
              >
                <span className="w-8 text-right text-xs text-muted-foreground font-mono shrink-0">
                  {qn}
                </span>
                <div className="flex gap-1 flex-1">
                  {REPONSES.map(r => (
                    <button
                      key={r}
                      onClick={() => setReponse(qn, r)}
                      disabled={!isActive}
                      className={cn(
                        'w-8 h-7 rounded text-xs font-semibold border transition-all',
                        !isActive && 'opacity-50 cursor-not-allowed',
                        q.reponse_correcte === r
                          ? REPONSE_COLORS[r!] + ' ring-2 ring-offset-1 ring-current'
                          : 'bg-background border-border text-muted-foreground hover:border-foreground/40'
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  step="0.5"
                  value={q.pts_correct ?? globalPtsCorrect}
                  onChange={e => setQPoints(qn, 'pts_correct', Number(e.target.value))}
                  disabled={!isActive}
                  className="h-6 w-12 text-xs px-1 text-center"
                  title="Pts bonne réponse"
                />
                <Input
                  type="number"
                  step="0.5"
                  value={q.pts_incorrect ?? globalPtsIncorrect}
                  onChange={e => setQPoints(qn, 'pts_incorrect', Number(e.target.value))}
                  disabled={!isActive}
                  className="h-6 w-12 text-xs px-1 text-center"
                  title="Pts mauvaise réponse"
                />
                {q.reponse_correcte && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <Separator />

      {isActive ? (
        <Button
          className="w-full"
          onClick={handleSave}
          disabled={saveBareme.isPending}
        >
          <Save className="h-4 w-4 mr-2" />
          {saveBareme.isPending
            ? 'Sauvegarde...'
            : `Sauvegarder v${version} (${configuredCount}/${nbQuestions} questions)`}
        </Button>
      ) : (
        <p className="text-xs text-center text-muted-foreground">
          Version archivée — lecture seule
        </p>
      )}
    </div>
  );
}

// ─── Composant principal par programme ───────────────────────────────────────
export function MathTestBaremeAdmin({ program }: MathTestBaremeAdminProps) {
  const normalizedProgram = normalizeProgram(program);
  const nbQuestions = getQuestionsCount(program);
  const { data: versions } = useMathTestVersions(program);
  const { data: activeVersion } = useActiveBaremeVersion(program);
  const createNewVersion = useCreateNewBaremeVersion();

  const programLabel = program.includes('ecg') || program.includes('ECG') ? 'ECG' : 'MPSI';
  const activeV = activeVersion ?? 1;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              Barème — {programLabel}
            </CardTitle>
            <CardDescription>
              {nbQuestions} questions · Version active : v{activeV}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="default">v{activeV} active</Badge>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  Nouveau barème
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Créer un nouveau barème v{activeV + 1} ?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Une nouvelle version v{activeV + 1} sera créée et deviendra active.
                    La version v{activeV} sera archivée.
                    <strong className="block mt-2 text-foreground">
                      Les notes des candidats déjà saisis sont préservées — elles resteront calculées avec v{activeV}.
                    </strong>
                    Les nouvelles saisies utiliseront automatiquement v{activeV + 1}.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() =>
                      createNewVersion.mutate({
                        program: normalizedProgram,
                        currentVersion: activeV,
                      })
                    }
                    disabled={createNewVersion.isPending}
                  >
                    {createNewVersion.isPending ? 'Création...' : `Créer v${activeV + 1}`}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {versions && versions.length > 1 ? (
          // Plusieurs versions → onglets
          <Tabs defaultValue={`v${activeV}`}>
            <TabsList className="mb-4">
              {[...versions].reverse().map(v => (
                <TabsTrigger key={v.version} value={`v${v.version}`}>
                  v{v.version}
                  {v.is_active && (
                    <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
            {versions.map(v => (
              <TabsContent key={v.version} value={`v${v.version}`}>
                {!v.is_active && (
                  <div className="mb-3 flex items-center gap-2 rounded-md bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-600">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Version archivée — les candidats avec cette version gardent leurs notes calculées sur ce barème.
                  </div>
                )}
                <BaremeGrid
                  program={program}
                  version={v.version}
                  isActive={v.is_active}
                />
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          // Une seule version → affichage direct
          <BaremeGrid program={program} version={activeV} isActive={true} />
        )}
      </CardContent>
    </Card>
  );
}

// ─── Wrapper page admin (ECG + MPSI côte à côte) ─────────────────────────────
export function MathTestBaremeAdminPage() {
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <MathTestBaremeAdmin program="prepa-ecg" />
      <MathTestBaremeAdmin program="prepa-mpsi" />
    </div>
  );
}
