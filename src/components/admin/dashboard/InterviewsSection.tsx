import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Interview {
  id: string;
  interview_date: string;
  program: string;
  contacts: { first_name: string; last_name: string } | null;
}

export default function InterviewsSection({ interviews }: { interviews: Interview[] }) {
  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader>
        <CardTitle className="text-foreground font-serif flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Entretiens de la semaine ({interviews.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {interviews.length > 0 ? (
          <div className="space-y-3">
            {interviews.map((interview) => (
              <div key={interview.id} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(220,20%,18%)]">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">
                    {interview.contacts?.first_name} {interview.contacts?.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">{interview.program}</p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-400 flex-shrink-0">
                  {format(new Date(interview.interview_date), "EEE d MMM 'à' HH:mm", { locale: fr })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">Aucun entretien prévu cette semaine</p>
        )}
      </CardContent>
    </Card>
  );
}
