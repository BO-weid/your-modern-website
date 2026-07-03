import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, PhoneCall, Users, GraduationCap, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatData {
  current: number;
  previous: number;
}

interface FollowUpStatData extends StatData {
  attemptsCurrent: number;
  attemptsPrevious: number;
}

interface WeeklyStatCardsProps {
  leads: StatData;
  followUps: FollowUpStatData;
  jpo: StatData;
  candidatures: StatData;
}

function trend(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export default function WeeklyStatCards({ leads, followUps, jpo, candidatures }: WeeklyStatCardsProps) {
  const cards = [
    { key: 'leads', label: 'Nouveaux leads', icon: BookOpen, color: 'bg-blue-500/10 text-blue-400', data: leads, sub: null as string | null },
    {
      key: 'followUps',
      label: 'Leads joints',
      icon: PhoneCall,
      color: 'bg-green-500/10 text-green-400',
      data: { current: followUps.current, previous: followUps.previous },
      sub:
        followUps.attemptsCurrent > 0
          ? `${followUps.attemptsCurrent} tentatives · ${Math.round((followUps.current / followUps.attemptsCurrent) * 100)}% joints`
          : `${followUps.attemptsCurrent} tentatives`,
    },
    { key: 'jpo', label: 'Inscriptions JPO', icon: Users, color: 'bg-orange-500/10 text-orange-400', data: jpo, sub: null },
    { key: 'candidatures', label: 'Candidatures', icon: GraduationCap, color: 'bg-purple-500/10 text-purple-400', data: candidatures, sub: null },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ key, label, icon: Icon, color, data, sub }) => {
        const { current, previous } = data;
        const t = trend(current, previous);

        return (
          <Card key={key} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-bold text-foreground mt-1">{current}</p>
                    {t !== 0 && (
                      <span className={`flex items-center text-xs ${t > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {t > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {Math.abs(t)}%
                      </span>
                    )}
                  </div>
                  {sub && <p className="text-xs text-muted-foreground mt-1 truncate">{sub}</p>}
                  <p className="text-xs text-muted-foreground mt-1">15j glissants · vs. 15j préc. ({previous})</p>
                </div>
                <div className={`h-12 w-12 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
