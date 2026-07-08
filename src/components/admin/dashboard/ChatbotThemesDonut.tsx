import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

interface ThemeRow {
  theme: string;
  count: number;
}

// Couleurs stables par thème (mêmes teintes que les autres graphes du dashboard).
const THEME_COLORS: Record<string, string> = {
  'Bourses & tarifs': 'hsl(217, 91%, 60%)',
  'Admission & concours': 'hsl(142, 71%, 45%)',
  'Hébergement': 'hsl(25, 95%, 53%)',
  'Reconnaissance / CPGE': 'hsl(271, 91%, 65%)',
  'Formations': 'hsl(199, 89%, 48%)',
  'Vie étudiante': 'hsl(48, 96%, 53%)',
  'Autre': 'hsl(220, 9%, 46%)',
};
const colorFor = (theme: string) => THEME_COLORS[theme] ?? 'hsl(220, 9%, 46%)';

const PERIODS = [
  { key: '7', label: '7 j' },
  { key: '30', label: '30 j' },
  { key: 'all', label: 'Tout' },
];

export default function ChatbotThemesDonut() {
  const [period, setPeriod] = useState('30');

  const { data = [], isLoading } = useQuery({
    queryKey: ['chatbot-theme-distribution', period],
    queryFn: async () => {
      let p_from: string | null = null;
      if (period !== 'all') {
        const d = new Date();
        d.setDate(d.getDate() - Number(period));
        p_from = d.toISOString();
      }
      const { data, error } = await supabase.rpc(
        'chatbot_theme_distribution' as never,
        { p_from, p_to: null } as never,
      );
      if (error) throw error;
      return ((data ?? []) as unknown as ThemeRow[]).map((r) => ({
        theme: r.theme,
        count: Number(r.count),
      }));
    },
  });

  const total = useMemo(() => data.reduce((s, r) => s + r.count, 0), [data]);

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-foreground font-serif flex items-center gap-2">
          <PieIcon className="h-5 w-5 text-primary" />
          Thèmes des discussions
        </CardTitle>
        <div className="flex gap-1">
          {PERIODS.map((p) => (
            <Button
              key={p.key}
              size="sm"
              variant={period === p.key ? 'default' : 'outline'}
              className="h-7 px-2 text-xs"
              onClick={() => setPeriod(p.key)}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm py-8 text-center">Chargement…</p>
        ) : total === 0 ? (
          <p className="text-muted-foreground text-sm py-8 text-center">
            Aucune discussion sur cette période.
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Donut */}
            <div className="relative w-[180px] h-[180px] flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="count"
                    nameKey="theme"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {data.map((r) => (
                      <Cell key={r.theme} fill={colorFor(r.theme)} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'hsl(220, 20%, 18%)',
                      border: '1px solid hsl(220, 20%, 28%)',
                      borderRadius: 8,
                      color: 'white',
                      fontSize: 12,
                    }}
                    formatter={(value: number, name: string) => [
                      `${value} (${Math.round((value / total) * 100)}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-semibold text-foreground">{total}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">échanges</span>
              </div>
            </div>

            {/* Légende avec pourcentages */}
            <ul className="flex-1 w-full space-y-1.5">
              {data.map((r) => {
                const pct = Math.round((r.count / total) * 100);
                return (
                  <li key={r.theme} className="flex items-center gap-2 text-sm">
                    <span
                      className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                      style={{ background: colorFor(r.theme) }}
                    />
                    <span className="text-foreground/90 flex-1 truncate">{r.theme}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {r.count} · {pct}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
