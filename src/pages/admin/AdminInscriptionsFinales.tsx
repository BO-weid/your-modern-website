import { useQuery } from '@tanstack/react-query';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useMemo, useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { ClipboardList, Eye, Download, Users, GraduationCap, Wallet, BookOpen, Languages, Link, Copy, Check, Trash2, ChevronDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ManualInscriptionDialog from '@/components/admin/inscriptions/ManualInscriptionDialog';
import EcheancierEditor from '@/components/admin/inscriptions/EcheancierEditor';
import * as XLSX from 'xlsx';


const mentionLabels: Record<string, string> = {
  felicitations: 'Félicitations du jury',
  tres_bien: 'Très bien',
  bien: 'Bien',
  assez_bien: 'Assez bien',
  sans_mention: 'Sans mention',
  pas_encore: 'Pas encore de résultats',
};

const niveauLabels: Record<string, string> = {
  premiere_annee: '1ère année',
  carre: 'Carré (2e année)',
  cube: 'Cube',
};

const StatCard = ({ label, value, icon: Icon, color = 'text-foreground' }: { label: string; value: number | string; icon?: any; color?: string }) => (
  <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
    <CardContent className="pt-5 pb-4 flex items-center gap-3">
      {Icon && <Icon className={`h-5 w-5 ${color} shrink-0`} />}
      <div>
        <div className={`text-xl font-bold ${color}`}>{value}</div>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </CardContent>
  </Card>
);

const BreakdownRow = ({ label, value }: { label: string; value: number }) => (
  <div className="flex justify-between items-center py-1.5 border-b border-[hsl(220,20%,18%)] last:border-0">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm font-semibold text-foreground">{value}</span>
  </div>
);

const PUBLISHED_URL = 'https://weid.education';

const InscriptionLinkCopier = () => {
  const [copied, setCopied] = useState<string | null>(null);

  const copyLink = async (programme?: string) => {
    const url = programme
      ? `${PUBLISHED_URL}/inscription-finale?programme=${programme}`
      : `${PUBLISHED_URL}/inscription-finale`;
    await navigator.clipboard.writeText(url);
    setCopied(programme || 'all');
    toast.success('Lien copié dans le presse-papier');
    setTimeout(() => setCopied(null), 2000);
  };

  const CopyBtn = ({ label, programme }: { label: string; programme?: string }) => {
    const isCopied = copied === (programme || 'all');
    return (
      <Button variant="outline" size="sm" onClick={() => copyLink(programme)} className="gap-2">
        {isCopied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
        {label}
      </Button>
    );
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Link className="h-4 w-4 text-muted-foreground" />
      <span className="text-sm text-muted-foreground mr-1">Lien d'inscription :</span>
      <CopyBtn label="Général" />
      <CopyBtn label="ECG" programme="ECG" />
      <CopyBtn label="MPSI" programme="MPSI" />
      <CopyBtn label="PCSI" programme="PCSI" />
      <CopyBtn label="School Talents" programme="school-talents" />
    </div>
  );
};


function FilterDropdown({
  label,
  values,
  selected,
  onChange,
  formatValue,
}: {
  label: string;
  values: string[];
  selected: string[];
  onChange: (vals: string[]) => void;
  formatValue?: (v: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (val: string) => {
    if (selected.includes(val)) onChange(selected.filter(s => s !== val));
    else onChange([...selected, val]);
  };

  const isActive = selected.length > 0;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`h-8 text-xs px-3 gap-1.5 rounded-md border flex items-center whitespace-nowrap transition-colors ${
          isActive
            ? 'bg-primary/10 border-primary/40 text-primary'
            : 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)] text-muted-foreground hover:text-foreground'
        }`}
      >
        {isActive ? `${label} (${selected.length})` : label}
        <ChevronDown className="h-3 w-3 shrink-0" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,22%)] rounded-md shadow-lg p-1 min-w-[200px] max-h-64 overflow-y-auto">
          {values.length === 0 && (
            <div className="text-xs text-muted-foreground px-2 py-1.5">Aucune valeur</div>
          )}
          {values.map(v => (
            <label
              key={v}
              className="flex items-center gap-2 px-2 py-1.5 text-xs text-foreground hover:bg-[hsl(220,20%,16%)] rounded-sm cursor-pointer"
            >
              <Checkbox
                checked={selected.includes(v)}
                onCheckedChange={() => toggle(v)}
                className="h-3.5 w-3.5"
              />
              <span className="truncate">{formatValue ? formatValue(v) : v}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

const AdminInscriptionsFinales = () => {
  const [selectedInscription, setSelectedInscription] = useState<any>(null);
  const [filters, setFilters] = useState<{ programme: string[]; niveau: string[]; option: string[]; lv2: string[] }>({
    programme: [], niveau: [], option: [], lv2: [],
  });

  const { data: inscriptions, isLoading, refetch } = useQuery({
    queryKey: ['inscriptions_finales'],
    queryFn: async () => {
      const { data, error } = await (supabase.from('inscriptions_finales' as any).select('*').order('created_at', { ascending: false }) as any);
      if (error) throw error;
      
      // Generate signed URLs for private bucket photos
      const withSignedUrls = await Promise.all(
        (data as any[]).map(async (inscription: any) => {
          if (inscription.photo_identite_url) {
            // photo_identite_url is stored as the raw storage path (filename) in the bucket.
            // Handle legacy values that might contain a full URL by stripping a bucket prefix if present.
            const rawPath = inscription.photo_identite_url as string;
            const match = rawPath.match(/inscriptions-photos\/(.+)$/);
            const path = match ? match[1] : rawPath;
            const { data: signedData, error: signedErr } = await supabase.storage
              .from('inscriptions-photos')
              .createSignedUrl(path, 3600); // 1h expiry
            if (signedErr) {
              console.warn('[Inscriptions] createSignedUrl failed for', path, signedErr);
            }
            return { ...inscription, photo_signed_url: signedData?.signedUrl || null };
          }
          return { ...inscription, photo_signed_url: null };
        })
      );
      
      return withSignedUrls;
    },
  });

  // Fetch candidatures for acompte count
  const { data: candidatures } = useQuery({
    queryKey: ['candidatures_acomptes'],
    queryFn: async () => {
      const { data, error } = await supabase.from('candidatures').select('id, status, program').eq('status', 'acompte_verse');
      if (error) throw error;
      return data;
    },
  });

  // Fetch math test scores computed from responses + config
  const { data: mathScoresMap } = useQuery({
    queryKey: ['math_test_computed_scores_for_inscriptions'],
    queryFn: async () => {
      const stripAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const normName = (fn?: string | null, ln?: string | null) =>
        `${stripAccents((fn || '').toLowerCase().trim())}|${stripAccents((ln || '').toLowerCase().trim())}`;

      // 1. All candidatures (program lookup) + their contacts (fallback email/name)
      const { data: cands, error: candErr } = await supabase
        .from('candidatures')
        .select('id, program, contact_id');
      if (candErr) throw candErr;

      const contactIds = [...new Set((cands || []).map((c: any) => c.contact_id).filter(Boolean))];
      const contactEmailMap: Record<string, string> = {};
      const contactNameMap: Record<string, string> = {};
      if (contactIds.length) {
        const { data: contacts, error: contErr } = await supabase
          .from('contacts')
          .select('id, email, first_name, last_name')
          .in('id', contactIds);
        if (contErr) throw contErr;
        contacts?.forEach((c: any) => {
          contactEmailMap[c.id] = c.email?.toLowerCase().trim();
          contactNameMap[c.id] = normName(c.first_name, c.last_name);
        });
      }

      // 2. Math test inscriptions — primary source of truth (email + name typed by the student)
      const { data: mtInscriptions, error: mtErr } = await supabase
        .from('math_test_inscriptions')
        .select('candidature_id, email, first_name, last_name, program');
      if (mtErr) throw mtErr;

      // 3. All responses (we'll filter by candidature_ids that exist)
      const candidatureIds = (cands || []).map((c: any) => c.id);
      if (!candidatureIds.length) return { byEmail: {}, byName: {} };
      // Paginate responses (Supabase default cap is 1000 rows per query)
      const responses: any[] = [];
      const PAGE_SIZE = 1000;
      let from = 0;
      while (true) {
        const { data: page, error: respErr } = await supabase
          .from('math_test_reponses')
          .select('candidature_id, question_number, reponse')
          .in('candidature_id', candidatureIds)
          .range(from, from + PAGE_SIZE - 1);
        if (respErr) throw respErr;
        if (!page || page.length === 0) break;
        responses.push(...page);
        if (page.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
      }
      if (!responses.length) return { byEmail: {}, byName: {} };

      // 4. Active config
      const { data: config, error: confErr } = await supabase
        .from('math_test_config')
        .select('question_number, program, reponse_correcte, pts_correct, pts_incorrect, pts_vide')
        .eq('is_active', true);
      if (confErr) throw confErr;

      const configMap: Record<string, Record<number, any>> = {};
      config?.forEach((c: any) => {
        if (!configMap[c.program]) configMap[c.program] = {};
        configMap[c.program][c.question_number] = c;
      });

      const candProgramMap: Record<string, string> = {};
      const candContactMap: Record<string, string> = {};
      cands?.forEach((c: any) => {
        candProgramMap[c.id] = c.program;
        candContactMap[c.id] = c.contact_id;
      });

      // candidature_id -> list of math_test_inscriptions identifiers (email + name)
      const mtByCand: Record<string, { emails: Set<string>; names: Set<string> }> = {};
      mtInscriptions?.forEach((mt: any) => {
        if (!mt.candidature_id) return;
        if (!mtByCand[mt.candidature_id]) mtByCand[mt.candidature_id] = { emails: new Set(), names: new Set() };
        const e = mt.email?.toLowerCase().trim();
        if (e) mtByCand[mt.candidature_id].emails.add(e);
        mtByCand[mt.candidature_id].names.add(normName(mt.first_name, mt.last_name));
      });

      const programConfigKey = (prog: string) => {
        if (prog?.toLowerCase().includes('ecg')) return 'prepa-ecg';
        if (prog?.toLowerCase().includes('mpsi') || prog?.toLowerCase().includes('pcsi')) return 'prepa-mpsi';
        return prog;
      };

      const scoresByEmail: Record<string, { score: number; max: number }> = {};
      const scoresByName: Record<string, { score: number; max: number }> = {};

      // Group responses by candidature
      const respByCand: Record<string, any[]> = {};
      responses?.forEach((r: any) => {
        if (!respByCand[r.candidature_id]) respByCand[r.candidature_id] = [];
        respByCand[r.candidature_id].push(r);
      });

      for (const [candId, resps] of Object.entries(respByCand)) {
        // Determine program: prefer candidature.program, fallback to math_test_inscription.program
        let programRaw = candProgramMap[candId];
        if (!programRaw) {
          const mtMatch = mtInscriptions?.find((m: any) => m.candidature_id === candId);
          programRaw = mtMatch?.program;
        }
        const program = programConfigKey(programRaw);
        const qConfig = configMap[program];
        if (!qConfig) continue;

        const respMap: Record<number, string | null> = {};
        for (const r of resps) {
          if (!(r.question_number in respMap)) respMap[r.question_number] = r.reponse;
        }

        let score = 0;
        let max = 0;
        for (const [qNumStr, conf] of Object.entries(qConfig)) {
          if (!conf.reponse_correcte) continue;
          max += Number(conf.pts_correct);
          const reponse = respMap[Number(qNumStr)] ?? null;
          if (reponse == null || reponse === '') score += Number(conf.pts_vide);
          else if (reponse === conf.reponse_correcte) score += Number(conf.pts_correct);
          else score += Number(conf.pts_incorrect);
        }

        const result = { score: Math.round(score * 100) / 100, max: Math.round(max * 100) / 100 };

        // Collect every email/name key tied to this candidature: contact + math_test_inscription
        const emailKeys = new Set<string>();
        const nameKeys = new Set<string>();
        const contactEmail = contactEmailMap[candContactMap[candId]];
        const contactName = contactNameMap[candContactMap[candId]];
        if (contactEmail) emailKeys.add(contactEmail);
        if (contactName) nameKeys.add(contactName);
        const mtKeys = mtByCand[candId];
        mtKeys?.emails.forEach((e) => emailKeys.add(e));
        mtKeys?.names.forEach((n) => nameKeys.add(n));

        emailKeys.forEach((e) => {
          if (!scoresByEmail[e] || score > scoresByEmail[e].score) scoresByEmail[e] = result;
        });
        nameKeys.forEach((n) => {
          if (!scoresByName[n] || score > scoresByName[n].score) scoresByName[n] = result;
        });
      }

      return { byEmail: scoresByEmail, byName: scoresByName };
    },
  });

  const stats = useMemo(() => {
    if (!inscriptions) return null;
    const total = inscriptions.length;
    const ecg = inscriptions.filter((i: any) => i.programme === 'ECG').length;
    const mpsi = inscriptions.filter((i: any) => i.programme === 'MPSI').length;
    const pcsi = inscriptions.filter((i: any) => i.programme === 'PCSI').length;
    const talents = inscriptions.filter((i: any) => {
      const p = (i.programme || '').toString().toLowerCase().trim();
      return p === 'school-talents' || p === 'talents' || p.includes('talent');
    }).length;
    const premiereAnnee = inscriptions.filter((i: any) => i.niveau_inscription === 'premiere_annee').length;
    const carre = inscriptions.filter((i: any) => i.niveau_inscription === 'carre').length;
    const cube = inscriptions.filter((i: any) => i.niveau_inscription === 'cube').length;
    const esh = inscriptions.filter((i: any) => i.option_choisie === 'ESH').length;
    const hgg = inscriptions.filter((i: any) => i.option_choisie === 'HGG').length;
    const nouveau = inscriptions.filter((i: any) => i.status === 'nouveau').length;
    const traite = inscriptions.filter((i: any) => i.status === 'traite').length;

    // LV2 breakdown
    const lv2Map: Record<string, number> = {};
    inscriptions.forEach((i: any) => {
      const lv2 = (i.lv2 || '').trim();
      if (lv2) {
        const key = lv2.charAt(0).toUpperCase() + lv2.slice(1).toLowerCase();
        lv2Map[key] = (lv2Map[key] || 0) + 1;
      }
    });
    const lv2Sorted = Object.entries(lv2Map).sort((a, b) => b[1] - a[1]);

    return { total, ecg, mpsi, pcsi, talents, premiereAnnee, carre, cube, esh, hgg, nouveau, traite, lv2Sorted };

  }, [inscriptions]);

  const filterOptions = useMemo(() => {
    const uniq = (arr: any[]) => [...new Set(arr.map((v) => (v ?? '').toString().trim()).filter(Boolean))].sort();
    return {
      programme: uniq((inscriptions || []).map((i: any) => i.programme)),
      niveau: uniq((inscriptions || []).map((i: any) => i.niveau_inscription)),
      option: uniq((inscriptions || []).map((i: any) => i.option_choisie)),
      lv2: uniq((inscriptions || []).map((i: any) => {
        const lv = (i.lv2 || '').trim();
        return lv ? lv.charAt(0).toUpperCase() + lv.slice(1).toLowerCase() : '';
      })),
    };
  }, [inscriptions]);

  const filteredInscriptions = useMemo(() => {
    if (!inscriptions) return [];
    return inscriptions.filter((i: any) => {
      if (filters.programme.length && !filters.programme.includes((i.programme || '').toString().trim())) return false;
      if (filters.niveau.length && !filters.niveau.includes((i.niveau_inscription || '').toString().trim())) return false;
      if (filters.option.length && !filters.option.includes((i.option_choisie || '').toString().trim())) return false;
      if (filters.lv2.length) {
        const lv = (i.lv2 || '').trim();
        const norm = lv ? lv.charAt(0).toUpperCase() + lv.slice(1).toLowerCase() : '';
        if (!filters.lv2.includes(norm)) return false;
      }
      return true;
    });
  }, [inscriptions, filters]);

  const activeFilterCount = filters.programme.length + filters.niveau.length + filters.option.length + filters.lv2.length;

  const getMathScore = (email: string, prenom?: string, nom?: string) => {
    if (!mathScoresMap) return null;
    const stripAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const emailKey = email?.toLowerCase().trim();
    let entry = mathScoresMap.byEmail[emailKey];
    if (!entry && prenom && nom) {
      const nameKey = `${stripAccents(prenom.toLowerCase().trim())}|${stripAccents(nom.toLowerCase().trim())}`;
      entry = mathScoresMap.byName[nameKey];
    }
    if (!entry) return null;
    const pct = entry.max > 0 ? Math.round((entry.score / entry.max) * 100) : 0;
    return { score: entry.score, max: entry.max, pct };
  };

  const acomptesCount = candidatures?.length || 0;

  const updateStatus = async (id: string, status: string) => {
    const { error } = await (supabase.from('inscriptions_finales' as any).update({ status } as any).eq('id', id) as any);
    if (error) {
      toast.error('Erreur lors de la mise à jour');
      return;
    }
    toast.success('Statut mis à jour');
    refetch();
  };

  const deleteInscription = async (id: string) => {
    const { error } = await (supabase.from('inscriptions_finales' as any).delete().eq('id', id) as any);
    if (error) {
      toast.error('Erreur lors de la suppression');
      return;
    }
    toast.success('Inscription supprimée');
    refetch();
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'nouveau': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'traite': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'archive': return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const exportXLSX = async () => {
    if (!filteredInscriptions?.length) return;

    // Fetch échéanciers for all filtered inscriptions (school-talents notamment)
    const ids = filteredInscriptions.map((i: any) => i.id);
    const { data: echeancesData } = await (supabase as any)
      .from('inscriptions_finales_echeances')
      .select('*')
      .in('inscription_id', ids)
      .order('ordre', { ascending: true });

    const echeancesByInscription: Record<string, any[]> = {};
    (echeancesData || []).forEach((e: any) => {
      if (!echeancesByInscription[e.inscription_id]) echeancesByInscription[e.inscription_id] = [];
      echeancesByInscription[e.inscription_id].push(e);
    });

    const maxEcheances = Math.max(0, ...Object.values(echeancesByInscription).map((arr) => arr.length));
    const fmtDate = (d: string | null) => (d ? format(new Date(d), 'dd/MM/yyyy', { locale: fr }) : '');
    const fmtEur = (cents: number | null | undefined) =>
      cents != null ? (cents / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';

    const rows = filteredInscriptions.map((i: any) => {
      const ech = echeancesByInscription[i.id] || [];
      const totalPaidCents = ech.reduce(
        (sum: number, e: any) => sum + (e.paye && e.montant_cents ? e.montant_cents : 0),
        0,
      );
      const base: Record<string, any> = {
        'Nom': i.nom,
        'Prénom': i.prenom,
        'Email': i.email,
        'Téléphone': i.telephone || '',
        'Programme': i.programme,
        'Niveau': niveauLabels[i.niveau_inscription] || i.niveau_inscription,
        'Option': i.option_choisie || '',
        'Mention Bac': mentionLabels[i.mention_bac] || i.mention_bac || '',
        'LV1': i.lv1 || '',
        'LV2': i.lv2 || '',
        'Taille T-shirt': i.taille_tshirt || '',
        'Majeures': i.majeures_interets?.join(', ') || '',
        'Adresse': i.adresse || '',
        'Ville': i.ville || '',
        'Code postal': i.code_postal || '',
        'Établissement': i.etablissement_actuel || '',
        'Parent 1': [i.parent1_civilite, i.parent1_prenom, i.parent1_nom].filter(Boolean).join(' '),
        'Parent 1 Email': i.parent1_email || '',
        'Parent 1 Tél': i.parent1_telephone || '',
        'Parent 1 Profession': i.parent1_profession || '',
        'Parent 2': [i.parent2_civilite, i.parent2_prenom, i.parent2_nom].filter(Boolean).join(' '),
        'Parent 2 Email': i.parent2_email || '',
        'Parent 2 Tél': i.parent2_telephone || '',
        'Parent 2 Profession': i.parent2_profession || '',
        'Passions': i.passions || '',
        'Commentaires': i.commentaires || '',
        'Statut': i.status,
        'Date inscription': format(new Date(i.created_at), 'dd/MM/yyyy', { locale: fr }),
        'Frais scolarité (€)': fmtEur(i.frais_scolarite_cents),
        'Notes frais': i.frais_scolarite_notes || '',
        'Nb échéances': ech.length,
        'Échéances payées': ech.filter((e: any) => e.paye).length,
        'Total payé (€)': fmtEur(totalPaidCents),
      };
      for (let k = 0; k < maxEcheances; k++) {
        const e = ech[k];
        const n = k + 1;
        base[`Éch. ${n} libellé`] = e?.libelle || '';
        base[`Éch. ${n} %`] = e?.pourcentage ?? '';
        base[`Éch. ${n} date`] = fmtDate(e?.date_echeance);
        base[`Éch. ${n} montant (€)`] = fmtEur(e?.montant_cents);
        base[`Éch. ${n} payé`] = e?.paye ? 'Oui' : 'Non';
        base[`Éch. ${n} date paiement`] = fmtDate(e?.date_paiement);
      }
      return base;
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inscriptions');
    XLSX.writeFile(wb, `inscriptions-finales-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };


  return (
    <AdminLayout title="Inscriptions Finales" description="Gestion des inscriptions finalisées par les candidats admis">
      <div className="space-y-6">
        {/* Top Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total inscriptions" value={stats?.total || 0} icon={Users} color="text-foreground" />
          <StatCard label="Acomptes versés" value={acomptesCount} icon={Wallet} color="text-emerald-400" />
          <StatCard label="Nouvelles" value={stats?.nouveau || 0} icon={ClipboardList} color="text-blue-400" />
          <StatCard label="Traitées" value={stats?.traite || 0} icon={Eye} color="text-emerald-400" />
        </div>

        {/* Breakdown cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Programme */}
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <GraduationCap className="h-4 w-4" /> Programme
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <BreakdownRow label="ECG" value={stats?.ecg || 0} />
              <BreakdownRow label="MPSI" value={stats?.mpsi || 0} />
              <BreakdownRow label="PCSI" value={stats?.pcsi || 0} />
              <BreakdownRow label="Talents" value={stats?.talents || 0} />

            </CardContent>
          </Card>

          {/* Niveau */}
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> Niveau
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <BreakdownRow label="1ère année" value={stats?.premiereAnnee || 0} />
              <BreakdownRow label="Carré (2e année)" value={stats?.carre || 0} />
              <BreakdownRow label="Cube" value={stats?.cube || 0} />
            </CardContent>
          </Card>

          {/* Option ECG */}
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <GraduationCap className="h-4 w-4" /> Options ECG
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <BreakdownRow label="ESH" value={stats?.esh || 0} />
              <BreakdownRow label="HGG" value={stats?.hgg || 0} />
            </CardContent>
          </Card>

          {/* LV2 */}
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Languages className="h-4 w-4" /> LV2
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {stats?.lv2Sorted?.length ? (
                stats.lv2Sorted.map(([lang, count]) => (
                  <BreakdownRow key={lang} label={lang} value={count} />
                ))
              ) : (
                <p className="text-xs text-muted-foreground py-2">Aucune donnée</p>
              )}
            </CardContent>
          </Card>
        </div>
        {/* Actions */}
        <div className="flex flex-wrap justify-between gap-2">
          <InscriptionLinkCopier />
          <div className="flex gap-2">
            <ManualInscriptionDialog onCreated={() => refetch()} />
            <Button variant="outline" size="sm" onClick={exportXLSX} className="gap-2">
              <Download className="h-4 w-4" />
              Exporter XLSX
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <FilterDropdown
            label="Programme"
            values={filterOptions.programme}
            selected={filters.programme}
            onChange={(v) => setFilters({ ...filters, programme: v })}
          />
          <FilterDropdown
            label="Niveau"
            values={filterOptions.niveau}
            selected={filters.niveau}
            onChange={(v) => setFilters({ ...filters, niveau: v })}
            formatValue={(v) => niveauLabels[v] || v}
          />
          <FilterDropdown
            label="Option ECG"
            values={filterOptions.option}
            selected={filters.option}
            onChange={(v) => setFilters({ ...filters, option: v })}
          />
          <FilterDropdown
            label="LV2"
            values={filterOptions.lv2}
            selected={filters.lv2}
            onChange={(v) => setFilters({ ...filters, lv2: v })}
          />
          {activeFilterCount > 0 && (
            <button
              onClick={() => setFilters({ programme: [], niveau: [], option: [], lv2: [] })}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <X className="h-3 w-3" /> Réinitialiser les filtres
            </button>
          )}
          <span className="text-xs text-muted-foreground ml-auto">
            {filteredInscriptions.length} inscription{filteredInscriptions.length > 1 ? 's' : ''}
            {activeFilterCount > 0 && inscriptions ? ` sur ${inscriptions.length}` : ''}
          </span>
        </div>

        {/* Table */}
        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : !inscriptions?.length ? (
              <div className="text-center py-12">
                <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Aucune inscription pour le moment</p>
              </div>
            ) : !filteredInscriptions.length ? (
              <div className="text-center py-12">
                <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Aucune inscription ne correspond à ces critères</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-[hsl(220,20%,18%)]">
                      <TableHead>Nom</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Programme</TableHead>
                      <TableHead>Niveau</TableHead>
                      <TableHead>Test maths</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInscriptions.map((inscription: any) => (
                      <TableRow key={inscription.id} className="border-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,14%)]">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              {inscription.photo_signed_url && <AvatarImage src={inscription.photo_signed_url} alt={`${inscription.prenom} ${inscription.nom}`} className="object-cover" />}
                              <AvatarFallback className="text-xs bg-muted">{inscription.prenom?.[0]}{inscription.nom?.[0]}</AvatarFallback>

                            </Avatar>
                            {inscription.prenom} {inscription.nom}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{inscription.email}</TableCell>
                        <TableCell><Badge variant="outline">{inscription.programme}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{niveauLabels[inscription.niveau_inscription] || inscription.niveau_inscription}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {(() => {
                            const score = getMathScore(inscription.email, inscription.prenom, inscription.nom);
                            if (!score) return <span className="text-muted-foreground">/</span>;
                            return <span className="text-foreground font-medium">{score.score}/{score.max} ({score.pct}%)</span>;
                          })()}
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColor(inscription.status)}>{inscription.status}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(inscription.created_at), 'dd/MM/yyyy', { locale: fr })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => setSelectedInscription(inscription)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <ManualInscriptionDialog editData={inscription} onCreated={() => refetch()} />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Supprimer cette inscription&nbsp;?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    L'inscription de {inscription.prenom} {inscription.nom} ({inscription.email}) sera définitivement supprimée. Cette action est irréversible.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteInscription(inscription.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Supprimer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedInscription} onOpenChange={() => setSelectedInscription(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
          {selectedInscription && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground">
                  {selectedInscription.prenom} {selectedInscription.nom}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6 text-sm">
                {/* Status */}
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground">Statut :</span>
                  <Select value={selectedInscription.status} onValueChange={(v) => { updateStatus(selectedInscription.id, v); setSelectedInscription({ ...selectedInscription, status: v }); }}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nouveau">Nouveau</SelectItem>
                      <SelectItem value="traite">Traité</SelectItem>
                      <SelectItem value="archive">Archivé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Personal */}
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Informations personnelles</h3>
                  <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                    <div>Civilité : <span className="text-foreground">{selectedInscription.civilite}</span></div>
                    <div>Date de naissance : <span className="text-foreground">{selectedInscription.date_naissance ? format(new Date(selectedInscription.date_naissance), 'dd/MM/yyyy') : '-'}</span></div>
                    <div>Lieu de naissance : <span className="text-foreground">{selectedInscription.lieu_naissance || '-'}</span></div>
                    <div>Téléphone : <span className="text-foreground">{selectedInscription.telephone || '-'}</span></div>
                    <div className="col-span-2">Adresse : <span className="text-foreground">{selectedInscription.adresse} {selectedInscription.code_postal} {selectedInscription.ville}</span></div>
                    <div>Email : <span className="text-foreground">{selectedInscription.email}</span></div>
                    <div>Établissement : <span className="text-foreground">{selectedInscription.etablissement_actuel || '-'}</span></div>
                  </div>
                </div>

                {/* Academic */}
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Scolarité</h3>
                  <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                    <div>Programme : <span className="text-foreground">{selectedInscription.programme}</span></div>
                    <div>Niveau : <span className="text-foreground">{niveauLabels[selectedInscription.niveau_inscription] || selectedInscription.niveau_inscription}</span></div>
                    {selectedInscription.option_choisie && <div>Option : <span className="text-foreground">{selectedInscription.option_choisie}</span></div>}
                    <div>LV1 : <span className="text-foreground">{selectedInscription.lv1 || '-'}</span></div>
                    <div>LV2 : <span className="text-foreground">{selectedInscription.lv2 || '-'}</span></div>
                    <div>Mention bac : <span className="text-foreground">{mentionLabels[selectedInscription.mention_bac] || selectedInscription.mention_bac}</span></div>
                    {selectedInscription.programme === 'ECG' && (selectedInscription.niveau_inscription === 'cube' || selectedInscription.niveau_inscription === 'carre') && (
                      <div className="col-span-2 flex items-center gap-2">
                        <span>Option maths :</span>
                        <Select
                          value={selectedInscription.option_maths_cube || ''}
                          onValueChange={async (v) => {
                            const { error } = await (supabase.from('inscriptions_finales' as any).update({ option_maths_cube: v } as any).eq('id', selectedInscription.id) as any);
                            if (error) { toast.error("Erreur lors de la mise à jour"); return; }
                            setSelectedInscription({ ...selectedInscription, option_maths_cube: v });
                            toast.success("Option maths mise à jour");
                            refetch();
                          }}
                        >
                          <SelectTrigger className="w-64 h-8">
                            <SelectValue placeholder="Choisir une option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="appliquees">Mathématiques appliquées</SelectItem>
                            <SelectItem value="approfondies">Mathématiques approfondies</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    {selectedInscription.majeures_interets?.length > 0 && <div className="col-span-2">Majeures : <span className="text-foreground">{selectedInscription.majeures_interets.join(', ')}</span></div>}
                    <div>Taille t-shirt : <span className="text-foreground">{selectedInscription.taille_tshirt}</span></div>
                  </div>
                </div>

                {/* Parents */}
                {(selectedInscription.parent1_nom || selectedInscription.parent1_prenom) && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Responsable légal 1</h3>
                    <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                      <div>Nom : <span className="text-foreground">{selectedInscription.parent1_civilite} {selectedInscription.parent1_prenom} {selectedInscription.parent1_nom}</span></div>
                      <div>Email : <span className="text-foreground">{selectedInscription.parent1_email || '-'}</span></div>
                      <div>Téléphone : <span className="text-foreground">{selectedInscription.parent1_telephone || '-'}</span></div>
                      <div>Profession : <span className="text-foreground">{selectedInscription.parent1_profession || '-'}</span></div>
                    </div>
                  </div>
                )}
                {(selectedInscription.parent2_nom || selectedInscription.parent2_prenom) && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Responsable légal 2</h3>
                    <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                      <div>Nom : <span className="text-foreground">{selectedInscription.parent2_civilite} {selectedInscription.parent2_prenom} {selectedInscription.parent2_nom}</span></div>
                      <div>Email : <span className="text-foreground">{selectedInscription.parent2_email || '-'}</span></div>
                      <div>Téléphone : <span className="text-foreground">{selectedInscription.parent2_telephone || '-'}</span></div>
                      <div>Profession : <span className="text-foreground">{selectedInscription.parent2_profession || '-'}</span></div>
                    </div>
                  </div>
                )}

                {/* Extra */}
                {(selectedInscription.passions || selectedInscription.commentaires) && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Informations complémentaires</h3>
                    {selectedInscription.passions && <div className="text-muted-foreground mb-2">Passions : <span className="text-foreground">{selectedInscription.passions}</span></div>}
                    {selectedInscription.commentaires && <div className="text-muted-foreground">Commentaires : <span className="text-foreground">{selectedInscription.commentaires}</span></div>}
                  </div>
                )}

                {/* Structure sportive / artistique (School Talents) */}
                {(selectedInscription.structure_sport_art || selectedInscription.referent_nom || selectedInscription.referent_prenom) && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Structure sportive / artistique</h3>
                    <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                      <div className="col-span-2">Structure : <span className="text-foreground">{selectedInscription.structure_sport_art || '-'}</span></div>
                      <div>Référent : <span className="text-foreground">{selectedInscription.referent_prenom} {selectedInscription.referent_nom}</span></div>
                      <div>Email : <span className="text-foreground">{selectedInscription.referent_email || '-'}</span></div>
                      <div>Téléphone : <span className="text-foreground">{selectedInscription.referent_telephone || '-'}</span></div>
                    </div>
                  </div>
                )}

                {/* Frais & échéancier (compta — admin only) */}
                <div className="pt-2 border-t border-[hsl(220,20%,18%)]">
                  <h3 className="font-semibold text-foreground mb-3">Frais &amp; échéancier (compta)</h3>
                  <EcheancierEditor
                    inscriptionId={selectedInscription.id}
                    initialFraisCents={selectedInscription.frais_scolarite_cents ?? null}
                    initialFraisNotes={selectedInscription.frais_scolarite_notes ?? null}
                    onSaved={() => refetch()}
                  />
                </div>
              </div>
            </>
          )}

        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminInscriptionsFinales;
