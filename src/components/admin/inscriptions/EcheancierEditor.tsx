import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CalendarIcon, Plus, Trash2, Sparkles, Save, CheckCircle2, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Echeance {
  id?: string;
  libelle: string;
  pourcentage: number | null;
  date_echeance: string | null; // YYYY-MM-DD
  ordre: number;
  paye: boolean;
  date_paiement: string | null; // YYYY-MM-DD
  _localId?: string;
}


interface EcheancierEditorProps {
  inscriptionId: string;
  initialFraisCents: number | null;
  initialFraisNotes: string | null;
  onSaved?: () => void;
}

// Modèle 1ère année : 15% acompte (aujourd'hui), 35% avant rentrée (1er sept 2026), 5×10% le 5 du mois (oct→fév)
const buildFirstYearTemplate = (): Echeance[] => {
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  return [
    { libelle: 'Acompte', pourcentage: 15, date_echeance: todayStr, ordre: 0, paye: false, date_paiement: null },
    { libelle: 'Avant rentrée', pourcentage: 35, date_echeance: '2026-09-01', ordre: 1, paye: false, date_paiement: null },
    { libelle: 'Mensualité octobre', pourcentage: 10, date_echeance: '2026-10-05', ordre: 2, paye: false, date_paiement: null },
    { libelle: 'Mensualité novembre', pourcentage: 10, date_echeance: '2026-11-05', ordre: 3, paye: false, date_paiement: null },
    { libelle: 'Mensualité décembre', pourcentage: 10, date_echeance: '2026-12-05', ordre: 4, paye: false, date_paiement: null },
    { libelle: 'Mensualité janvier', pourcentage: 10, date_echeance: '2027-01-05', ordre: 5, paye: false, date_paiement: null },
    { libelle: 'Mensualité février', pourcentage: 10, date_echeance: '2027-02-05', ordre: 6, paye: false, date_paiement: null },
  ];
};

// Modèle 2e/3e/4e année : 25% avant 1er juillet, 25% avant 1er septembre, 5×10% le 5 du mois (oct→fév)
const buildReturningYearTemplate = (): Echeance[] => {
  return [
    { libelle: 'Avant le 1er juillet', pourcentage: 25, date_echeance: '2026-07-01', ordre: 0, paye: false, date_paiement: null },
    { libelle: 'Avant le 1er septembre', pourcentage: 25, date_echeance: '2026-09-01', ordre: 1, paye: false, date_paiement: null },
    { libelle: 'Mensualité octobre', pourcentage: 10, date_echeance: '2026-10-05', ordre: 2, paye: false, date_paiement: null },
    { libelle: 'Mensualité novembre', pourcentage: 10, date_echeance: '2026-11-05', ordre: 3, paye: false, date_paiement: null },
    { libelle: 'Mensualité décembre', pourcentage: 10, date_echeance: '2026-12-05', ordre: 4, paye: false, date_paiement: null },
    { libelle: 'Mensualité janvier', pourcentage: 10, date_echeance: '2027-01-05', ordre: 5, paye: false, date_paiement: null },
    { libelle: 'Mensualité février', pourcentage: 10, date_echeance: '2027-02-05', ordre: 6, paye: false, date_paiement: null },
  ];
};

const EcheancierEditor = ({ inscriptionId, initialFraisCents, initialFraisNotes, onSaved }: EcheancierEditorProps) => {
  const qc = useQueryClient();
  const [fraisEuros, setFraisEuros] = useState<string>(initialFraisCents != null ? String(initialFraisCents / 100) : '');
  const [fraisNotes, setFraisNotes] = useState<string>(initialFraisNotes || '');
  const [echeances, setEcheances] = useState<Echeance[]>([]);

  const { data: dbEcheances, isLoading } = useQuery({
    queryKey: ['inscription_echeances', inscriptionId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('inscriptions_finales_echeances')
        .select('*')
        .eq('inscription_id', inscriptionId)
        .order('ordre', { ascending: true });
      if (error) throw error;
      return data as Echeance[];
    },
  });

  useEffect(() => {
    if (dbEcheances) {
      setEcheances(
        dbEcheances.map((e: any, i: number) => ({
          id: e.id,
          libelle: e.libelle || '',
          pourcentage: e.pourcentage != null ? Number(e.pourcentage) : null,
          date_echeance: e.date_echeance,
          ordre: e.ordre ?? i,
          paye: !!e.paye,
          date_paiement: e.date_paiement ?? null,
        })),
      );
    }
  }, [dbEcheances]);


  const fraisCents = useMemo(() => {
    const v = parseFloat(fraisEuros.replace(',', '.'));
    if (isNaN(v)) return null;
    return Math.round(v * 100);
  }, [fraisEuros]);

  const totalPct = useMemo(
    () => echeances.reduce((sum, e) => sum + (e.pourcentage || 0), 0),
    [echeances],
  );

  const updateLine = (idx: number, patch: Partial<Echeance>) => {
    setEcheances((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));
  };

  const addLine = () => {
    setEcheances((prev) => [
      ...prev,
      { libelle: '', pourcentage: null, date_echeance: null, ordre: prev.length, paye: false, date_paiement: null },
    ]);

  };

  const removeLine = (idx: number) => {
    setEcheances((prev) => prev.filter((_, i) => i !== idx).map((e, i) => ({ ...e, ordre: i })));
  };

  const applyTemplate = (variant: 'first' | 'returning') => {
    if (echeances.length > 0 && !confirm("Remplacer l'échéancier actuel par ce modèle ?")) return;
    setEcheances(variant === 'first' ? buildFirstYearTemplate() : buildReturningYearTemplate());
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      // 1. update frais on inscriptions_finales
      const { error: upErr } = await (supabase as any)
        .from('inscriptions_finales')
        .update({
          frais_scolarite_cents: fraisCents,
          frais_scolarite_notes: fraisNotes || null,
        })
        .eq('id', inscriptionId);
      if (upErr) throw upErr;

      // 2. delete all existing echeances for this inscription, then insert fresh set
      const { error: delErr } = await (supabase as any)
        .from('inscriptions_finales_echeances')
        .delete()
        .eq('inscription_id', inscriptionId);
      if (delErr) throw delErr;

      if (echeances.length > 0) {
        const rows = echeances.map((e, i) => ({
          inscription_id: inscriptionId,
          libelle: e.libelle || '',
          pourcentage: e.pourcentage,
          montant_cents: fraisCents != null && e.pourcentage != null ? Math.round((fraisCents * e.pourcentage) / 100) : null,
          date_echeance: e.date_echeance,
          ordre: i,
          paye: !!e.paye,
          date_paiement: e.paye ? (e.date_paiement || new Date().toISOString().slice(0, 10)) : null,
        }));

        const { error: insErr } = await (supabase as any)
          .from('inscriptions_finales_echeances')
          .insert(rows);
        if (insErr) throw insErr;
      }
    },
    onSuccess: () => {
      toast.success('Frais et échéancier enregistrés');
      qc.invalidateQueries({ queryKey: ['inscription_echeances', inscriptionId] });
      qc.invalidateQueries({ queryKey: ['inscriptions_finales'] });
      onSaved?.();
    },
    onError: (err: any) => {
      console.error(err);
      toast.error('Erreur lors de la sauvegarde');
    },
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="frais">Montant total des frais de scolarité (€)</Label>
          <Input
            id="frais"
            type="number"
            step="0.01"
            value={fraisEuros}
            onChange={(e) => setFraisEuros(e.target.value)}
            placeholder="Ex: 12000"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fraisNotes">Notes</Label>
          <Textarea id="fraisNotes" rows={2} value={fraisNotes} onChange={(e) => setFraisNotes(e.target.value)} />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <h4 className="font-semibold text-foreground">Échéancier</h4>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="sm" variant="outline" className="gap-2">
                <Sparkles className="h-4 w-4" /> Modèle par défaut <ChevronDown className="h-3 w-3 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuItem onClick={() => applyTemplate('first')} className="flex flex-col items-start gap-0.5">
                <span className="font-medium">1ère année</span>
                <span className="text-xs text-muted-foreground">15% acompte · 35% rentrée · 5×10% (oct→fév)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => applyTemplate('returning')} className="flex flex-col items-start gap-0.5">
                <span className="font-medium">2e / 3e / 4e année</span>
                <span className="text-xs text-muted-foreground">25% avant 1er juillet · 25% avant 1er septembre · 5×10% (oct→fév)</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button type="button" size="sm" variant="outline" onClick={addLine} className="gap-2">
            <Plus className="h-4 w-4" /> Ajouter
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Chargement…</div>
      ) : echeances.length === 0 ? (
        <div className="text-sm text-muted-foreground italic">Aucune échéance. Utilisez « Modèle par défaut » ou « Ajouter ».</div>
      ) : (
        <div className="space-y-2">
          {echeances.map((e, idx) => {
            const montant = fraisCents != null && e.pourcentage != null ? (fraisCents * e.pourcentage) / 100 / 100 : null;
            return (
              <div
                key={idx}
                className={cn(
                  'rounded-md border p-2 transition-colors',
                  e.paye ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-transparent',
                )}
              >
                <div className="grid grid-cols-12 gap-2 items-start">
                  <Input
                    className="col-span-4"
                    placeholder="Libellé"
                    value={e.libelle}
                    onChange={(ev) => updateLine(idx, { libelle: ev.target.value })}
                  />
                  <Input
                    className="col-span-2"
                    type="number"
                    step="0.01"
                    placeholder="%"
                    value={e.pourcentage ?? ''}
                    onChange={(ev) => updateLine(idx, { pourcentage: ev.target.value === '' ? null : parseFloat(ev.target.value) })}
                  />
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn('col-span-3 justify-start text-left font-normal', !e.date_echeance && 'text-muted-foreground')}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {e.date_echeance ? format(new Date(e.date_echeance), 'dd/MM/yyyy', { locale: fr }) : 'Date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={e.date_echeance ? new Date(e.date_echeance) : undefined}
                        onSelect={(d) => updateLine(idx, { date_echeance: d ? d.toISOString().slice(0, 10) : null })}
                        className={cn('p-3 pointer-events-auto')}
                      />
                    </PopoverContent>
                  </Popover>
                  <div className="col-span-2 text-sm text-muted-foreground self-center text-right">
                    {montant != null ? `${montant.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` : '—'}
                  </div>
                  <Button type="button" variant="ghost" size="icon" className="col-span-1 text-destructive" onClick={() => removeLine(idx)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-3 pl-1 pt-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                    <Checkbox
                      checked={e.paye}
                      onCheckedChange={(checked) => {
                        const isPaid = checked === true;
                        updateLine(idx, {
                          paye: isPaid,
                          date_paiement: isPaid ? (e.date_paiement || new Date().toISOString().slice(0, 10)) : null,
                        });
                      }}
                    />
                    <span className={cn(e.paye ? 'text-emerald-400 font-medium' : 'text-muted-foreground')}>
                      Payé
                    </span>
                  </label>
                  {e.paye && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button type="button" variant="outline" size="sm" className="h-7 gap-2 text-xs">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          {e.date_paiement
                            ? `Payé le ${format(new Date(e.date_paiement), 'dd/MM/yyyy', { locale: fr })}`
                            : 'Date de paiement'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={e.date_paiement ? new Date(e.date_paiement) : undefined}
                          onSelect={(d) => updateLine(idx, { date_paiement: d ? d.toISOString().slice(0, 10) : null })}
                          className={cn('p-3 pointer-events-auto')}
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              </div>
            );
          })}
          <div className="flex flex-col gap-1 pt-2 text-sm">
            <div className={cn('flex justify-end gap-3', totalPct === 100 ? 'text-emerald-400' : 'text-amber-400')}>
              <span>Somme : {totalPct.toFixed(2)} %</span>
              {totalPct !== 100 && <span>(idéalement 100 %)</span>}
            </div>
            {(() => {
              const paidCount = echeances.filter((e) => e.paye).length;
              const paidCents = echeances.reduce(
                (sum, e) => sum + (e.paye && fraisCents != null && e.pourcentage != null ? (fraisCents * e.pourcentage) / 100 : 0),
                0,
              );
              const totalCents = fraisCents ?? 0;
              return (
                <div className="flex justify-end gap-3 text-muted-foreground">
                  <span className="text-emerald-400 font-medium">{paidCount}</span>
                  <span>/ {echeances.length} échéances payées</span>
                  {fraisCents != null && (
                    <span>
                      · <span className="text-emerald-400 font-medium">{(paidCents / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</span>
                      {' '}encaissés sur {(totalCents / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                    </span>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      <div className="flex justify-end pt-2">

        <Button type="button" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2">
          <Save className="h-4 w-4" />
          {saveMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>
    </div>
  );
};

export default EcheancierEditor;
