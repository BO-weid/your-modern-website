import { useMemo, useState } from 'react';
import { CheckSquare, CheckCircle, UserPlus, GraduationCap, Mail, Phone, MessageSquare, Calendar as CalendarIcon, Clock, Check, ExternalLink } from 'lucide-react';
import { isToday, subDays, startOfDay, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { CRMTalent } from './CRMTalentsTable';

interface CRMTalentsDashboardProps {
  talents: CRMTalent[];
  onTalentClick?: (talent: CRMTalent) => void;
}

const KPI_CARD =
  'bg-white border border-[#EAEAEA] rounded-xl p-5 flex items-start gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]';

const PRIORITY_RANK = (p?: string | null) => {
  if (!p) return 99;
  if (p.startsWith('P1')) return 1;
  if (p.startsWith('P2')) return 2;
  if (p.startsWith('P3')) return 3;
  return 99;
};

const PRIORITY_BADGE: Record<string, string> = {
  P1: 'bg-[#D9EFD9] text-[#2F6B2F] border-[#BFE0BF]',
  P2: 'bg-[#D6E4F5] text-[#1E4A8C] border-[#BBD0EC]',
  P3: 'bg-[#EADEF5] text-[#6B3FA0] border-[#D6C4ED]',
};

const ACTION_TYPES = [
  { value: 'Appel', icon: Phone },
  { value: 'Appel si pas de réponse', icon: Phone },
  { value: 'Mail', icon: Mail },
  { value: 'Mail followup', icon: Mail },
  { value: 'Mail si appel manqué', icon: Mail },
  { value: 'SMS', icon: MessageSquare },
  { value: 'RDV', icon: CalendarIcon },
];

const actionIcon = (next: string | null) => {
  if (!next) return Clock;
  const lower = next.toLowerCase();
  if (lower.includes('mail')) return Mail;
  if (lower.includes('sms') || lower.includes('message')) return MessageSquare;
  if (lower.includes('rdv') || lower.includes('rendez')) return CalendarIcon;
  if (lower.includes('appel') || lower.includes('call')) return Phone;
  return Clock;
};

const actionColor = (next: string | null) => {
  if (!next) return 'bg-gray-100 text-gray-600';
  const lower = next.toLowerCase();
  if (lower.includes('mail')) return 'bg-blue-100 text-blue-700';
  if (lower.includes('sms') || lower.includes('message')) return 'bg-amber-100 text-amber-700';
  if (lower.includes('rdv') || lower.includes('rendez')) return 'bg-teal-100 text-teal-700';
  if (lower.includes('appel') || lower.includes('call')) return 'bg-green-100 text-green-700';
  return 'bg-gray-100 text-gray-600';
};

function TodayTasksSheet({
  open,
  onOpenChange,
  tasks,
  onTalentClick,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  tasks: CRMTalent[];
  onTalentClick?: (t: CRMTalent) => void;
}) {
  const queryClient = useQueryClient();
  const [filterAction, setFilterAction] = useState<string | null>(null);

  const completeMutation = useMutation({
    mutationFn: async (talent: CRMTalent) => {
      const { error } = await supabase
        .from('crm_talents')
        .update({ date_next_step: null, dernier_contact: new Date().toISOString().slice(0, 10) })
        .eq('id', talent.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Tâche marquée comme faite');
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const sorted = useMemo(() => {
    let list = [...tasks];
    if (filterAction) {
      list = list.filter(t => (t.next_step || '').toLowerCase().includes(filterAction.toLowerCase()));
    }
    return list.sort((a, b) => {
      const pa = PRIORITY_RANK(a.priorite);
      const pb = PRIORITY_RANK(b.priorite);
      if (pa !== pb) return pa - pb;
      const da = a.date_next_step ? new Date(a.date_next_step).getTime() : 0;
      const db = b.date_next_step ? new Date(b.date_next_step).getTime() : 0;
      return da - db;
    });
  }, [tasks, filterAction]);

  const presentActions = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach(t => {
      const ns = t.next_step;
      if (!ns) return;
      const match = ACTION_TYPES.find(a => ns.toLowerCase().includes(a.value.toLowerCase()));
      if (match) set.add(match.value);
      else set.add(ns);
    });
    return Array.from(set);
  }, [tasks]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[560px] sm:max-w-[560px] bg-[#FAFAF7] border-l border-[#EAEAEA] p-0 flex flex-col h-screen">
        <SheetHeader className="px-6 pt-5 pb-4 border-b border-[#EAEAEA] bg-white">
          <SheetTitle className="font-serif text-[18px] text-[#1A1A1A]">
            Tâches du jour
            <span className="ml-2 text-[13px] text-[#6B6B6B] font-normal font-sans">
              {format(new Date(), "EEEE d MMMM", { locale: fr })} · {tasks.length} tâche{tasks.length > 1 ? 's' : ''}
            </span>
          </SheetTitle>

          {presentActions.length > 1 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              <button
                onClick={() => setFilterAction(null)}
                className={cn(
                  'text-[11px] px-2.5 py-1 rounded-full border transition-colors',
                  !filterAction
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-white text-[#6B6B6B] border-[#EAEAEA] hover:bg-[#F5F5F3]'
                )}
              >
                Tous
              </button>
              {presentActions.map(a => (
                <button
                  key={a}
                  onClick={() => setFilterAction(a === filterAction ? null : a)}
                  className={cn(
                    'text-[11px] px-2.5 py-1 rounded-full border transition-colors',
                    filterAction === a
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                      : 'bg-white text-[#6B6B6B] border-[#EAEAEA] hover:bg-[#F5F5F3]'
                  )}
                >
                  {a}
                </button>
              ))}
            </div>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2.5">
          {sorted.length === 0 && (
            <div className="text-center py-12 text-[#6B6B6B] text-sm">
              <Check className="h-10 w-10 mx-auto mb-2 text-[#B0B0B0]" />
              Aucune tâche {filterAction ? 'pour ce filtre' : 'à traiter aujourd\'hui'}.
            </div>
          )}

          {sorted.map(t => {
            const Icon = actionIcon(t.next_step);
            const colorCls = actionColor(t.next_step);
            const prKey = (t.priorite || '').slice(0, 2);
            const prCls = PRIORITY_BADGE[prKey] || 'bg-[#EFEFEF] text-[#3F3F3F] border-[#DCDCDC]';
            const time = t.date_next_step
              ? format(new Date(t.date_next_step), 'HH:mm', { locale: fr })
              : null;

            return (
              <div
                key={t.id}
                className="bg-white border border-[#EAEAEA] rounded-lg p-3.5 shadow-sm hover:border-[#D0D0D0] transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center shrink-0', colorCls)}>
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-[13px] text-[#1A1A1A] truncate">
                        {(t.prenom || '') + ' ' + (t.nom || '')}
                      </span>
                      {t.priorite && (
                        <span className={cn('text-[10px] px-1.5 py-0.5 rounded border font-medium', prCls)}>
                          {prKey}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1 text-[12px] text-[#6B6B6B] flex-wrap">
                      {t.next_step && <span className="text-[#1A1A1A]">{t.next_step}</span>}
                      {time && time !== '00:00' && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {time}
                        </span>
                      )}
                      {t.qualification && (
                        <span className="text-[11px] text-[#9CA3AF] truncate">· {t.qualification}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mt-2.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-[11px] bg-white border-[#EAEAEA] text-[#1A1A1A] hover:bg-[#F5F5F3]"
                        onClick={() => completeMutation.mutate(t)}
                        disabled={completeMutation.isPending}
                      >
                        <Check className="h-3 w-3 mr-1" />
                        Marquer comme fait
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-[11px] text-[#6B6B6B] hover:bg-[#F5F5F3] hover:text-[#1A1A1A]"
                        onClick={() => {
                          onTalentClick?.(t);
                          onOpenChange(false);
                        }}
                      >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        Ouvrir la fiche
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}

const CRMTalentsDashboard = ({ talents, onTalentClick }: CRMTalentsDashboardProps) => {
  const [tasksOpen, setTasksOpen] = useState(false);

  const kpis = useMemo(() => {
    const today = startOfDay(new Date());
    const thirtyDaysAgo = subDays(today, 30);

    const todayTasks = talents.filter(t => {
      if (!t.date_next_step) return false;
      return isToday(new Date(t.date_next_step));
    });

    const mqlValides = talents.filter(t => {
      const q = t.qualification?.trim().toLowerCase();
      if (!q) return false;
      return q.includes('mql validé') || q.includes('mql valide');
    });

    const newLeads30 = talents.filter(t => {
      const ref = t.last_activity_at || t.date_contact;
      if (!ref) return false;
      const d = new Date(ref);
      return d >= thirtyDaysAgo;
    });

    const candidatureColumns = ['Candidature effectuée', 'Entretien planifié', 'Candidature en cours'];
    const candidatures = talents.filter(t => {
      if (!t.qualification?.trim()) return false;
      return candidatureColumns.includes(t.qualification.trim());
    });

    return { todayTasks, mqlValides, newLeads30, candidatures };
  }, [talents]);

  const items = [
    {
      icon: CheckSquare,
      label: 'Tâches du jour',
      value: kpis.todayTasks.length,
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
      list: kpis.todayTasks,
      clickable: true,
    },
    {
      icon: CheckCircle,
      label: 'MQL validés',
      value: kpis.mqlValides.length,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
    },
    {
      icon: UserPlus,
      label: 'Nouveaux leads (30j)',
      value: kpis.newLeads30.length,
      iconBg: 'bg-sky-100',
      iconColor: 'text-sky-600',
    },
    {
      icon: GraduationCap,
      label: 'Candidatures en cours',
      value: kpis.candidatures.length,
      iconBg: 'bg-violet-100',
      iconColor: 'text-violet-600',
    },
  ];

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {items.map(({ icon: Icon, label, value, iconBg, iconColor, list, clickable }) => {
          const cardClass = cn(
            KPI_CARD,
            clickable &&
              'cursor-pointer hover:border-[#D0D0D0] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] hover:bg-[#FDFCFA] transition-all'
          );
          const onCardClick = clickable ? () => setTasksOpen(true) : undefined;
          return (
            <div
              key={label}
              className={cardClass}
              onClick={onCardClick}
              role={clickable ? 'button' : undefined}
              tabIndex={clickable ? 0 : undefined}
              onKeyDown={
                clickable
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setTasksOpen(true);
                      }
                    }
                  : undefined
              }
            >
              <div className={`${iconBg} ${iconColor} w-10 h-10 rounded-lg flex items-center justify-center shrink-0`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-3xl font-semibold text-[#1A1A1A] leading-none">{value}</div>
                <div className="text-sm text-[#6B6B6B] mt-1.5">{label}</div>
                {list && list.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {list.slice(0, 3).map(t => (
                      <button
                        key={t.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTalentClick?.(t);
                        }}
                        className="w-full text-left text-xs text-[#1A1A1A] hover:bg-[#F5F5F3] rounded px-1.5 py-1 truncate block"
                      >
                        {t.prenom} {t.nom}
                        {t.next_step && <span className="text-[#6B6B6B]"> · {t.next_step}</span>}
                      </button>
                    ))}
                    {list.length > 3 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setTasksOpen(true);
                        }}
                        className="text-[11px] text-[#1A1A1A] underline underline-offset-2 px-1.5 hover:text-black"
                      >
                        +{list.length - 3} autres
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <TodayTasksSheet
        open={tasksOpen}
        onOpenChange={setTasksOpen}
        tasks={kpis.todayTasks}
        onTalentClick={onTalentClick}
      />
    </>
  );
};

export default CRMTalentsDashboard;
