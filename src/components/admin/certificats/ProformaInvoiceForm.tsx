import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Plus, Printer, Save, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  generateProformaPDF,
  formatEuroCents,
  type ProformaEcheance,
} from '@/components/certificates/ProformaInvoiceGenerator';

export interface ProformaInscription {
  id: string;
  prenom: string;
  nom: string;
  programme: string | null;
  adresse: string | null;
  ville: string | null;
  code_postal: string | null;
  email: string | null;
  frais_scolarite_cents: number | null;
}

interface EcheanceLine {
  libelle: string;
  date: string | null; // YYYY-MM-DD
  montantEuros: string;
}

interface ProformaFormState {
  clientName: string;
  clientAddress: string;
  clientPostalCode: string;
  clientCity: string;
  clientEmail: string;
  designation: string;
  description: string;
  montantEuros: string;
  includeEcheancier: boolean;
  issueDate: string; // yyyy-MM-dd
}

const parseEuros = (value: string): number | null => {
  const v = parseFloat(value.replace(/\s/g, '').replace(',', '.'));
  return isNaN(v) ? null : Math.round(v * 100);
};

interface ProformaInvoiceFormProps {
  inscription: ProformaInscription | null;
  academicYear: string;
}

const ProformaInvoiceForm = ({ inscription, academicYear }: ProformaInvoiceFormProps) => {
  const qc = useQueryClient();
  const [form, setForm] = useState<ProformaFormState | null>(null);
  const [echeances, setEcheances] = useState<EcheanceLine[]>([]);
  const [generating, setGenerating] = useState(false);

  const { data: dbEcheances } = useQuery({
    queryKey: ['proforma_echeances', inscription?.id],
    enabled: !!inscription,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('inscriptions_finales_echeances')
        .select('libelle, pourcentage, montant_cents, date_echeance, ordre')
        .eq('inscription_id', inscription!.id)
        .order('ordre', { ascending: true });
      if (error) throw error;
      return data as {
        libelle: string | null;
        pourcentage: number | null;
        montant_cents: number | null;
        date_echeance: string | null;
      }[];
    },
  });

  // Pré-remplissage à la sélection d'une inscription
  useEffect(() => {
    if (!inscription) {
      setForm(null);
      setEcheances([]);
      return;
    }
    const fullName = `${inscription.prenom} ${inscription.nom}`.trim();
    setForm({
      clientName: fullName,
      clientAddress: inscription.adresse ?? '',
      clientPostalCode: inscription.code_postal ?? '',
      clientCity: inscription.ville ?? '',
      clientEmail: inscription.email ?? '',
      designation: `Frais de scolarité — Année scolaire ${academicYear}`,
      description: `Inscription de ${fullName} au programme ${inscription.programme ?? 'WeiD'} pour l'année scolaire ${academicYear}. Établissement d'enseignement supérieur privé.`,
      montantEuros:
        inscription.frais_scolarite_cents != null ? String(inscription.frais_scolarite_cents / 100) : '',
      includeEcheancier: true,
      issueDate: format(new Date(), 'yyyy-MM-dd'),
    });
  }, [inscription, academicYear]);

  useEffect(() => {
    if (!inscription || !dbEcheances) return;
    const frais = inscription.frais_scolarite_cents;
    setEcheances(
      dbEcheances.map((e) => {
        const cents =
          e.montant_cents ??
          (frais != null && e.pourcentage != null ? Math.round((frais * Number(e.pourcentage)) / 100) : null);
        return {
          libelle: e.libelle ?? '',
          date: e.date_echeance,
          montantEuros: cents != null ? String(cents / 100) : '',
        };
      }),
    );
  }, [inscription, dbEcheances]);

  const set = (key: keyof ProformaFormState) => (value: string | boolean) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const montantCents = useMemo(() => (form ? parseEuros(form.montantEuros) : null), [form]);

  const totalEcheancesCents = useMemo(
    () => echeances.reduce((sum, e) => sum + (parseEuros(e.montantEuros) ?? 0), 0),
    [echeances],
  );

  const ecartCents = montantCents != null && echeances.length > 0 ? totalEcheancesCents - montantCents : 0;

  const updateEcheance = (idx: number, patch: Partial<EcheanceLine>) =>
    setEcheances((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));

  const addEcheance = () => setEcheances((prev) => [...prev, { libelle: '', date: null, montantEuros: '' }]);

  const removeEcheance = (idx: number) => setEcheances((prev) => prev.filter((_, i) => i !== idx));

  const saveMontantMutation = useMutation({
    mutationFn: async () => {
      if (!inscription || montantCents == null) throw new Error('Montant invalide');
      const { error } = await (supabase as any)
        .from('inscriptions_finales')
        .update({ frais_scolarite_cents: montantCents })
        .eq('id', inscription.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Montant enregistré sur la fiche inscription');
      qc.invalidateQueries({ queryKey: ['certificats-inscriptions'] });
      qc.invalidateQueries({ queryKey: ['inscriptions_finales'] });
    },
    onError: () => toast.error("Impossible d'enregistrer le montant"),
  });

  const generate = async () => {
    if (!form) return;
    if (!form.clientName.trim()) {
      toast.error('Le nom du destinataire est requis.');
      return;
    }
    if (montantCents == null || montantCents <= 0) {
      toast.error('Le montant total des frais de scolarité est requis.');
      return;
    }
    setGenerating(true);
    try {
      const lines: ProformaEcheance[] = form.includeEcheancier
        ? echeances
            .filter((e) => e.libelle.trim() || e.montantEuros.trim())
            .map((e) => ({ libelle: e.libelle, date: e.date, montantCents: parseEuros(e.montantEuros) }))
        : [];
      const [firstName, ...rest] = form.clientName.trim().split(/\s+/);
      await generateProformaPDF({
        clientName: form.clientName.trim(),
        clientAddress: form.clientAddress.trim(),
        clientPostalCode: form.clientPostalCode.trim(),
        clientCity: form.clientCity.trim(),
        clientEmail: form.clientEmail.trim(),
        designation: form.designation.trim(),
        description: form.description.trim(),
        montantCents,
        academicYear,
        echeances: lines,
        issueDateFr: format(parseISO(form.issueDate), 'd MMMM yyyy', { locale: fr }),
        firstName: inscription?.prenom ?? firstName,
        lastName: inscription?.nom ?? rest.join(' '),
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Génération impossible');
    } finally {
      setGenerating(false);
    }
  };

  if (!form) {
    return (
      <p className="text-sm text-muted-foreground py-10 text-center">
        Sélectionnez une inscription pour préparer la facture pro forma.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold mb-2">Destinataire</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Nom complet</Label>
            <Input value={form.clientName} onChange={(e) => set('clientName')(e.target.value)} />
          </div>
          <div>
            <Label>E-mail</Label>
            <Input value={form.clientEmail} onChange={(e) => set('clientEmail')(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr,120px,1fr] mt-3">
          <div>
            <Label>Adresse</Label>
            <Input value={form.clientAddress} onChange={(e) => set('clientAddress')(e.target.value)} />
          </div>
          <div>
            <Label>Code postal</Label>
            <Input value={form.clientPostalCode} onChange={(e) => set('clientPostalCode')(e.target.value)} />
          </div>
          <div>
            <Label>Ville</Label>
            <Input value={form.clientCity} onChange={(e) => set('clientCity')(e.target.value)} />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Frais de scolarité</h3>
        <div>
          <Label>Désignation</Label>
          <Input value={form.designation} onChange={(e) => set('designation')(e.target.value)} />
        </div>
        <div className="mt-3">
          <Label>Description</Label>
          <Textarea rows={2} value={form.description} onChange={(e) => set('description')(e.target.value)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 mt-3">
          <div>
            <Label>Montant total (€ TTC — TVA non applicable)</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                step="0.01"
                value={form.montantEuros}
                onChange={(e) => set('montantEuros')(e.target.value)}
                placeholder="Ex : 15 750"
              />
              {inscription && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title="Enregistrer ce montant sur la fiche inscription"
                  onClick={() => saveMontantMutation.mutate()}
                  disabled={saveMontantMutation.isPending || montantCents == null}
                >
                  <Save className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          <div>
            <Label>Date d'émission</Label>
            <Input type="date" value={form.issueDate} onChange={(e) => set('issueDate')(e.target.value)} />
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer select-none">
            <Checkbox
              checked={form.includeEcheancier}
              onCheckedChange={(checked) => set('includeEcheancier')(checked === true)}
            />
            Inclure l'échéancier prévisionnel
          </label>
          {form.includeEcheancier && (
            <Button type="button" size="sm" variant="outline" onClick={addEcheance} className="gap-2">
              <Plus className="h-4 w-4" /> Ajouter
            </Button>
          )}
        </div>
        {form.includeEcheancier && (
          <div className="space-y-2">
            {echeances.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                Aucune échéance sur la fiche inscription — ajoutez des lignes, ou décochez pour ne montrer que le total.
              </p>
            ) : (
              echeances.map((e, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <Input
                    className="col-span-5"
                    placeholder="Libellé (ex : Mensualité octobre)"
                    value={e.libelle}
                    onChange={(ev) => updateEcheance(idx, { libelle: ev.target.value })}
                  />
                  <Input
                    className="col-span-3"
                    type="date"
                    value={e.date ?? ''}
                    onChange={(ev) => updateEcheance(idx, { date: ev.target.value || null })}
                  />
                  <Input
                    className="col-span-3"
                    type="number"
                    step="0.01"
                    placeholder="Montant €"
                    value={e.montantEuros}
                    onChange={(ev) => updateEcheance(idx, { montantEuros: ev.target.value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="col-span-1 text-destructive"
                    onClick={() => removeEcheance(idx)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
            {echeances.length > 0 && (
              <div
                className={`flex justify-end gap-3 text-sm ${ecartCents === 0 ? 'text-muted-foreground' : 'text-amber-500'}`}
              >
                <span>Total échéances : {formatEuroCents(totalEcheancesCents)}</span>
                {ecartCents !== 0 && montantCents != null && (
                  <span>(écart de {formatEuroCents(ecartCents)} avec le montant total)</span>
                )}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Les modifications de l'échéancier faites ici ne servent qu'au PDF — le suivi des paiements se gère sur la
              fiche, page Inscriptions finales.
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-end pt-2">
        <Button onClick={generate} disabled={generating} className="gap-2">
          <Printer className="h-4 w-4" />
          {generating ? 'Génération…' : 'Générer la facture pro forma (PDF)'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        La boîte d'impression du navigateur s'ouvre : choisissez « Enregistrer au format PDF ». Le document porte la
        mention « Facture pro forma » et ne vaut pas facture : les factures officielles restent émises via Pennylane
        selon l'échéancier.
      </p>
    </div>
  );
};

export default ProformaInvoiceForm;
