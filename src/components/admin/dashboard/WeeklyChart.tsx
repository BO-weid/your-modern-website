import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';

interface WeekData {
  label: string;
  brochures: number;
  followUps: number;
  jpo: number;
  candidatures: number;
}

const chartConfig = {
  brochures: { label: 'Leads brochure', color: 'hsl(217, 91%, 60%)' },
  followUps: { label: 'Leads rappelés', color: 'hsl(142, 71%, 45%)' },
  jpo: { label: 'Inscriptions JPO', color: 'hsl(25, 95%, 53%)' },
  candidatures: { label: 'Candidatures', color: 'hsl(271, 91%, 65%)' },
};

export default function WeeklyChart({ data }: { data: WeekData[] }) {
  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader>
        <CardTitle className="text-foreground font-serif flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Évolution hebdomadaire (8 semaines)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 25%)" />
            <XAxis dataKey="label" tick={{ fill: 'hsl(220, 10%, 60%)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'hsl(220, 10%, 60%)', fontSize: 12 }} allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="brochures" fill="var(--color-brochures)" radius={[2, 2, 0, 0]} />
            <Bar dataKey="followUps" fill="var(--color-followUps)" radius={[2, 2, 0, 0]} />
            <Bar dataKey="jpo" fill="var(--color-jpo)" radius={[2, 2, 0, 0]} />
            <Bar dataKey="candidatures" fill="var(--color-candidatures)" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
