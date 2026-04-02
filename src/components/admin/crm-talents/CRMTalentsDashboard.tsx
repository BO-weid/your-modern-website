import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckSquare, CheckCircle, UserPlus, GraduationCap } from 'lucide-react';
import { isToday, subDays, startOfDay } from 'date-fns';
import type { CRMTalent } from './CRMTalentsTable';

interface CRMTalentsDashboardProps {
  talents: CRMTalent[];
  onTalentClick?: (talent: CRMTalent) => void;
}

const CRMTalentsDashboard = ({ talents, onTalentClick }: CRMTalentsDashboardProps) => {
  const kpis = useMemo(() => {
    const today = startOfDay(new Date());
    const thirtyDaysAgo = subDays(today, 30);

    // 1. Tâches du jour (date_next_step = today)
    const todayTasks = talents.filter(t => {
      if (!t.date_next_step) return false;
      return isToday(new Date(t.date_next_step));
    });

    // 2. MQL validés (colonne qualification)
    const mqlValides = talents.filter(t => {
      const q = t.qualification?.trim().toLowerCase();
      return q === 'mql validé';
    });

    // 3. Nouveaux leads (30 derniers jours) — date_contact
    const newLeads30 = talents.filter(t => {
      if (!t.date_contact) return false;
      const d = new Date(t.date_contact);
      return d >= thirtyDaysAgo;
    });

    // 4. Candidatures en cours
    // 4. Candidatures en cours (qualification field, matching Kanban normalization)
    const candidatureColumns = ['Candidature effectuée', 'Entretien planifié', 'Candidature en cours'];
    const candidatures = talents.filter(t => {
      if (!t.qualification?.trim()) return false;
      const q = t.qualification.trim();
      return candidatureColumns.includes(q);
    });

    return { todayTasks, mqlValides, newLeads30, candidatures };
  }, [talents]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      {/* 1. Tâches du jour */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-orange-400" />
            Tâches du jour
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{kpis.todayTasks.length}</span>
          </div>
          {kpis.todayTasks.length > 0 ? (
            <div className="mt-3 space-y-1.5 max-h-24 overflow-y-auto">
              {kpis.todayTasks.slice(0, 3).map(t => (
                <div key={t.id} className="text-xs flex items-center justify-between p-1.5 rounded bg-orange-500/10 cursor-pointer hover:bg-orange-500/20" onClick={() => onTalentClick?.(t)}>
                  <div className="flex-1 min-w-0">
                    <span className="text-foreground truncate block">{t.prenom} {t.nom}</span>
                    {t.next_step && <span className="text-[10px] text-muted-foreground truncate block">{t.next_step}</span>}
                  </div>
                  {t.priorite && (
                    <Badge variant="outline" className={`text-[9px] px-1 py-0 ml-1 shrink-0 ${
                      t.priorite.toLowerCase().includes('p1') ? 'bg-red-500/20 text-red-300 border-red-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>{t.priorite.toLowerCase().includes('p1') ? 'P1' : 'P2'}</Badge>
                  )}
                </div>
              ))}
              {kpis.todayTasks.length > 3 && <p className="text-[10px] text-muted-foreground">+{kpis.todayTasks.length - 3} autres</p>}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mt-2">Aucune tâche aujourd'hui</p>
          )}
        </CardContent>
      </Card>

      {/* 2. MQL validés */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-400" />
            MQL validés
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{kpis.mqlValides.length}</span>
            <span className="text-sm text-muted-foreground">contacts</span>
          </div>
        </CardContent>
      </Card>

      {/* 3. Nouveaux leads (30j) */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-blue-400" />
            Nouveaux leads (30j)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{kpis.newLeads30.length}</span>
            <span className="text-sm text-muted-foreground">contacts</span>
          </div>
        </CardContent>
      </Card>

      {/* 4. Candidatures en cours */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-purple-400" />
            Candidatures en cours
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{kpis.candidatures.length}</span>
            <span className="text-sm text-muted-foreground">contacts</span>
          </div>
          {kpis.candidatures.length > 0 ? (
            <div className="mt-3 space-y-1.5 max-h-24 overflow-y-auto">
              {kpis.candidatures.slice(0, 3).map(t => (
                <div key={t.id} className="text-xs flex items-center justify-between p-1.5 rounded bg-purple-500/10 cursor-pointer hover:bg-purple-500/20" onClick={() => onTalentClick?.(t)}>
                  <span className="text-foreground truncate">{t.prenom} {t.nom}</span>
                  {t.statut_contact && <Badge variant="outline" className="text-[10px] px-1 py-0">{t.statut_contact}</Badge>}
                </div>
              ))}
              {kpis.candidatures.length > 3 && <p className="text-[10px] text-muted-foreground">+{kpis.candidatures.length - 3} autres</p>}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mt-2">Aucune candidature en cours</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CRMTalentsDashboard;
