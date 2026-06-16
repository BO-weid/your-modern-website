import { useMemo, useState, useEffect, type ReactNode } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
  Search,
  RotateCcw,
  Save,
  Trophy,
  Users,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  SUBJECTS,
  computeScore,
  coefSum,
  maxScore,
  compareScore,
  hasNotes,
  getPropositionStatus,
  getAcceptationStatus,
  PROPOSITION_META,
  ACCEPTATION_META,
  cohortStyle,
  COHORT_STYLES,
  noteHeatClass,
  noteStats,
  fmt,
  type KhubeCandidate,
  type KhubeCoefficient,
} from '@/lib/khubeScoring';
import KhubeCandidateDialog from '@/components/admin/KhubeCandidateDialog';

// Valeurs de référence de l'Excel « Aide à la décision » (pour le bouton Réinitialiser).
const EXCEL_DEFAULTS: Record<string, number[]> = {
  // ordre : synthese, lva, lvb, cg_eml, cg_essec, maths1, maths_em, maths_edhec, maths2, esh_escp, esh_essec
  HEC: [3, 6, 4, 4, 4, 5, 4, 4, 5, 6, 5],
  ESSEC: [2, 4, 2, 0, 5, 6, 0, 0, 5, 0, 6],
  EML: [2, 4, 2, 5, 0, 0, 8, 0, 3, 6, 0],
  EDHEC: [2, 5, 2, 0, 4, 0, 0, 8, 2, 0, 7],
};

type FilterKey = 'tous' | 'nouveaux' | 'proposes' | 'historiques' | 'appro' | 'appli';

const AdminAideDecisionKhube = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeGrille, setActiveGrille] = useState('HEC');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKey>('tous');
  const [coefOpen, setCoefOpen] = useState(false);
  const [localCoefs, setLocalCoefs] = useState<KhubeCoefficient[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<KhubeCandidate | null>(null);
  const [selectedId, setSelectedId] = useState<string>('');
  const [editCell, setEditCell] = useState<{ id: string; field: string; value: string } | null>(null);

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['khube-candidates'],
    queryFn: async () => {
      const { data, error } = await supabase.from('khube_candidates').select('*');
      if (error) throw error;
      return data as KhubeCandidate[];
    },
  });

  const { data: coefficients = [] } = useQuery({
    queryKey: ['khube-coefficients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('khube_coefficients')
        .select('*')
        .order('ordre', { ascending: true });
      if (error) throw error;
      return data as KhubeCoefficient[];
    },
  });

  useEffect(() => {
    if (coefficients.length) setLocalCoefs(coefficients.map((c) => ({ ...c })));
  }, [coefficients]);

  const coefByGrille = useMemo(() => {
    const map: Record<string, KhubeCoefficient> = {};
    for (const c of localCoefs) map[c.grille] = c;
    return map;
  }, [localCoefs]);

  const grilleOrder = useMemo(() => localCoefs.map((c) => c.grille), [localCoefs]);
  const activeCoef = coefByGrille[activeGrille];

  // Population de référence = candidats historiques notés (pris / pas pris des années précédentes)
  const historique = useMemo(() => candidates.filter((c) => c.est_historique && hasNotes(c)), [candidates]);

  const stats = useMemo(() => {
    const notes = candidates.filter(hasNotes);
    const nouveaux = candidates.filter((c) => !c.est_historique);
    const proposes = historique.filter((c) => getPropositionStatus(c) === 'oui');
    return {
      total: candidates.length,
      notes: notes.length,
      nouveaux: nouveaux.length,
      proposes: proposes.length,
    };
  }, [candidates, historique]);

  const rows = useMemo(() => {
    if (!activeCoef) return [];
    let list = candidates.filter(hasNotes);
    if (filter === 'nouveaux') list = list.filter((c) => !c.est_historique);
    else if (filter === 'historiques') list = list.filter((c) => c.est_historique);
    else if (filter === 'proposes') list = list.filter((c) => getPropositionStatus(c) === 'oui');
    else if (filter === 'appro') list = list.filter((c) => c.maths_appro === true);
    else if (filter === 'appli') list = list.filter((c) => c.maths_appro === false);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((c) => `${c.nom} ${c.prenom ?? ''}`.toLowerCase().includes(q));
    }
    return list
      .map((c) => ({ c, score: computeScore(c, activeCoef) }))
      .sort((a, b) => b.score - a.score);
  }, [candidates, activeCoef, filter, search]);

  // Rang global (indépendant du filtre/recherche) pour affichage du classement réel
  const globalRank = useMemo(() => {
    if (!activeCoef) return new Map<string, number>();
    const sorted = candidates
      .filter(hasNotes)
      .map((c) => ({ id: c.id, score: computeScore(c, activeCoef) }))
      .sort((a, b) => b.score - a.score);
    const m = new Map<string, number>();
    sorted.forEach((x, i) => m.set(x.id, i + 1));
    return m;
  }, [candidates, activeCoef]);

  const selected = useMemo(() => candidates.find((c) => c.id === selectedId) ?? null, [candidates, selectedId]);

  const comparison = useMemo(() => {
    if (!selected || !activeCoef || !hasNotes(selected)) return null;
    const score = computeScore(selected, activeCoef);
    return { score, stats: compareScore(score, historique, activeCoef) };
  }, [selected, activeCoef, historique]);

  const coefDirty = useMemo(() => {
    if (!coefficients.length || !localCoefs.length) return false;
    return localCoefs.some((lc) => {
      const orig = coefficients.find((o) => o.id === lc.id);
      if (!orig) return false;
      return SUBJECTS.some((s) => Number(lc[s.coefField]) !== Number(orig[s.coefField]));
    });
  }, [localCoefs, coefficients]);

  const saveCoefs = useMutation({
    mutationFn: async () => {
      for (const c of localCoefs) {
        const payload: Record<string, number> = {};
        for (const s of SUBJECTS) payload[s.coefField as string] = Number(c[s.coefField]) || 0;
        const { error } = await supabase.from('khube_coefficients').update(payload as never).eq('id', c.id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast({ title: 'Coefficients enregistrés' });
      queryClient.invalidateQueries({ queryKey: ['khube-coefficients'] });
    },
    onError: (e) => toast({ title: 'Erreur', description: String(e), variant: 'destructive' }),
  });

  const deleteCandidate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('khube_candidates').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: 'Candidat supprimé' });
      queryClient.invalidateQueries({ queryKey: ['khube-candidates'] });
    },
    onError: (e) => toast({ title: 'Erreur', description: String(e), variant: 'destructive' }),
  });

  // Édition rapide d'un champ directement dans le tableau (mise à jour optimiste)
  const updateField = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Record<string, unknown> }) => {
      const { error } = await supabase.from('khube_candidates').update(patch as never).eq('id', id);
      if (error) throw error;
    },
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: ['khube-candidates'] });
      const prev = queryClient.getQueryData<KhubeCandidate[]>(['khube-candidates']);
      queryClient.setQueryData<KhubeCandidate[]>(['khube-candidates'], (old) =>
        old?.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      );
      return { prev };
    },
    onError: (e, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(['khube-candidates'], ctx.prev);
      toast({ title: 'Erreur', description: String(e), variant: 'destructive' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['khube-candidates'] }),
  });

  const commitCell = () => {
    if (!editCell) return;
    const { id, field, value } = editCell;
    const val = value.trim();
    const current = candidates.find((c) => c.id === id) as Record<string, unknown> | undefined;
    setEditCell(null);
    if (current && ((current[field] as string | null) ?? '') !== val) {
      updateField.mutate({ id, patch: { [field]: val || null } });
    }
  };

  const updateCoefValue = (grille: string, coefField: keyof KhubeCoefficient, value: string) => {
    const n = value.trim() === '' ? 0 : Number(value.replace(',', '.'));
    setLocalCoefs((prev) =>
      prev.map((c) => (c.grille === grille ? { ...c, [coefField]: Number.isFinite(n) ? n : 0 } : c)),
    );
  };

  const resetCoefs = () => {
    setLocalCoefs((prev) =>
      prev.map((c) => {
        const def = EXCEL_DEFAULTS[c.grille];
        if (!def) return c;
        const next = { ...c };
        SUBJECTS.forEach((s, i) => {
          (next as Record<string, unknown>)[s.coefField as string] = def[i];
        });
        return next;
      }),
    );
  };

  const openAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (c: KhubeCandidate) => {
    setEditing(c);
    setDialogOpen(true);
  };

  return (
    <AdminLayout
      title="Aide à la décision — Khûbe"
      description="Pondère les notes du concours écrit et compare les candidats au fil des années"
    >
      {/* Cartes de synthèse */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={<Users className="h-5 w-5" />} label="Candidats" value={stats.total} />
        <StatCard icon={<Trophy className="h-5 w-5" />} label="Notés (classés)" value={stats.notes} />
        <StatCard icon={<Sparkles className="h-5 w-5" />} label="Nouveaux (2026)" value={stats.nouveaux} accent />
        <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Proposés (historique)" value={stats.proposes} />
      </div>

      {/* Barre de contrôle */}
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">Grille de pondération</label>
          <Select value={activeGrille} onValueChange={setActiveGrille}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {grilleOrder.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">Filtrer</label>
          <Select value={filter} onValueChange={(v) => setFilter(v as FilterKey)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous</SelectItem>
              <SelectItem value="nouveaux">Nouveaux 2026</SelectItem>
              <SelectItem value="proposes">Proposés (historique)</SelectItem>
              <SelectItem value="appro">Maths Approfondies</SelectItem>
              <SelectItem value="appli">Maths Appliquées</SelectItem>
              <SelectItem value="historiques">Historiques</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="mb-1 block text-xs text-muted-foreground">Rechercher</label>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nom ou prénom…"
              className="pl-8"
            />
          </div>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Ajouter un candidat
        </Button>
      </div>

      {/* Éditeur de coefficients */}
      <Collapsible open={coefOpen} onOpenChange={setCoefOpen} className="mt-4">
        <Card>
          <CollapsibleTrigger asChild>
            <button className="flex w-full items-center justify-between p-4 text-left">
              <span className="flex items-center gap-2 font-semibold">
                <SlidersHorizontal className="h-4 w-4" /> Coefficients des 4 grilles
                {coefDirty && <Badge className="ml-2 bg-amber-500/20 text-amber-300">non enregistré</Badge>}
              </span>
              <span className="text-sm text-muted-foreground">{coefOpen ? 'Masquer' : 'Modifier'}</span>
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky left-0 bg-card">Grille</TableHead>
                    {SUBJECTS.map((s) => (
                      <TableHead key={s.key} className="text-center text-xs">
                        {s.short}
                      </TableHead>
                    ))}
                    <TableHead className="text-center">Σ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {localCoefs.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="sticky left-0 bg-card font-semibold">{c.grille}</TableCell>
                      {SUBJECTS.map((s) => (
                        <TableCell key={s.key} className="p-1">
                          <Input
                            value={String(c[s.coefField] ?? 0)}
                            onChange={(e) => updateCoefValue(c.grille, s.coefField, e.target.value)}
                            className="h-8 w-14 text-center"
                            inputMode="decimal"
                          />
                        </TableCell>
                      ))}
                      <TableCell className="text-center font-semibold">{fmt(coefSum(c))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-3 flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => saveCoefs.mutate()}
                  disabled={!coefDirty || saveCoefs.isPending}
                  className="gap-2"
                >
                  <Save className="h-4 w-4" /> Enregistrer
                </Button>
                <Button size="sm" variant="outline" onClick={resetCoefs} className="gap-2">
                  <RotateCcw className="h-4 w-4" /> Réinitialiser (Excel)
                </Button>
                <span className="text-xs text-muted-foreground">
                  Les scores et le classement se recalculent en direct ; l'enregistrement rend les coefficients
                  persistants.
                </span>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Comparateur */}
      <Card className="mt-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Comparateur — positionner un candidat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[260px]">
              <label className="mb-1 block text-xs text-muted-foreground">Candidat à comparer</label>
              <Select value={selectedId} onValueChange={setSelectedId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un candidat…" />
                </SelectTrigger>
                <SelectContent>
                  {candidates
                    .filter(hasNotes)
                    .slice()
                    .sort((a, b) => Number(b.est_historique === false) - Number(a.est_historique === false))
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nom} {c.prenom ?? ''} {c.est_historique ? '' : '• 2026'}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {comparison && selected ? (
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatCard
                label={`Score ${activeGrille}`}
                value={fmt(comparison.score)}
                sub={activeCoef ? `/ ${fmt(maxScore(activeCoef))}` : ''}
                accent
              />
              <StatCard
                label="Rang vs historique"
                value={`#${comparison.stats.rang}`}
                sub={`sur ${comparison.stats.total}`}
              />
              <StatCard label="Percentile" value={`${comparison.stats.percentile}%`} sub="des historiques sous lui" />
              <StatCard
                label="vs proposés WeiD"
                value={`${comparison.stats.nbProposesInferieurs}/${comparison.stats.nbProposes}`}
                sub="proposés en dessous"
              />
              <div className="col-span-2 md:col-span-4 rounded-lg border border-border p-3 text-sm">
                {comparison.stats.seuilMinPropose != null ? (
                  <p>
                    Parmi les candidats que WeiD a proposés (grille {activeGrille}), le score le plus faible était{' '}
                    <span className="font-semibold">{fmt(comparison.stats.seuilMinPropose)}</span> et le médian{' '}
                    <span className="font-semibold">{fmt(comparison.stats.medianePropose ?? 0)}</span>.{' '}
                    {comparison.stats.auDessusSeuilPropose ? (
                      <span className="text-emerald-400">
                        Ce candidat ({fmt(comparison.score)}) est au-dessus du seuil des proposés.
                      </span>
                    ) : (
                      <span className="text-amber-400">
                        Ce candidat ({fmt(comparison.score)}) est en dessous du plus faible proposé.
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="text-muted-foreground">Pas encore de candidat « proposé » dans l'historique pour cette grille.</p>
                )}
              </div>

              {/* Fiche : notes détaillées en heatmap (visibilité des écarts) */}
              <div className="col-span-2 md:col-span-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    Notes de{' '}
                    <span className={cohortStyle(selected.annee)?.text ?? ''}>
                      {selected.nom} {selected.prenom ?? ''}
                    </span>
                  </span>
                  {cohortStyle(selected.annee) && (
                    <Badge variant="outline" className={cohortStyle(selected.annee)!.badge}>
                      {cohortStyle(selected.annee)!.label}
                    </Badge>
                  )}
                  {(() => {
                    const ns = noteStats(selected);
                    return (
                      <span className="text-xs text-muted-foreground">
                        Moyenne {fmt(ns.moyenne ?? 0)} · min {fmt(ns.min ?? 0)} · max {fmt(ns.max ?? 0)} ·{' '}
                        <span className={ns.ecart >= 10 ? 'font-semibold text-orange-400' : ''}>
                          écart {fmt(ns.ecart)}
                          {ns.ecart >= 10 ? ' ⚠ gros écarts' : ''}
                        </span>
                      </span>
                    );
                  })()}
                </div>
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-11">
                  {SUBJECTS.map((s) => {
                    const note = selected[s.noteField] as number | null;
                    return (
                      <div key={s.key} className={`rounded-md p-2 text-center ${noteHeatClass(note)}`}>
                        <div className="text-[10px] uppercase leading-tight opacity-80">{s.short}</div>
                        <div className="text-base font-bold">{note != null ? fmt(note) : '—'}</div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Astuce : clique sur une ligne du classement pour charger sa fiche ici.
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Sélectionne un candidat (idéalement un nouveau 2026) ou clique sur une ligne du classement pour voir ses
              notes détaillées et où il se situe par rapport aux candidats pris / pas pris les années précédentes.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Classement */}
      <Card className="mt-4">
        <CardHeader className="flex flex-col gap-2 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Classement</CardTitle>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-muted-foreground">Promo :</span>
            {Object.entries(COHORT_STYLES)
              .sort((a, b) => Number(b[0]) - Number(a[0]))
              .map(([year, st]) => (
                <span key={year} className={`flex items-center gap-1 ${st.text}`}>
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: 'currentColor' }}
                  />
                  {year}
                </span>
              ))}
            <span className="ml-2 flex items-center gap-1 text-muted-foreground">
              Notes : <span className="rounded bg-red-500/30 px-1 text-red-100">faible</span>
              <span className="rounded bg-amber-500/20 px-1 text-amber-100">moyen</span>
              <span className="rounded bg-emerald-500/30 px-1 text-emerald-100">fort</span>
            </span>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Candidat</TableHead>
                <TableHead className="text-right">{activeGrille}</TableHead>
                {grilleOrder
                  .filter((g) => g !== activeGrille)
                  .map((g) => (
                    <TableHead key={g} className="text-right text-xs text-muted-foreground">
                      {g}
                    </TableHead>
                  ))}
                <TableHead>Proposition</TableHead>
                <TableHead>Acceptation</TableHead>
                <TableHead>École intégrée</TableHead>
                <TableHead>Prépa d'origine</TableHead>
                <TableHead className="w-20 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-8 text-center text-muted-foreground">
                    Chargement…
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-8 text-center text-muted-foreground">
                    Aucun candidat.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map(({ c, score }) => {
                  const prop = getPropositionStatus(c);
                  const acc = getAcceptationStatus(c);
                  const isNew = !c.est_historique;
                  return (
                    <TableRow
                      key={c.id}
                      className={`cursor-pointer ${isNew ? 'bg-primary/10 hover:bg-primary/15' : ''}`}
                      onClick={() => setSelectedId(c.id)}
                    >
                      <TableCell className="text-muted-foreground">{globalRank.get(c.id)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${cohortStyle(c.annee)?.text ?? ''}`}>
                            {c.nom} {c.prenom ?? ''}
                          </span>
                          {isNew && <Badge className="bg-primary/30 text-primary-foreground">2026</Badge>}
                          {c.maths_appro === true && (
                            <Badge variant="outline" className="border-sky-500/40 bg-sky-500/20 text-sky-300">
                              Maths Appro
                            </Badge>
                          )}
                          {c.maths_appro === false && (
                            <Badge variant="outline" className="border-border bg-muted/40 text-muted-foreground">
                              Maths Appli
                            </Badge>
                          )}
                          {c.annee && c.est_historique && (
                            <span className={`text-xs ${cohortStyle(c.annee)?.text ?? 'text-muted-foreground'}`}>
                              {c.annee}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{fmt(score)}</TableCell>
                      {grilleOrder
                        .filter((g) => g !== activeGrille)
                        .map((g) => (
                          <TableCell key={g} className="text-right text-xs text-muted-foreground">
                            {coefByGrille[g] ? fmt(computeScore(c, coefByGrille[g])) : '—'}
                          </TableCell>
                        ))}
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={
                            prop === 'oui'
                              ? 'Oui'
                              : prop === 'attente'
                                ? "Liste d'attente"
                                : prop === 'non'
                                  ? 'Non'
                                  : prop === 'avorte'
                                    ? 'Process avorté'
                                    : 'none'
                          }
                          onValueChange={(v) =>
                            updateField.mutate({ id: c.id, patch: { proposition: v === 'none' ? null : v } })
                          }
                        >
                          <SelectTrigger className={`h-7 w-[150px] gap-1 border px-2 text-xs ${PROPOSITION_META[prop].className}`}>
                            <SelectValue placeholder="—" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">—</SelectItem>
                            <SelectItem value="Oui">Proposé</SelectItem>
                            <SelectItem value="Liste d'attente">Liste d'attente</SelectItem>
                            <SelectItem value="Non">Non proposé</SelectItem>
                            <SelectItem value="Process avorté">Process avorté</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        {editCell?.id === c.id && editCell.field === 'acceptation' ? (
                          <Input
                            autoFocus
                            value={editCell.value}
                            onChange={(e) => setEditCell({ id: c.id, field: 'acceptation', value: e.target.value })}
                            onBlur={commitCell}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitCell();
                              else if (e.key === 'Escape') setEditCell(null);
                            }}
                            placeholder="Oui / Non / …"
                            className="h-7 w-44 text-xs"
                          />
                        ) : (
                          <button
                            type="button"
                            className="rounded px-1 py-0.5 text-left hover:bg-muted/50"
                            onClick={() => setEditCell({ id: c.id, field: 'acceptation', value: c.acceptation ?? '' })}
                            title="Cliquer pour modifier"
                          >
                            {acc === 'inconnu' ? (
                              <span className="text-muted-foreground">— éditer</span>
                            ) : (
                              <Badge variant="outline" className={ACCEPTATION_META[acc].className} title={c.acceptation ?? ''}>
                                {c.acceptation ?? ACCEPTATION_META[acc].label}
                              </Badge>
                            )}
                          </button>
                        )}
                      </TableCell>
                      <EditableTextCell
                        c={c}
                        field="ecole_integree"
                        placeholder="École…"
                        editCell={editCell}
                        setEditCell={setEditCell}
                        commitCell={commitCell}
                      />
                      <EditableTextCell
                        c={c}
                        field="prepa_origine"
                        placeholder="Prépa…"
                        editCell={editCell}
                        setEditCell={setEditCell}
                        commitCell={commitCell}
                      />
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(c)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-red-400 hover:text-red-300"
                            onClick={() => {
                              if (confirm(`Supprimer ${c.nom} ${c.prenom ?? ''} ?`)) deleteCandidate.mutate(c.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <KhubeCandidateDialog open={dialogOpen} onOpenChange={setDialogOpen} candidate={editing} />
    </AdminLayout>
  );
};

interface EditableTextCellProps {
  c: KhubeCandidate;
  field: 'ecole_integree' | 'prepa_origine';
  placeholder: string;
  editCell: { id: string; field: string; value: string } | null;
  setEditCell: (v: { id: string; field: string; value: string } | null) => void;
  commitCell: () => void;
}

const EditableTextCell = ({ c, field, placeholder, editCell, setEditCell, commitCell }: EditableTextCellProps) => {
  const editing = editCell?.id === c.id && editCell.field === field;
  const value = (c[field] as string | null) ?? '';
  return (
    <TableCell onClick={(e) => e.stopPropagation()}>
      {editing ? (
        <Input
          autoFocus
          value={editCell!.value}
          onChange={(e) => setEditCell({ id: c.id, field, value: e.target.value })}
          onBlur={commitCell}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitCell();
            else if (e.key === 'Escape') setEditCell(null);
          }}
          placeholder={placeholder}
          className="h-7 w-36 text-xs"
        />
      ) : (
        <button
          type="button"
          className="rounded px-1 py-0.5 text-left text-sm hover:bg-muted/50"
          onClick={() => setEditCell({ id: c.id, field, value })}
          title="Cliquer pour modifier"
        >
          {value ? value : <span className="text-muted-foreground">—</span>}
        </button>
      )}
    </TableCell>
  );
};

interface StatCardProps {
  icon?: ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
}

const StatCard = ({ icon, label, value, sub, accent }: StatCardProps) => (
  <Card className={accent ? 'border-primary/40' : ''}>
    <CardContent className="p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className={`mt-1 text-2xl font-bold ${accent ? 'text-primary' : ''}`}>
        {value}
        {sub && <span className="ml-1 text-sm font-normal text-muted-foreground">{sub}</span>}
      </div>
    </CardContent>
  </Card>
);

export default AdminAideDecisionKhube;
