import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  CheckCircle, Wallet, FileText, Calendar, CalendarDays, Clock,
} from 'lucide-react';
import { startOfWeek, endOfWeek } from 'date-fns';

interface CandidaturesDashboardProps {
  candidatures: any[] | undefined;
}

const programs = [
  { key: 'ECG', label: 'Prépa ECG' },
  { key: 'MPSI', label: 'Prépa MPSI/MP' },
  { key: 'Talents', label: 'WeiD Talents' },
];

function matchesProgram(program: string | null, key: string): boolean {
  if (!program) return false;
  const lower = program.toLowerCase();
  if (key === 'ECG') return lower.includes('ecg');
  if (key === 'MPSI') return lower.includes('mpsi') || lower.includes('mp2i') || lower.includes('scientifique');
  if (key === 'Talents') return lower.includes('talent');
  return false;
}

interface StatConfig {
  label: string;
  icon: typeof CheckCircle;
  color: string;
  filter: (c: any) => boolean;
}

const statConfigs: StatConfig[] = [
  {
    label: 'Inscriptions finalisées',
    icon: CheckCircle,
    color: 'bg-green-500/10 text-green-400',
    filter: (c) => c.inscription_finalisee === true,
  },
  {
    label: 'Acomptes versés',
    icon: Wallet,
    color: 'bg-emerald-500/10 text-emerald-400',
    filter: (c) => c.status === 'acompte_verse',
  },
  {
    label: 'Candidatures complètes',
    icon: FileText,
    color: 'bg-blue-500/10 text-blue-400',
    filter: (c) => c.submitted_at != null,
  },
  {
    label: 'Entretiens fixés',
    icon: Calendar,
    color: 'bg-violet-500/10 text-violet-400',
    filter: (c) => c.status === 'entretien_fixe' && c.interview_date != null,
  },
  {
    label: 'Entretiens cette semaine',
    icon: CalendarDays,
    color: 'bg-orange-500/10 text-orange-400',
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
    label: 'Candidatures en cours',
    icon: Clock,
    color: 'bg-yellow-500/10 text-yellow-400',
    filter: (c) => c.status === 'en_cours',
  },
];

export default function CandidaturesDashboard({ candidatures }: CandidaturesDashboardProps) {
  if (!candidatures || candidatures.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
      {statConfigs.map(({ label, icon: Icon, color, filter }) => {
        const matched = candidatures.filter(filter);
        const total = matched.length;
        const byProgram = programs.map((p) => ({
          ...p,
          count: matched.filter((c) => matchesProgram(c.program, p.key)).length,
        }));
        // Count "autres" (not matching any known program)
        const knownCount = byProgram.reduce((s, p) => s + p.count, 0);
        const autresCount = total - knownCount;

        return (
          <Card key={label} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{total}</p>
                </div>
                <div className={`h-11 w-11 rounded-lg ${color} flex items-center justify-center`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {byProgram.map((p) => (
                  <span
                    key={p.key}
                    className="text-xs px-2 py-1 rounded-full bg-[hsl(220,20%,18%)] text-muted-foreground"
                  >
                    {p.label}: <span className="text-foreground font-medium">{p.count}</span>
                  </span>
                ))}
                {autresCount > 0 && (
                  <span className="text-xs px-2 py-1 rounded-full bg-[hsl(220,20%,18%)] text-muted-foreground">
                    Autres: <span className="text-foreground font-medium">{autresCount}</span>
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
