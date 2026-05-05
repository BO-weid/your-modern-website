import { useMemo, useState } from 'react';
import { format, startOfWeek, addDays, subWeeks, addWeeks, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CRMTalent } from './CRMTalentsTable';

interface Props {
  talents: CRMTalent[];
  onTalentClick?: (talent: CRMTalent) => void;
}

const getPriorityStyle = (priorite: string | null) => {
  const p = priorite?.trim().toLowerCase() || '';
  if (p.includes('p1') || p === 'mql' || p.includes('p1 mql'))
    return 'border-l-4 border-l-[#EF4444] bg-[#FCE4E4]';
  if (p.includes('p2') || p.includes('potentiel'))
    return 'border-l-4 border-l-[#F59E0B] bg-[#FBF1C7]';
  return 'border-l-4 border-l-[#D4D4D4] bg-[#F5F5F3]';
};

const getPriorityBadge = (priorite: string | null) => {
  const p = priorite?.trim().toLowerCase() || '';
  if (p.includes('p1') || p === 'mql' || p.includes('p1 mql'))
    return <span className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded font-medium bg-[#FCE4E4] text-[#A8302D]">P1 MQL</span>;
  if (p.includes('p2') || p.includes('potentiel'))
    return <span className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded font-medium bg-[#FBF1C7] text-[#8A6A12]">P2 Potentiel</span>;
  return null;
};

export default function CRMTalentsWeeklyCalendar({ talents, onTalentClick }: Props) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  }, [weekStart]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, CRMTalent[]>();
    days.forEach(day => {
      const key = format(day, 'yyyy-MM-dd');
      const tasksForDay = talents.filter(t => {
        if (!t.date_next_step) return false;
        try {
          return isSameDay(new Date(t.date_next_step), day);
        } catch { return false; }
      });
      map.set(key, tasksForDay);
    });
    return map;
  }, [talents, days]);

  const today = new Date();

  return (
    <div className="space-y-3">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setWeekStart(subWeeks(weekStart, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium text-foreground">
            {format(weekStart, 'd MMM', { locale: fr })} — {format(addDays(weekStart, 6), 'd MMM yyyy', { locale: fr })}
          </span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setWeekStart(addWeeks(weekStart, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
          Aujourd'hui
        </Button>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px bg-[hsl(220,20%,18%)] rounded-lg overflow-hidden border border-[hsl(220,20%,18%)]">
        {days.map(day => {
          const key = format(day, 'yyyy-MM-dd');
          const dayTasks = tasksByDay.get(key) || [];
          const isToday = isSameDay(day, today);

          return (
            <div key={key} className="bg-[hsl(220,20%,12%)] min-h-[200px] flex flex-col">
              {/* Day header */}
              <div className={`px-2 py-1.5 text-center border-b border-[hsl(220,20%,18%)] ${isToday ? 'bg-blue-600/20' : ''}`}>
                <div className="text-[10px] uppercase text-muted-foreground">
                  {format(day, 'EEE', { locale: fr })}
                </div>
                <div className={`text-sm font-semibold ${isToday ? 'text-blue-400' : 'text-foreground'}`}>
                  {format(day, 'd')}
                </div>
                {dayTasks.length > 0 && (
                  <div className="text-[9px] text-muted-foreground">{dayTasks.length} tâche{dayTasks.length > 1 ? 's' : ''}</div>
                )}
              </div>

              {/* Tasks */}
              <div className="flex-1 p-1 space-y-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 420px)' }}>
                {dayTasks.map(task => (
                  <div
                    key={task.id}
                    className={`p-1.5 rounded cursor-pointer hover:opacity-80 transition-opacity ${getPriorityStyle(task.priorite)}`}
                    onClick={() => onTalentClick?.(task)}
                  >
                    <div className="text-[11px] font-medium text-foreground truncate">
                      {task.prenom} {task.nom}
                    </div>
                    {task.next_step && (
                      <div className="text-[10px] text-muted-foreground truncate mt-0.5">
                        {task.next_step}
                      </div>
                    )}
                    <div className="mt-1">
                      {getPriorityBadge(task.priorite)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
