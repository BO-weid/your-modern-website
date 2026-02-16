import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';

const PIPELINE_STATUSES = [
  { key: 'en_cours', label: 'En cours', color: 'bg-yellow-500' },
  { key: 'complete', label: 'Complète', color: 'bg-blue-500' },
  { key: 'entretien_fixe', label: 'Entretien fixé', color: 'bg-purple-500' },
  { key: 'entretien_planifie', label: 'Entretien planifié', color: 'bg-violet-500' },
  { key: 'entretien_passe', label: 'Entretien passé', color: 'bg-indigo-500' },
  { key: 'proposition_acceptation', label: 'Proposition', color: 'bg-cyan-500' },
  { key: 'proposition_acceptee', label: 'Prop. acceptée', color: 'bg-teal-500' },
  { key: 'acompte_verse', label: 'Acompte versé', color: 'bg-emerald-500' },
  { key: 'accepte', label: 'Accepté', color: 'bg-green-500' },
  { key: 'inscription_finalisee', label: 'Inscrit', color: 'bg-green-600' },
  { key: 'refuse', label: 'Refusé', color: 'bg-red-500' },
  { key: 'liste_attente', label: 'Liste d\'attente', color: 'bg-amber-500' },
  { key: 'abandonne', label: 'Abandonné', color: 'bg-gray-500' },
];

export default function CandidaturePipeline({ counts }: { counts: Record<string, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const activeStatuses = PIPELINE_STATUSES.filter((s) => (counts[s.key] || 0) > 0);

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader>
        <CardTitle className="text-foreground font-serif flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          Pipeline Candidatures
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activeStatuses.map((status) => {
            const count = counts[status.key] || 0;
            const pct = Math.round((count / total) * 100);

            return (
              <div key={status.key} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{status.label}</span>
                  <span className="text-foreground font-medium">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-[hsl(220,20%,20%)]">
                  <div className={`h-full rounded-full ${status.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <Link to="/admin/candidatures" className="block mt-4 text-sm text-primary hover:underline">
          Voir toutes les candidatures →
        </Link>
      </CardContent>
    </Card>
  );
}
