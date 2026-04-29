import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Users,
  Target,
  TrendingUp,
  Calendar,
  MapPin,
  Euro,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Save,
} from 'lucide-react';
import { useStages, useAllStageEnrollments, useUpdateStage } from '@/hooks/useStages';
import { toast } from 'sonner';

const formatEuros = (cents: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(cents / 100);

const formatDate = (iso: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
};

interface StageObjective {
  stageId: string;
  target: number;
}

const StagesDashboard = () => {
  const { data: stages, isLoading: stagesLoading } = useStages();
  const { data: allEnrollments, isLoading: enrollmentsLoading } = useAllStageEnrollments();
  const updateStage = useUpdateStage();

  const [editingObjective, setEditingObjective] = useState<string | null>(null);
  const [objectiveValue, setObjectiveValue] = useState<string>('');

  // Group enrollments by stage_id (only paid ones)
  const enrollmentsByStage = useMemo(() => {
    if (!allEnrollments) return {};
    const map: Record<string, number> = {};
    allEnrollments.forEach((e) => {
      if (e.payment_status === 'paid' || e.payment_status === 'deposit_paid') {
        map[e.stage_id] = (map[e.stage_id] || 0) + 1;
      }
    });
    return map;
  }, [allEnrollments]);

  // Revenue by stage
  const revenueByStage = useMemo(() => {
    if (!allEnrollments) return {};
    const map: Record<string, number> = {};
    allEnrollments.forEach((e) => {
      if (e.payment_status === 'paid' || e.payment_status === 'deposit_paid') {
        map[e.stage_id] = (map[e.stage_id] || 0) + (e.amount_paid_cents || 0);
      }
    });
    return map;
  }, [allEnrollments]);

  // Only show stages (not archived, and ideally active ones first)
  const sortedStages = useMemo(() => {
    if (!stages) return [];
    return [...stages].sort((a, b) => {
      // Active first
      if (a.status === 'active' && b.status !== 'active') return -1;
      if (a.status !== 'active' && b.status === 'active') return 1;
      // Then by start date
      if (a.start_date && b.start_date) return a.start_date.localeCompare(b.start_date);
      return 0;
    });
  }, [stages]);

  // KPIs
  const totalEnrollments = Object.values(enrollmentsByStage).reduce((s, n) => s + n, 0);
  const totalRevenue = Object.values(revenueByStage).reduce((s, n) => s + n, 0);
  const activeStages = sortedStages.filter((s) => s.status === 'active').length;

  const handleSaveObjective = async (stageId: string) => {
    const val = parseInt(objectiveValue);
    if (isNaN(val) || val < 0) {
      toast.error('Veuillez entrer un nombre valide');
      return;
    }
    try {
      await updateStage.mutateAsync({ id: stageId, max_students: val });
      toast.success('Objectif mis à jour');
      setEditingObjective(null);
    } catch {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  if (stagesLoading || enrollmentsLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground">Chargement du dashboard stages…</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{activeStages}</p>
                <p className="text-xs text-muted-foreground">Stages actifs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalEnrollments}</p>
                <p className="text-xs text-muted-foreground">Inscriptions totales</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Euro className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{formatEuros(totalRevenue)}</p>
                <p className="text-xs text-muted-foreground">Chiffre d'affaires stages</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {sortedStages.filter((s) => s.status === 'active' && s.max_students && enrollmentsByStage[s.id] >= s.max_students).length}
                </p>
                <p className="text-xs text-muted-foreground">Stages complets</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stage Cards with fill rates */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Taux de remplissage par stage</h3>

        {sortedStages.map((stage) => {
          const enrolled = enrollmentsByStage[stage.id] || 0;
          const target = stage.max_students || 0;
          const fillRate = target > 0 ? Math.round((enrolled / target) * 100) : 0;
          const revenue = revenueByStage[stage.id] || 0;
          const isEditing = editingObjective === stage.id;
          const isFull = target > 0 && enrolled >= target;

          return (
            <Card
              key={stage.id}
              className={`bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] ${
                stage.status !== 'active' ? 'opacity-60' : ''
              }`}
            >
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  {/* Stage info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground truncate">{stage.title}</h4>
                      <Badge
                        variant="outline"
                        className={
                          stage.status === 'active'
                            ? 'text-[10px] bg-green-500/10 text-green-400 border-green-500/30'
                            : stage.status === 'full'
                            ? 'text-[10px] bg-orange-500/10 text-orange-400 border-orange-500/30'
                            : 'text-[10px] bg-gray-500/10 text-gray-400 border-gray-500/30'
                        }
                      >
                        {stage.status === 'active' ? 'Actif' : stage.status === 'full' ? 'Complet' : 'Inactif'}
                      </Badge>
                      {isFull && (
                        <Badge className="text-[10px] bg-red-500/10 text-red-400 border-red-500/30">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Complet
                        </Badge>
                      )}
                    </div>
                    {stage.subtitle && (
                      <p className="text-sm text-muted-foreground mb-2">{stage.subtitle}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {stage.dates_text && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {stage.dates_text}
                        </span>
                      )}
                      {!stage.dates_text && stage.start_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {formatDate(stage.start_date)}
                          {stage.end_date && ` → ${formatDate(stage.end_date)}`}
                        </span>
                      )}
                      {stage.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {stage.location}
                        </span>
                      )}
                      {stage.price_cents && (
                        <span className="flex items-center gap-1">
                          <Euro className="w-3 h-3" /> {formatEuros(stage.price_cents)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Fill rate + objective */}
                  <div className="w-full md:w-72 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        <Users className="w-3.5 h-3.5 inline mr-1" />
                        {enrolled} / {target > 0 ? target : '—'}
                      </span>
                      {target > 0 && (
                        <span
                          className={`font-bold ${
                            fillRate >= 100
                              ? 'text-red-400'
                              : fillRate >= 75
                              ? 'text-amber-400'
                              : fillRate >= 50
                              ? 'text-blue-400'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {fillRate}%
                        </span>
                      )}
                    </div>
                    {target > 0 ? (
                      <Progress
                        value={Math.min(fillRate, 100)}
                        className="h-2"
                      />
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-amber-400/70">
                        <AlertTriangle className="w-3 h-3" /> Objectif non défini
                      </div>
                    )}

                    {/* Objective edit */}
                    <div className="flex items-center gap-2">
                      {isEditing ? (
                        <>
                          <Input
                            type="number"
                            min={0}
                            value={objectiveValue}
                            onChange={(e) => setObjectiveValue(e.target.value)}
                            className="h-7 w-20 text-xs"
                            placeholder="Objectif"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveObjective(stage.id);
                              if (e.key === 'Escape') setEditingObjective(null);
                            }}
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2"
                            onClick={() => handleSaveObjective(stage.id)}
                          >
                            <Save className="w-3 h-3" />
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            setEditingObjective(stage.id);
                            setObjectiveValue(String(stage.max_students || ''));
                          }}
                        >
                          <Edit2 className="w-3 h-3 mr-1" />
                          {target > 0 ? 'Modifier objectif' : 'Définir objectif'}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Revenue */}
                  <div className="text-right md:w-28">
                    <p className="text-lg font-bold text-foreground">{formatEuros(revenue)}</p>
                    <p className="text-xs text-muted-foreground">CA généré</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {sortedStages.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">Aucun stage configuré</div>
        )}
      </div>
    </div>
  );
};

export default StagesDashboard;
