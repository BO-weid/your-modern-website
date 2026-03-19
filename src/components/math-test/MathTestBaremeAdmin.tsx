// src/components/math-test/MathTestBaremeAdmin.tsx
//
// Composant admin pour configurer le barème et les bonnes réponses.
// À intégrer dans ta page d'administration (settings, paramètres, etc.)
//
// Usage :
//   <MathTestBaremeAdmin program="prepa-ecg" />
//   <MathTestBaremeAdmin program="prepa-mpsi" />

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Save, RotateCcw, Settings2, CheckCircle2 } from 'lucide-react';
import { useMathTestConfig, useSaveFullBareme } from '@/hooks/useMathTest';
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

export function MathTestBaremeAdmin({ program }: MathTestBaremeAdminProps) {
  const normalizedProgram = normalizeProgram(program);
  const nbQuestions = getQuestionsCount(program);
  const { data: configData, isLoading } = useMathTestConfig(program);
  const saveBareme = useSaveFullBareme();

  // État local éditable
  const [localConfig, setLocalConfig] = useState<Record<number, Partial<MathTestConfig>>>({});
  // Barème global (appliqué à toutes les questions)
  const [globalPtsCorrect, setGlobalPtsCorrect] = useState(3);
  const [globalPtsIncorrect, setGlobalPtsIncorrect] = useState(-1);
  const [globalPtsVide, setGlobalPtsVide] = useState(0);

  // Initialisation depuis la BDD
  useEffect(() => {
    if (configData) {
      const map: Record<number, Partial<MathTestConfig>> = {};
      configData.forEach(c => { map[c.question_number] = { ...c }; });
      setLocalConfig(map);
      // Initialise le barème global depuis la Q1 si elle existe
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
      [qn]: { ...prev[qn], reponse_correcte: prev[qn]?.reponse_correcte === reponse ? null : reponse },
    }));
  };

  const setQPoints = (qn: number, field: 'pts_correct' | 'pts_incorrect' | 'pts_vide', value: number) => {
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
        question_number: qn,
        reponse_correcte: local.reponse_correcte ?? null,
        pts_correct: local.pts_correct ?? globalPtsCorrect,
        pts_incorrect: local.pts_incorrect ?? globalPtsIncorrect,
        pts_vide: local.pts_vide ?? globalPtsVide,
      };
    });
    saveBareme.mutate(configs);
  };

  const configuredCount = Object.values(localConfig).filter(c => c.reponse_correcte).length;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              Barème — {program.includes('ecg') || program.includes('ECG') ? 'ECG' : 'MPSI'}
            </CardTitle>
            <CardDescription>
              {nbQuestions} questions · {configuredCount} configurées
            </CardDescription>
          </div>
          <Badge variant={configuredCount === nbQuestions ? 'default' : 'secondary'}>
            {configuredCount}/{nbQuestions}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Barème global */}
        <div className="rounded-lg border bg-muted/40 p-4">
          <p className="text-sm font-medium mb-3">Barème global (appliqué à toutes les questions)</p>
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

        {/* Grille question par question */}
        <ScrollArea className="h-[420px] rounded-md border">
          <div className="p-3 space-y-1">
            {Array.from({ length: nbQuestions }, (_, i) => {
              const qn = i + 1;
              const q = localConfig[qn] ?? {};
              return (
                <div
                  key={qn}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50 transition-colors"
                >
                  {/* Numéro */}
                  <span className="w-8 text-right text-xs text-muted-foreground font-mono shrink-0">
                    {qn}
                  </span>

                  {/* Boutons réponse */}
                  <div className="flex gap-1 flex-1">
                    {REPONSES.map(r => (
                      <button
                        key={r}
                        onClick={() => setReponse(qn, r)}
                        className={cn(
                          'w-8 h-7 rounded text-xs font-semibold border transition-all',
                          q.reponse_correcte === r
                            ? REPONSE_COLORS[r!] + ' ring-2 ring-offset-1 ring-current'
                            : 'bg-background border-border text-muted-foreground hover:border-foreground/40'
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>

                  {/* Pts par question (optionnel, affiché si différent du global) */}
                  <div className="flex items-center gap-1 shrink-0">
                    <Input
                      type="number"
                      step="0.5"
                      value={q.pts_correct ?? globalPtsCorrect}
                      onChange={e => setQPoints(qn, 'pts_correct', Number(e.target.value))}
                      className="h-6 w-12 text-xs px-1 text-center"
                      title="Pts bonne réponse"
                    />
                    <Input
                      type="number"
                      step="0.5"
                      value={q.pts_incorrect ?? globalPtsIncorrect}
                      onChange={e => setQPoints(qn, 'pts_incorrect', Number(e.target.value))}
                      className="h-6 w-12 text-xs px-1 text-center"
                      title="Pts mauvaise réponse"
                    />
                  </div>

                  {/* Indicateur configuré */}
                  {q.reponse_correcte && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>

        <Separator />

        <Button
          className="w-full"
          onClick={handleSave}
          disabled={saveBareme.isPending}
        >
          <Save className="h-4 w-4 mr-2" />
          {saveBareme.isPending ? 'Sauvegarde...' : `Sauvegarder le barème (${nbQuestions} questions)`}
        </Button>
      </CardContent>
    </Card>
  );
}

// Composant wrapper avec onglets ECG / MPSI pour la page admin
export function MathTestBaremeAdminPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-semibold mb-6">Configuration du test de maths</h1>
      <Tabs defaultValue="ecg">
        <TabsList className="mb-4">
          <TabsTrigger value="ecg">Filière ECG (50 questions)</TabsTrigger>
          <TabsTrigger value="mpsi">Filière MPSI (55 questions)</TabsTrigger>
        </TabsList>
        <TabsContent value="ecg">
          <MathTestBaremeAdmin program="prepa-ecg" />
        </TabsContent>
        <TabsContent value="mpsi">
          <MathTestBaremeAdmin program="prepa-mpsi" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
