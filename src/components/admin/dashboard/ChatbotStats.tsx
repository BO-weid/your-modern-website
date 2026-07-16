import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieIcon, MessageSquare, Users, UserCheck, TrendingUp, Sparkles } from 'lucide-react';

// Ligne de conversation minimale nécessaire aux stats.
interface Row {
  session_id: string | null;
  created_at: string;
  lead_captured: boolean;
  theme: string | null;
}

const THEME_COLORS: Record<string, string> = {
  'Bourses & tarifs': 'hsl(217, 91%, 60%)',
  'Admission & concours': 'hsl(142, 71%, 45%)',
  'Hébergement': 'hsl(25, 95%, 53%)',
  'Reconnaissance / CPGE': 'hsl(271, 91%, 65%)',
  'Formations': 'hsl(199, 89%, 48%)',
  'Vie étudiante': 'hsl(48, 96%, 53%)',
  'Autre': 'hsl(220, 9%, 46%)',
};
const colorFor = (t: string) => THEME_COLORS[t] ?? 'hsl(220, 9%, 46%)';

const PERIODS = [
  { key: '7', label: '7 j', days: 7 },
  { key: '30', label: '30 j', days: 30 },
  { key: 'all', label: 'Tout', days: null as number | null },
];

function StatCard({ icon, label, value, hint }: {
  icon: React.ReactNode; label: string; value: string | number; hint?: string;
}) {
  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
          {icon}
          <span>{label}</span>
        </div>
        <div className="text-2xl font-semibold text-foreground">{value}</div>
        {hint && <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>}
      </CardContent>
    </Card>
  );
}

export default function ChatbotStats({ rows, loading }: { rows: Row[]; loading?: boolean }) {
  const [period, setPeriod] = useState('all');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Conversations pas encore classées (thème vide) — sur l'ensemble, pas la période.
  const unclassified = useMemo(
    () => rows.filter((r) => !(r.theme && r.theme.trim())).length,
    [rows],
  );

  // Déclenche le classement des anciennes conversations (Edge Function, réservée admin).
  const runBackfill = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const { data, error } = await supabase.functions.invoke('weid-classify-backfill');
      if (error) throw error;
      const { classified, remaining } = (data ?? {}) as { classified: number; remaining: number };
      setMsg(
        remaining > 0
          ? `${classified} classée(s), ${remaining} restante(s) — recliquez pour continuer.`
          : `${classified} classée(s). Terminé ✓`,
      );
      await queryClient.invalidateQueries({ queryKey: ['chatbot_conversations'] });
    } catch (e) {
      setMsg('Erreur : ' + (e instanceof Error ? e.message : 'échec du classement.'));
    } finally {
      setBusy(false);
    }
  };

  const filtered = useMemo(() => {
    const p = PERIODS.find((x) => x.key === period);
    if (!p?.days) return rows;
    const cutoff = Date.now() - p.days * 86_400_000;
    return rows.filter((r) => new Date(r.created_at).getTime() >= cutoff);
  }, [rows, period]);

  // Stats générales
  const stats = useMemo(() => {
    const sessions = new Set<string>();
    const converted = new Set<string>();
    filtered.forEach((r) => {
      if (!r.session_id) return;
      sessions.add(r.session_id);
      if (r.lead_captured) converted.add(r.session_id);
    });
    const conversations = sessions.size;
    const questions = filtered.length;
    const leads = converted.size;
    const rate = conversations ? Math.round((leads / conversations) * 100) : 0;
    return { conversations, questions, leads, rate };
  }, [filtered]);

  // Répartition par thème — on N'AFFICHE QUE les vrais thèmes : on exclut les
  // conversations non classées (thème vide) ET la catégorie "Autre", pour ne pas
  // fausser le camembert (les anciennes non classées tombaient toutes dans "Autre").
  const themeData = useMemo(() => {
    const m = new Map<string, number>();
    filtered.forEach((r) => {
      const t = (r.theme && r.theme.trim()) || '';
      if (!t || t === 'Autre') return;
      m.set(t, (m.get(t) ?? 0) + 1);
    });
    return Array.from(m.entries())
      .map(([theme, count]) => ({ theme, count }))
      .sort((a, b) => b.count - a.count);
  }, [filtered]);

  const total = themeData.reduce((s, r) => s + r.count, 0);

  return (
    <div className="space-y-4">
      {/* Bouton de classement + sélecteur de période */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {unclassified > 0 ? (
          <Button
            size="sm"
            variant="outline"
            className="h-7 px-2 text-xs gap-1"
            disabled={busy}
            onClick={runBackfill}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {busy ? 'Classification…' : `Classer les anciennes (${unclassified})`}
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Toutes les conversations sont classées.</span>
        )}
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
      </div>
      {msg && <p className="text-xs text-muted-foreground">{msg}</p>}

      {/* Cartes de stats générales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<Users className="h-4 w-4" />} label="Conversations" value={stats.conversations} hint="visiteurs distincts" />
        <StatCard icon={<MessageSquare className="h-4 w-4" />} label="Questions" value={stats.questions} hint="messages envoyés" />
        <StatCard icon={<UserCheck className="h-4 w-4" />} label="Leads" value={stats.leads} hint="formulaire rempli" />
        <StatCard icon={<TrendingUp className="h-4 w-4" />} label="Taux de conversion" value={`${stats.rate} %`} hint="leads / conversations" />
      </div>

      {/* Camembert des thèmes */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader>
          <CardTitle className="text-foreground font-serif flex items-center gap-2">
            <PieIcon className="h-5 w-5 text-primary" />
            Thèmes des discussions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-sm py-8 text-center">Chargement…</p>
          ) : total === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">
              Aucune conversation classée sur cette période (hors « Autre »). Utilisez « Classer les anciennes » pour classer l'historique.
            </p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-[180px] h-[180px] flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={themeData} dataKey="count" nameKey="theme" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
                      {themeData.map((r) => (
                        <Cell key={r.theme} fill={colorFor(r.theme)} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'hsl(220, 20%, 18%)', border: '1px solid hsl(220, 20%, 28%)', borderRadius: 8, color: 'white', fontSize: 12 }}
                      formatter={(value: number, name: string) => [`${value} (${Math.round((value / total) * 100)}%)`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-semibold text-foreground">{total}</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wide">classées</span>
                </div>
              </div>
              <ul className="flex-1 w-full space-y-1.5">
                {themeData.map((r) => {
                  const pct = Math.round((r.count / total) * 100);
                  return (
                    <li key={r.theme} className="flex items-center gap-2 text-sm">
                      <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: colorFor(r.theme) }} />
                      <span className="text-foreground/90 flex-1 truncate">{r.theme}</span>
                      <span className="text-muted-foreground tabular-nums">{r.count} · {pct}%</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
