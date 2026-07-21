// src/components/admin/MathTestClassementTab.tsx
//
// Onglet "Classement" du Test de maths : pour chaque filière (ECG, MPSI),
// classe les candidats par score décroissant et affiche moyenne + médiane.
// Les candidats ayant déposé un dossier d'inscription finale (CRM) portent un
// badge "Inscrit" et la moyenne des seuls inscrits donne le niveau attendu de
// la classe l'année prochaine.

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Users, TrendingUp, ArrowDownUp, GraduationCap } from 'lucide-react';
import { computeMathScore } from '@/hooks/useMathTest';
import { normalizeProgram } from '@/types/mathTest';
import { buildInscriptionsIndex, resolveEffectiveProgram } from '@/lib/mathTestEffectiveProgram';

interface RankedCandidate {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  score_total: number;
  score_max: number;
  percent: number;
  bareme_version: number;
  /** Dossier d'inscription finale rattaché (CRM), null si le candidat n'est pas inscrit */
  inscription_finale: { niveau_inscription: string | null; programme: string | null } | null;
  raw: any;
}

const mean = (arr: number[]) =>
  arr.length === 0 ? 0 : arr.reduce((a, b) => a + b, 0) / arr.length;

const median = (arr: number[]) => {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
};

const colorForPercent = (p: number) =>
  p >= 70 ? 'bg-emerald-500' : p >= 50 ? 'bg-amber-500' : 'bg-red-500';

interface Props {
  onSelect: (candidature: any) => void;
}

export const MathTestClassementTab = ({ onSelect }: Props) => {
  const { data, isLoading } = useQuery({
    queryKey: ['math-test-classement'],
    queryFn: async () => {
      // Pagination récursive pour dépasser la limite Supabase de 1000 lignes
      const fetchAll = async <T,>(table: string, select: string): Promise<T[]> => {
        const pageSize = 1000;
        const all: T[] = [];
        let from = 0;
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { data, error } = await supabase
            .from(table as any)
            .select(select)
            .range(from, from + pageSize - 1);
          if (error) throw error;
          const chunk = (data || []) as T[];
          all.push(...chunk);
          if (chunk.length < pageSize) break;
          from += pageSize;
        }
        return all;
      };

      const [candidatures, reponses, inscriptions, inscriptionsFinales, cfgRes] = await Promise.all([
        fetchAll<any>('candidatures', 'id, program, contacts(id, first_name, last_name, email)'),
        fetchAll<any>('math_test_reponses', '*'),
        fetchAll<any>('math_test_inscriptions', 'program, candidature_id, email, updated_at, created_at'),
        fetchAll<any>('inscriptions_finales', 'contact_id, email, programme, niveau_inscription'),
        supabase.from('math_test_config').select('*'),
      ]);
      if (cfgRes.error) throw cfgRes.error;
      return {
        candidatures,
        reponses,
        inscriptions,
        inscriptionsFinales,
        config: cfgRes.data || [],
      };
    },
  });

  const { ecg, mpsi } = useMemo(() => {
    const empty = { ecg: [] as RankedCandidate[], mpsi: [] as RankedCandidate[] };
    if (!data) return empty;

    const reponsesByCand = new Map<string, any[]>();
    for (const r of data.reponses) {
      const arr = reponsesByCand.get(r.candidature_id) || [];
      arr.push(r);
      reponsesByCand.set(r.candidature_id, arr);
    }

    const configByProgram = new Map<string, any[]>();
    for (const c of data.config) {
      const arr = configByProgram.get(c.program) || [];
      arr.push(c);
      configByProgram.set(c.program, arr);
    }

    const inscriptionsIndex = buildInscriptionsIndex(data.inscriptions as any[]);

    // Index des inscriptions finales (CRM) par contact_id et par email
    const finalesByContact = new Map<string, any>();
    const finalesByEmail = new Map<string, any>();
    for (const f of data.inscriptionsFinales as any[]) {
      if (f.contact_id) finalesByContact.set(f.contact_id, f);
      const key = f.email?.trim().toLowerCase();
      if (key) finalesByEmail.set(key, f);
    }

    const ecg: RankedCandidate[] = [];
    const mpsi: RankedCandidate[] = [];

    for (const cand of data.candidatures) {
      const email = (cand as any).contacts?.email ?? null;
      const effectiveProgram = resolveEffectiveProgram(
        { id: cand.id, program: cand.program, email },
        inscriptionsIndex,
      );
      const norm = normalizeProgram(effectiveProgram);
      if (norm !== 'prepa-ecg' && norm !== 'prepa-mpsi') continue;

      const reps = reponsesByCand.get(cand.id);
      if (!reps || reps.length === 0) continue;

      const cfg = configByProgram.get(norm) || [];
      if (cfg.length === 0) continue;

      const score = computeMathScore(cfg, reps.sort((a, b) => a.question_number - b.question_number), effectiveProgram);
      if (score.score_max <= 0) continue;

      const percent = Math.round((score.score_total / score.score_max) * 100);
      const contactId = (cand as any).contacts?.id ?? null;
      const finale =
        (contactId ? finalesByContact.get(contactId) : null) ??
        (email ? finalesByEmail.get(email.trim().toLowerCase()) : null) ??
        null;
      const ranked: RankedCandidate = {
        id: cand.id,
        first_name: (cand as any).contacts?.first_name || '',
        last_name: (cand as any).contacts?.last_name || '',
        email: email || '',
        score_total: score.score_total,
        score_max: score.score_max,
        percent,
        bareme_version: score.bareme_version,
        inscription_finale: finale
          ? { niveau_inscription: finale.niveau_inscription, programme: finale.programme }
          : null,
        raw: cand,
      };
      if (norm === 'prepa-ecg') ecg.push(ranked);
      else mpsi.push(ranked);
    }

    ecg.sort((a, b) => b.score_total - a.score_total);
    mpsi.sort((a, b) => b.score_total - a.score_total);
    return { ecg, mpsi };
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ClassementCard
        title="Prépa ECG"
        dotColor="bg-blue-400"
        candidates={ecg}
        onSelect={onSelect}
      />
      <ClassementCard
        title="Prépa MPSI"
        dotColor="bg-purple-400"
        candidates={mpsi}
        onSelect={onSelect}
      />
    </div>
  );
};

function ClassementCard({
  title,
  dotColor,
  candidates,
  onSelect,
}: {
  title: string;
  dotColor: string;
  candidates: RankedCandidate[];
  onSelect: (c: any) => void;
}) {
  const scores = candidates.map(c => c.score_total);
  const scoreMax = candidates[0]?.score_max ?? 0;
  const avg = mean(scores);
  const med = median(scores);
  const min = scores.length ? Math.min(...scores) : 0;
  const max = scores.length ? Math.max(...scores) : 0;
  const avgPct = scoreMax > 0 ? Math.round((avg / scoreMax) * 100) : 0;
  const medPct = scoreMax > 0 ? Math.round((med / scoreMax) * 100) : 0;

  // Niveau de la future classe : uniquement les candidats avec inscription finale
  const inscrits = candidates.filter(c => c.inscription_finale);
  const avgInscrits = mean(inscrits.map(c => c.score_total));
  const avgInscritsPct = scoreMax > 0 ? Math.round((avgInscrits / scoreMax) * 100) : 0;

  return (
    <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(220,20%,20%)]">
          <h3 className="font-medium text-foreground text-sm flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full inline-block ${dotColor}`} />
            {title} — Classement
          </h3>
          <Badge variant="secondary" className="gap-1">
            <Users className="h-3 w-3" />
            {candidates.length}
          </Badge>
        </div>

        {/* Stats */}
        {candidates.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-px bg-[hsl(220,20%,20%)] border-b border-[hsl(220,20%,20%)]">
            <StatCell
              label="Moyenne"
              value={`${avg.toFixed(1)} / ${scoreMax.toFixed(1)}`}
              sub={`${avgPct}%`}
              icon={<TrendingUp className="h-3.5 w-3.5" />}
            />
            <StatCell
              label="Médiane"
              value={`${med.toFixed(1)} / ${scoreMax.toFixed(1)}`}
              sub={`${medPct}%`}
              icon={<ArrowDownUp className="h-3.5 w-3.5" />}
            />
            <StatCell
              label="Meilleur"
              value={`${max.toFixed(1)}`}
              sub={`${Math.round((max / scoreMax) * 100)}%`}
              valueClass="text-emerald-400"
            />
            <StatCell
              label="Plus bas"
              value={`${min.toFixed(1)}`}
              sub={`${Math.round((min / scoreMax) * 100)}%`}
              valueClass="text-red-400"
            />
            <StatCell
              label={`Inscrits (${inscrits.length})`}
              value={inscrits.length > 0 ? `${avgInscrits.toFixed(1)} / ${scoreMax.toFixed(1)}` : '—'}
              sub={inscrits.length > 0 ? `moyenne · ${avgInscritsPct}%` : 'aucun inscrit'}
              icon={<GraduationCap className="h-3.5 w-3.5" />}
              valueClass="text-sky-400"
            />
          </div>
        ) : (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Aucun test passé pour cette filière
          </div>
        )}

        {/* Liste classée */}
        {candidates.length > 0 && (
          <div className="max-h-[480px] overflow-y-auto">
            {candidates.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => onSelect(c.raw)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[hsl(220,20%,16%)] cursor-pointer transition-colors border-b border-[hsl(220,20%,18%)] last:border-b-0 text-left"
              >
                {/* Rang */}
                <div className="w-8 shrink-0 text-center">
                  {idx === 0 ? (
                    <Trophy className="h-4 w-4 text-amber-400 mx-auto" />
                  ) : (
                    <span
                      className={`text-xs font-mono ${
                        idx < 3 ? 'text-amber-300' : 'text-muted-foreground'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                  )}
                </div>

                {/* Nom */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate flex items-center gap-2">
                    <span className="truncate">
                      {c.first_name} {c.last_name}
                    </span>
                    {c.inscription_finale && (
                      <Badge
                        variant="outline"
                        className="shrink-0 gap-1 border-sky-500/40 text-sky-400 text-[10px] px-1.5 py-0"
                        title={[c.inscription_finale.programme, c.inscription_finale.niveau_inscription]
                          .filter(Boolean)
                          .join(' · ')}
                      >
                        <GraduationCap className="h-3 w-3" />
                        Inscrit
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{c.email}</p>
                </div>

                {/* Barre + score */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-24 h-1.5 rounded-full bg-[hsl(220,20%,22%)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colorForPercent(c.percent)}`}
                      style={{ width: `${Math.max(0, Math.min(100, c.percent))}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono text-foreground w-20 text-right tabular-nums">
                    {c.score_total.toFixed(1)} / {c.score_max.toFixed(1)}
                  </span>
                  <Badge
                    variant="outline"
                    className={`w-12 justify-center text-xs ${
                      c.percent >= 70
                        ? 'border-emerald-500/40 text-emerald-400'
                        : c.percent >= 50
                          ? 'border-amber-500/40 text-amber-400'
                          : 'border-red-500/40 text-red-400'
                    }`}
                  >
                    {c.percent}%
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatCell({
  label,
  value,
  sub,
  icon,
  valueClass,
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: React.ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="bg-[hsl(220,20%,13%)] px-4 py-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
        {icon}
        {label}
      </div>
      <div className={`text-base font-semibold tabular-nums ${valueClass || 'text-foreground'}`}>
        {value}
      </div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default MathTestClassementTab;
