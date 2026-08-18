import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { FileSignature, Printer, Search, FilePlus2, ReceiptText } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { generateCertificatePDF } from '@/components/certificates/CertificatePDFGenerator';
import ProformaInvoiceForm from '@/components/admin/certificats/ProformaInvoiceForm';

// Année académique à venir (celle de l'inscription) : bascule au 1er août
const nextAcademicYear = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() + 1 >= 8 ? `${y + 1}/${y + 2}` : `${y}/${y + 1}`;
};

const niveauLabels: Record<string, string> = {
  premiere_annee: '1ère année',
  carre: 'Carré (2e année)',
  cube: 'Cube',
  '1A': '1ère année',
  '2A': '2e année',
  '3A': '3e année',
  st_1ere: 'Première',
};

// Libellés de programme proposés par défaut (modifiables avant génération)
const programDefaults = (programme: string): { fr: string; en: string } => {
  const p = (programme || '').toLowerCase();
  if (p.includes('mpsi'))
    return {
      fr: 'Classe Préparatoire aux Grandes Écoles – filière scientifique (MPSI)',
      en: 'Scientific track of the Preparatory Program for Grandes Écoles (MPSI)',
    };
  if (p.includes('pcsi'))
    return {
      fr: 'Classe Préparatoire aux Grandes Écoles – filière scientifique (PCSI)',
      en: 'Scientific track of the Preparatory Program for Grandes Écoles (PCSI)',
    };
  if (p.includes('ecg'))
    return {
      fr: 'Classe Préparatoire aux Grandes Écoles – filière économique et commerciale (ECG)',
      en: 'Economics and Business track of the Preparatory Program for Grandes Écoles (ECG)',
    };
  return {
    fr: 'Bachelor en Management de WeiD School Talents',
    en: 'Bachelor in Management of WeiD School Talents',
  };
};

interface InscriptionRow {
  id: string;
  civilite: string | null;
  prenom: string;
  nom: string;
  date_naissance: string | null;
  lieu_naissance: string | null;
  programme: string | null;
  niveau_inscription: string | null;
  status: string | null;
  adresse: string | null;
  ville: string | null;
  code_postal: string | null;
  email: string | null;
  frais_scolarite_cents: number | null;
}

interface CertForm {
  civility: string;
  firstName: string;
  lastName: string;
  birthDate: string; // yyyy-MM-dd
  birthPlace: string;
  programFr: string;
  programEn: string;
  academicYear: string;
  city: string;
  issueDate: string; // yyyy-MM-dd
}

const emptyForm = (): CertForm => ({
  civility: 'Monsieur',
  firstName: '',
  lastName: '',
  birthDate: '',
  birthPlace: '',
  programFr: programDefaults('ecg').fr,
  programEn: programDefaults('ecg').en,
  academicYear: nextAcademicYear(),
  city: 'Paris',
  issueDate: format(new Date(), 'yyyy-MM-dd'),
});

const AdminCertificatsScolarite = () => {
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<CertForm | null>(null);
  const [generating, setGenerating] = useState(false);
  const [tab, setTab] = useState<'certificat' | 'proforma'>('certificat');

  const { data: inscriptions = [], isLoading } = useQuery({
    queryKey: ['certificats-inscriptions'],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('inscriptions_finales' as any)
        .select('id, civilite, prenom, nom, date_naissance, lieu_naissance, programme, niveau_inscription, status, adresse, ville, code_postal, email, frais_scolarite_cents')
        .order('nom') as any);
      if (error) throw error;
      return (data ?? []) as InscriptionRow[];
    },
  });

  const programmes = useMemo(
    () => Array.from(new Set(inscriptions.map((i) => i.programme).filter(Boolean))) as string[],
    [inscriptions],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inscriptions.filter((i) => {
      if (programFilter !== 'all' && i.programme !== programFilter) return false;
      if (!q) return true;
      return `${i.prenom} ${i.nom}`.toLowerCase().includes(q);
    });
  }, [inscriptions, search, programFilter]);

  const selectInscription = (i: InscriptionRow) => {
    setSelectedId(i.id);
    const defaults = programDefaults(i.programme ?? '');
    setForm({
      civility: (i.civilite ?? '').startsWith('Mme') ? 'Madame' : 'Monsieur',
      firstName: i.prenom,
      lastName: i.nom,
      birthDate: i.date_naissance ?? '',
      birthPlace: i.lieu_naissance ?? '',
      programFr: defaults.fr,
      programEn: defaults.en,
      academicYear: nextAcademicYear(),
      city: 'Paris',
      issueDate: format(new Date(), 'yyyy-MM-dd'),
    });
  };

  const startBlank = () => {
    setSelectedId(null);
    setForm(emptyForm());
    setTab('certificat');
  };

  const selectedInscription = useMemo(
    () => inscriptions.find((i) => i.id === selectedId) ?? null,
    [inscriptions, selectedId],
  );

  const set = (key: keyof CertForm) => (value: string) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const generate = async () => {
    if (!form) return;
    if (!form.firstName.trim() || !form.lastName.trim() || !form.birthDate || !form.birthPlace.trim()) {
      toast.error('Prénom, nom, date et lieu de naissance sont requis sur le certificat.');
      return;
    }
    setGenerating(true);
    try {
      const issue = parseISO(form.issueDate);
      await generateCertificatePDF({
        variant: 'inscription',
        civility: form.civility,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        birthDate: format(parseISO(form.birthDate), 'dd/MM/yyyy'),
        birthPlace: form.birthPlace.trim(),
        programFr: form.programFr.trim(),
        programEn: form.programEn.trim(),
        academicYear: form.academicYear.trim(),
        city: form.city.trim(),
        dateFr: format(issue, 'd MMMM yyyy', { locale: fr }),
        dateEn: format(issue, 'MMMM d, yyyy'),
        signatoryName: 'David COLLE',
        signatoryTitleFr: 'Président et Doyen de WeiD',
        signatoryTitleEn: 'Dean and President of WeiD',
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Génération impossible');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AdminLayout title="Certificats & factures pro forma">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileSignature className="h-6 w-6" /> Certificats & factures pro forma
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Certificat d'inscription bilingue (FR/EN) et facture pro forma des frais de scolarité pour l'année
              académique {nextAcademicYear()} — générés depuis les inscriptions finales.
            </p>
          </div>
          <Button variant="outline" onClick={startBlank} className="gap-2">
            <FilePlus2 className="h-4 w-4" /> Certificat vierge
          </Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[360px,1fr]">
          {/* Liste des inscrits */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Inscriptions finales</CardTitle>
              <div className="space-y-2 pt-1">
                <Select value={programFilter} onValueChange={setProgramFilter}>
                  <SelectTrigger><SelectValue placeholder="Programme" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les programmes</SelectItem>
                    {programmes.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 max-h-[560px] overflow-y-auto">
              {isLoading ? (
                <div className="p-4 space-y-2">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
              ) : filtered.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground text-center">Aucune inscription.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {filtered.map((i) => (
                    <li key={i.id}>
                      <button
                        type="button"
                        onClick={() => selectInscription(i)}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-muted/60 transition-colors ${selectedId === i.id ? 'bg-muted font-medium' : ''}`}
                      >
                        {i.nom} {i.prenom}
                        <span className="block text-xs text-muted-foreground">
                          {i.programme ?? '—'}{i.niveau_inscription ? ` · ${niveauLabels[i.niveau_inscription] ?? i.niveau_inscription}` : ''}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Formulaire d'édition */}
          <Tabs value={tab} onValueChange={(v) => setTab(v as 'certificat' | 'proforma')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="certificat" className="gap-2">
                <FileSignature className="h-4 w-4" /> Certificat d'inscription
              </TabsTrigger>
              <TabsTrigger value="proforma" className="gap-2">
                <ReceiptText className="h-4 w-4" /> Facture pro forma
              </TabsTrigger>
            </TabsList>

            <TabsContent value="certificat">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contenu du certificat</CardTitle>
            </CardHeader>
            <CardContent>
              {!form ? (
                <p className="text-sm text-muted-foreground py-10 text-center">
                  Sélectionnez une inscription, ou partez d'un certificat vierge.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <Label>Civilité</Label>
                      <Select value={form.civility} onValueChange={set('civility')}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Monsieur">Monsieur</SelectItem>
                          <SelectItem value="Madame">Madame</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Prénom</Label>
                      <Input value={form.firstName} onChange={(e) => set('firstName')(e.target.value)} />
                    </div>
                    <div>
                      <Label>Nom</Label>
                      <Input value={form.lastName} onChange={(e) => set('lastName')(e.target.value)} />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label>Date de naissance</Label>
                      <Input type="date" value={form.birthDate} onChange={(e) => set('birthDate')(e.target.value)} />
                    </div>
                    <div>
                      <Label>Lieu de naissance</Label>
                      <Input value={form.birthPlace} onChange={(e) => set('birthPlace')(e.target.value)} placeholder="ex. Paris" />
                    </div>
                  </div>

                  <div>
                    <Label>Programme (français)</Label>
                    <Input value={form.programFr} onChange={(e) => set('programFr')(e.target.value)} />
                  </div>
                  <div>
                    <Label>Programme (anglais)</Label>
                    <Input value={form.programEn} onChange={(e) => set('programEn')(e.target.value)} />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <Label>Année académique</Label>
                      <Input value={form.academicYear} onChange={(e) => set('academicYear')(e.target.value)} placeholder="2026/2027" />
                    </div>
                    <div>
                      <Label>Ville d'édition</Label>
                      <Input value={form.city} onChange={(e) => set('city')(e.target.value)} />
                    </div>
                    <div>
                      <Label>Date d'édition</Label>
                      <Input type="date" value={form.issueDate} onChange={(e) => set('issueDate')(e.target.value)} />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button onClick={generate} disabled={generating} className="gap-2">
                      <Printer className="h-4 w-4" />
                      {generating ? 'Génération…' : 'Générer le certificat (PDF)'}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    La boîte d'impression du navigateur s'ouvre : choisissez « Enregistrer au format PDF ».
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
            </TabsContent>

            <TabsContent value="proforma">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Facture pro forma — frais de scolarité</CardTitle>
                </CardHeader>
                <CardContent>
                  <ProformaInvoiceForm inscription={selectedInscription} academicYear={nextAcademicYear()} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminCertificatsScolarite;
