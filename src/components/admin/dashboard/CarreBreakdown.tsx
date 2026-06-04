import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

type Row = {
  niveau_inscription: string | null;
  option_maths_cube: string | null;
  option_choisie: string | null;
  lv1: string | null;
  lv2: string | null;
};

function norm(v: string | null | undefined) {
  return (v || '').trim().toLowerCase();
}

function tally(rows: Row[], pick: (r: Row) => string | null) {
  const counts: Record<string, number> = {};
  rows.forEach((r) => {
    const raw = pick(r);
    const key = raw && raw.trim() ? raw.trim().replace(/\b\w/g, (c) => c.toUpperCase()) : 'Non renseigné';
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function Block({ title, entries }: { title: string; entries: [string, number][] }) {
  const total = entries.reduce((a, [, n]) => a + n, 0);
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{title}</p>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">—</p>
      ) : (
        <ul className="space-y-1">
          {entries.map(([k, n]) => (
            <li key={k} className="flex items-center justify-between text-sm">
              <span className="text-foreground">{k}</span>
              <span className="text-muted-foreground tabular-nums">
                {n} <span className="opacity-60">({total > 0 ? Math.round((n / total) * 100) : 0}%)</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CarreBreakdown() {
  const { data } = useQuery({
    queryKey: ['dashboard-ecg-carre-breakdown'],
    queryFn: async () => {
      const { data } = await supabase
        .from('inscriptions_finales')
        .select('niveau_inscription, option_maths_cube, option_choisie, lv1, lv2, programme')
        .eq('programme', 'ECG')
        .in('niveau_inscription', ['carre', 'cube']);
      return (data || []) as Row[];
    },
  });

  const rows = data || [];
  const carre = rows.filter((r) => norm(r.niveau_inscription) === 'carre');
  const cube = rows.filter((r) => norm(r.niveau_inscription) === 'cube');

  const render = (label: string, list: Row[]) => (
    <div className="rounded-lg bg-[hsl(220,20%,18%)] p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-foreground">{label}</h4>
        <span className="text-sm text-muted-foreground">{list.length} étudiant{list.length > 1 ? 's' : ''}</span>
      </div>
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun étudiant pour le moment</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <Block title="Maths" entries={tally(list, (r) => r.option_maths_cube)} />
          <Block title="Option (ESH/HGG)" entries={tally(list, (r) => r.option_choisie)} />
          <Block title="LV1" entries={tally(list, (r) => r.lv1)} />
          <Block title="LV2" entries={tally(list, (r) => r.lv2)} />
        </div>
      )}
    </div>
  );

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader>
        <CardTitle className="text-foreground font-serif flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          ECG Carré & Cube — répartition
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {render('Carré (2ᵉ année)', carre)}
        {render('Cube (3ᵉ année)', cube)}
      </CardContent>
    </Card>
  );
}
