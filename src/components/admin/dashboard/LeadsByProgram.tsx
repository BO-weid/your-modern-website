import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen } from 'lucide-react';

const PROGRAMS = ['Prépa ECG', 'Prépa Scientifique', 'School of Talents', 'Autres'];
const COLORS = ['bg-blue-500', 'bg-emerald-500', 'bg-orange-500', 'bg-gray-500'];

interface LeadsByProgramProps {
  brochuresByProgram: Record<string, number>;
}

export default function LeadsByProgram({ brochuresByProgram }: LeadsByProgramProps) {
  const total = Object.values(brochuresByProgram).reduce((a, b) => a + b, 0) || 1;

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader>
        <CardTitle className="text-foreground font-serif flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          Leads par filière (semaine)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {PROGRAMS.map((prog, i) => {
            const count = brochuresByProgram[prog] || 0;
            const pct = Math.round((count / total) * 100);

            return (
              <div key={prog} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{prog}</span>
                  <span className="text-foreground font-medium">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-[hsl(220,20%,20%)]">
                  <div className={`h-full rounded-full ${COLORS[i]}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
