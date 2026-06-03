import { Card, CardContent } from '@/components/ui/card';
import { 
  CheckCircle, Wallet, FileText, Calendar, CalendarDays, Clock,
} from 'lucide-react';
import { startOfWeek, endOfWeek } from 'date-fns';

interface CandidaturesDashboardProps {
  candidatures: any[] | undefined;
}

const programs = [
  { key: 'ECG', label: 'Prépa ECG' },
  { key: 'MPSI', label: 'Prépa Scientifique' },
  { key: 'PCSI', label: 'Prépa PCSI' },
  { key: 'Talents', label: 'WeiD Talents' },
];

function matchesProgram(program: string | null, key: string): boolean {
  if (!program) return false;
  const lower = program.toLowerCase();
  if (key === 'ECG') return lower.includes('ecg');
  if (key === 'MPSI') return lower.includes('mpsi') || lower.includes('mp2i');
  if (key === 'PCSI') return lower.includes('pcsi');
  if (key === 'Talents') return lower.includes('talent');
  return false;
}

interface StatConfig {
  label: string;
  icon: typeof CheckCircle;
  borderColor: string;
  iconColor: string;
  filter: (c: any) => boolean;
}

const statConfigs: StatConfig[] = [
  {
    label: 'Inscriptions finalisées',
    icon: CheckCircle,
    borderColor: 'border-l-green-500',
    iconColor: 'text-green-400',
    filter: (c) => c.inscription_finalisee === true,
  },
  {
    label: 'Acomptes versés',
    icon: Wallet,
    borderColor: 'border-l-emerald-500',
    iconColor: 'text-emerald-400',
    filter: (c) => c.status === 'acompte_verse',
  },
  {
    label: 'Candidatures complètes',
    icon: FileText,
    borderColor: 'border-l-blue-500',
    iconColor: 'text-blue-400',
    filter: (c) => c.submitted_at != null,
  },
  {
    label: 'Entretiens fixés',
    icon: Calendar,
    borderColor: 'border-l-violet-500',
    iconColor: 'text-violet-400',
    filter: (c) => c.status === 'entretien_fixe' && c.interview_date != null,
  },
  {
    label: 'Entretiens cette semaine',
    icon: CalendarDays,
    borderColor: 'border-l-orange-500',
    iconColor: 'text-orange-400',
    filter: (c) => {
      if (!c.interview_date) return false;
      const now = new Date();
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
      const d = new Date(c.interview_date);
      return d >= weekStart && d <= weekEnd;
    },
  },
  {
    label: 'Entretiens passés',
    icon: CheckCircle,
    borderColor: 'border-l-purple-500',
    iconColor: 'text-purple-400',
    filter: (c) => c.status === 'entretien_passe' || (c.interview_date && new Date(c.interview_date) < new Date() && c.status !== 'entretien_fixe'),
  },
  {
    label: 'Candidatures en cours',
    icon: Clock,
    borderColor: 'border-l-yellow-500',
    iconColor: 'text-yellow-400',
    filter: (c) => c.status === 'en_cours',
  },
];

export default function CandidaturesDashboard({ candidatures }: CandidaturesDashboardProps) {
  if (!candidatures || candidatures.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
      {statConfigs.map(({ label, icon: Icon, borderColor, iconColor, filter }) => {
        const matched = candidatures.filter(filter);
        const total = matched.length;
        const byProgram = programs.map((p) => ({
          ...p,
          count: matched.filter((c) => matchesProgram(c.program, p.key)).length,
        }));
        const knownCount = byProgram.reduce((s, p) => s + p.count, 0);
        const autresCount = total - knownCount;

        return (
          <Card key={label} className={`bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] border-l-4 ${borderColor}`}>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`h-4 w-4 ${iconColor}`} />
                <p className={`text-sm font-medium ${iconColor}`}>{label}</p>
              </div>
              <p className="text-3xl font-bold text-foreground">{total}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground">
                {byProgram.map((p) => (
                  <span key={p.key}>
                    {p.label}: <span className="text-foreground font-medium">{p.count}</span>
                  </span>
                ))}
                {autresCount > 0 && (
                  <span>
                    Autres: <span className="text-foreground font-medium">{autresCount}</span>
                  </span>
                )}
              </div>
              {label === 'Inscriptions finalisées' && (() => {
                const eshCount = matched.filter(c => c.majeures?.some((m: string) => m.toLowerCase().includes('esh'))).length;
                const hggCount = matched.filter(c => c.majeures?.some((m: string) => m.toLowerCase().includes('hgg'))).length;
                return (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground border-t border-[hsl(220,20%,20%)] pt-2">
                    <span>ESH: <span className="text-foreground font-medium">{eshCount}</span></span>
                    <span>HGG: <span className="text-foreground font-medium">{hggCount}</span></span>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
