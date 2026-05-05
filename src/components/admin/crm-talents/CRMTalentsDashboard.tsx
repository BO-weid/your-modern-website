import { useMemo } from 'react';
import { CheckSquare, CheckCircle, UserPlus, GraduationCap } from 'lucide-react';
import { isToday, subDays, startOfDay } from 'date-fns';
import type { CRMTalent } from './CRMTalentsTable';

interface CRMTalentsDashboardProps {
  talents: CRMTalent[];
  onTalentClick?: (talent: CRMTalent) => void;
}

const KPI_CARD =
  'bg-white border border-[#EAEAEA] rounded-xl p-5 flex items-start gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]';

const CRMTalentsDashboard = ({ talents, onTalentClick }: CRMTalentsDashboardProps) => {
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
      if (!t.date_contact) return false;
      const d = new Date(t.date_contact);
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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {items.map(({ icon: Icon, label, value, iconBg, iconColor, list }) => (
        <div key={label} className={KPI_CARD}>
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
                    onClick={() => onTalentClick?.(t)}
                    className="w-full text-left text-xs text-[#1A1A1A] hover:bg-[#F5F5F3] rounded px-1.5 py-1 truncate block"
                  >
                    {t.prenom} {t.nom}
                    {t.next_step && <span className="text-[#6B6B6B]"> · {t.next_step}</span>}
                  </button>
                ))}
                {list.length > 3 && (
                  <div className="text-[11px] text-[#6B6B6B] px-1.5">+{list.length - 3} autres</div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CRMTalentsDashboard;
