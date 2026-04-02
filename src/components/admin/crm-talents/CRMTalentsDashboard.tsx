import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Phone, Flame, Users, CalendarCheck, Clock } from 'lucide-react';
import { isToday, isPast, isTomorrow } from 'date-fns';
import type { CRMTalent } from './CRMTalentsTable';

interface CRMTalentsDashboardProps {
  talents: CRMTalent[];
  onTalentClick?: (talent: CRMTalent) => void;
}

const CRMTalentsDashboard = ({ talents, onTalentClick }: CRMTalentsDashboardProps) => {
  const kpis = useMemo(() => {
    // À rappeler aujourd'hui: date_next_step is today or overdue
    const todayFollowUps = talents.filter(t => {
      if (!t.date_next_step) return false;
      const d = new Date(t.date_next_step);
      return isToday(d) || isPast(d);
    });

    const tomorrowFollowUps = talents.filter(t => {
      if (!t.date_next_step) return false;
      return isTomorrow(new Date(t.date_next_step));
    });

    // Leads chauds: priorité haute ou qualification spécifique
    const hotLeads = talents.filter(t => {
      const prio = t.priorite?.toLowerCase();
      const qual = t.qualification?.toLowerCase();
      return (
        prio === 'haute' || prio === 'high' || prio === 'urgente' ||
        qual === 'qualifié' || qual === 'chaud' || qual === 'hot'
      );
    }).slice(0, 8);

    // Nouveaux leads (sans qualification)
    const unqualified = talents.filter(t => !t.qualification || t.qualification === 'A qualifier');

    // Par statut
    const byStatus: Record<string, number> = {};
    talents.forEach(t => {
      const s = t.statut_contact || 'Non défini';
      byStatus[s] = (byStatus[s] || 0) + 1;
    });

    return { todayFollowUps, tomorrowFollowUps, hotLeads, unqualified, byStatus };
  }, [talents]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      {/* À rappeler aujourd'hui */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Phone className="h-4 w-4 text-orange-400" />
            À rappeler aujourd'hui
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">
              {kpis.todayFollowUps.length}
            </span>
            {kpis.tomorrowFollowUps.length > 0 && (
              <span className="text-sm text-muted-foreground">
                +{kpis.tomorrowFollowUps.length} demain
              </span>
            )}
          </div>
          {kpis.todayFollowUps.length > 0 ? (
            <div className="mt-3 space-y-1.5 max-h-24 overflow-y-auto">
              {kpis.todayFollowUps.slice(0, 3).map(t => (
                <div
                  key={t.id}
                  className="text-xs flex items-center justify-between p-1.5 rounded bg-orange-500/10 cursor-pointer hover:bg-orange-500/20"
                  onClick={() => onTalentClick?.(t)}
                >
                  <span className="text-foreground truncate">
                    {t.prenom} {t.nom}
                  </span>
                  {t.discipline && (
                    <Badge variant="outline" className="text-[10px] px-1 py-0">
                      {t.discipline}
                    </Badge>
                  )}
                </div>
              ))}
              {kpis.todayFollowUps.length > 3 && (
                <p className="text-[10px] text-muted-foreground">
                  +{kpis.todayFollowUps.length - 3} autres
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
              <CalendarCheck className="h-3 w-3" /> Tout est à jour !
            </p>
          )}
        </CardContent>
      </Card>

      {/* Leads chauds */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Flame className="h-4 w-4 text-red-400" />
            Leads chauds
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">
              {kpis.hotLeads.length}
            </span>
            <span className="text-sm text-muted-foreground">à prioriser</span>
          </div>
          {kpis.hotLeads.length > 0 ? (
            <div className="mt-3 space-y-1.5 max-h-24 overflow-y-auto">
              {kpis.hotLeads.slice(0, 3).map(t => (
                <div
                  key={t.id}
                  className="text-xs flex items-center justify-between p-1.5 rounded bg-red-500/10 cursor-pointer hover:bg-red-500/20"
                  onClick={() => onTalentClick?.(t)}
                >
                  <span className="text-foreground truncate">
                    {t.prenom} {t.nom}
                  </span>
                  <Flame className="h-3 w-3 text-red-400" />
                </div>
              ))}
              {kpis.hotLeads.length > 3 && (
                <p className="text-[10px] text-muted-foreground">
                  +{kpis.hotLeads.length - 3} autres
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Clock className="h-3 w-3" /> Pas de leads chauds détectés
            </p>
          )}
        </CardContent>
      </Card>

      {/* Total talents */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-400" />
            Total talents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{talents.length}</span>
          </div>
          <div className="mt-3 space-y-1 max-h-24 overflow-y-auto">
            {Object.entries(kpis.byStatus).slice(0, 4).map(([status, count]) => (
              <div key={status} className="text-xs flex items-center justify-between">
                <span className="text-muted-foreground truncate">{status}</span>
                <span className="text-foreground font-medium">{count}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* À qualifier */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-yellow-400" />
            À qualifier
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{kpis.unqualified.length}</span>
            <span className="text-sm text-muted-foreground">leads</span>
          </div>
          {kpis.unqualified.length > 0 ? (
            <div className="mt-3 space-y-1.5 max-h-24 overflow-y-auto">
              {kpis.unqualified.slice(0, 3).map(t => (
                <div
                  key={t.id}
                  className="text-xs flex items-center justify-between p-1.5 rounded bg-yellow-500/10 cursor-pointer hover:bg-yellow-500/20"
                  onClick={() => onTalentClick?.(t)}
                >
                  <span className="text-foreground truncate">
                    {t.prenom} {t.nom}
                  </span>
                  {t.source && (
                    <Badge variant="outline" className="text-[10px] px-1 py-0">
                      {t.source}
                    </Badge>
                  )}
                </div>
              ))}
              {kpis.unqualified.length > 3 && (
                <p className="text-[10px] text-muted-foreground">
                  +{kpis.unqualified.length - 3} autres
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
              <CalendarCheck className="h-3 w-3" /> Tous qualifiés !
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CRMTalentsDashboard;
