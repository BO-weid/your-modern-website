import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Download, Users, GraduationCap, Settings2, Trash2, UserPlus, ArrowRightLeft, Wand2, Plus, Calculator, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as XLSX from 'xlsx';
import { useMathTestScoresByEmail, mathScoreForEmail, type MathTestScoreSummary } from '@/hooks/useMathTestScoresByEmail';

interface Classe {
  id: string;
  nom: string;
  annee_scolaire: string;
  capacite: number;
  ordre: number;
  programme: string | null;
  niveau: string | null;
  option: string | null;
  notes: string | null;
}

interface ClasseEleve {
  id: string;
  classe_id: string;
  inscription_id: string | null;
  source: string;
  prenom: string | null;
  nom: string | null;
  email: string | null;
  telephone: string | null;
  lv1: string | null;
  lv2: string | null;
  option_maths: string | null;
  commentaire: string | null;
  created_at: string;
}

const niveauLabels: Record<string, string> = {
  premiere_annee: '1ère année',
  carre: 'Carré (2A)',
  cube: 'Cube',
  st_1ere: 'ST 1ère',
  '1A': '1A',
  '2A': '2A',
  '3A': '3A',
};

const sourceLabels: Record<string, string> = {
  inscription: 'Inscription finale',
  interne_2a: 'Interne → 2A',
  cube_interne: 'Cube interne',
  redoublant: 'Redoublant',
  manuel: 'Ajout manuel',
};

const sourceBadgeClass: Record<string, string> = {
  inscription: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  interne_2a: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  cube_interne: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  redoublant: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  manuel: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

const mentionLabels: Record<string, string> = {
  felicitations: 'Félicitations du jury',
  tres_bien: 'Très bien',
  bien: 'Bien',
  assez_bien: 'Assez bien',
  sans_mention: 'Sans mention',
  pas_encore: 'Pas encore de résultats',
};

// Mappe le niveau d'inscription (formulaire) vers le niveau de classe (1A/2A/3A)
const NIVEAU_INSCRIPTION_TO_CLASSE: Record<string, string> = {
  premiere_annee: '1A',
  carre: '2A',
  cube: '2A',
  st_1ere: '1A',
  '1A': '1A',
  '2A': '2A',
  '3A': '3A',
};

const suggestClasse = (insc: any, classes: Classe[]): Classe | undefined => {
  const niveau = NIVEAU_INSCRIPTION_TO_CLASSE[insc.niveau_inscription] || null;
  return classes.find(
    (c) =>
      (c.programme || '').toLowerCase() === (insc.programme || '').toLowerCase() &&
      (!c.niveau || !niveau || c.niveau === niveau) &&
      (!c.option || !insc.option_choisie || c.option === insc.option_choisie),
  );
};

const fillRatioColor = (ratio: number) => {
  if (ratio >= 1) return 'bg-red-500';
  if (ratio >= 0.8) return 'bg-emerald-500';
  if (ratio >= 0.5) return 'bg-blue-500';
  return 'bg-blue-500/50';
};

// Score au test de maths : mêmes seuils de couleur que l'onglet Classement
const MathScoreCell = ({ score }: { score: MathTestScoreSummary | undefined }) => {
  if (!score) return <span className="text-muted-foreground">—</span>;
  const colorClass =
    score.percent >= 70
      ? 'border-emerald-500/40 text-emerald-400'
      : score.percent >= 50
        ? 'border-amber-500/40 text-amber-400'
        : 'border-red-500/40 text-red-400';
  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap">
      <span className="text-xs font-mono tabular-nums text-foreground">
        {score.score_total.toFixed(1)} / {score.score_max.toFixed(1)}
      </span>
      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${colorClass}`}>
        {score.percent}%
      </Badge>
    </div>
  );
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

// Fiche élève : { insc, eleve } — inscription finale (riche) et/ou ligne classe_eleves (manuelle)
interface EleveDetail {
  insc: any | null;
  eleve: ClasseEleve | null;
}

const InfoField = ({ label, value, type, span }: { label: string; value?: string | null; type?: 'email' | 'tel'; span?: boolean }) => (
  <div className={span ? 'col-span-2' : ''}>
    {label} :{' '}
    {value ? (
      type === 'email' ? (
        <a href={`mailto:${value}`} className="text-primary hover:underline inline-flex items-center gap-1">
          <Mail className="h-3 w-3" /> {value}
        </a>
      ) : type === 'tel' ? (
        <a href={`tel:${value.replace(/\s/g, '')}`} className="text-primary hover:underline inline-flex items-center gap-1">
          <Phone className="h-3 w-3" /> {value}
        </a>
      ) : (
        <span className="text-foreground">{value}</span>
      )
    ) : (
      <span className="text-foreground">—</span>
    )}
  </div>
);

const EleveDetailDialog = ({ detail, classeNom, mathScore, onClose }: { detail: EleveDetail | null; classeNom: string | null; mathScore: MathTestScoreSummary | undefined; onClose: () => void }) => {
  const insc = detail?.insc;
  const eleve = detail?.eleve;
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // Photo d'identité : le bucket est privé, on signe l'URL à l'ouverture de la fiche
  useEffect(() => {
    setPhotoUrl(null);
    const raw = insc?.photo_identite_url as string | undefined;
    if (!raw) return;
    const match = raw.match(/inscriptions-photos\/(.+)$/);
    const path = match ? match[1] : raw;
    supabase.storage.from('inscriptions-photos').createSignedUrl(path, 3600).then(({ data }) => {
      if (data?.signedUrl) setPhotoUrl(data.signedUrl);
    });
  }, [insc?.id]);

  if (!detail) return null;

  const prenom = insc?.prenom || eleve?.prenom || '';
  const nom = insc?.nom || eleve?.nom || '';
  const email = insc?.email || eleve?.email || '';
  const telephone = insc?.telephone || eleve?.telephone || '';
  const lv1 = insc?.lv1 || eleve?.lv1 || '';
  const lv2 = insc?.lv2 || eleve?.lv2 || '';
  const optionMaths = insc?.option_maths_cube || eleve?.option_maths || '';

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-3 flex-wrap">
            <span>{prenom} {nom}</span>
            {classeNom && <Badge variant="outline" className="font-normal">{classeNom}</Badge>}
            {eleve && (
              <Badge variant="outline" className={sourceBadgeClass[eleve.source] || ''}>{sourceLabels[eleve.source] || eleve.source}</Badge>
            )}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6 text-sm">
          {photoUrl && (
            <img src={photoUrl} alt={`Photo de ${prenom} ${nom}`} className="h-28 w-28 rounded-lg object-cover border border-[hsl(220,20%,20%)]" />
          )}

          <div>
            <h3 className="font-semibold text-foreground mb-2">Coordonnées de l'élève</h3>
            <div className="grid grid-cols-2 gap-2 text-muted-foreground">
              <InfoField label="Email" value={email} type="email" />
              <InfoField label="Téléphone" value={telephone} type="tel" />
              {insc && (
                <>
                  <InfoField label="Civilité" value={insc.civilite} />
                  <InfoField label="Date de naissance" value={insc.date_naissance ? format(new Date(insc.date_naissance), 'dd/MM/yyyy') : null} />
                  <InfoField label="Lieu de naissance" value={insc.lieu_naissance} />
                  <InfoField label="Adresse" value={[insc.adresse, insc.code_postal, insc.ville].filter(Boolean).join(' ')} span />
                </>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-2">Scolarité</h3>
            <div className="grid grid-cols-2 gap-2 text-muted-foreground">
              {insc && (
                <>
                  <InfoField label="Programme" value={insc.programme} />
                  <InfoField label="Niveau" value={niveauLabels[insc.niveau_inscription] || insc.niveau_inscription} />
                  <InfoField label="Option" value={insc.option_choisie} />
                  <InfoField label="Mention bac" value={mentionLabels[insc.mention_bac] || insc.mention_bac} />
                  <InfoField label="Établissement d'origine" value={insc.etablissement_actuel} span />
                </>
              )}
              <InfoField label="LV1" value={lv1} />
              <InfoField label="LV2" value={lv2} />
              <InfoField label="Option maths" value={optionMaths} />
              <div>Test de maths : {mathScore ? <MathScoreCell score={mathScore} /> : <span className="text-foreground">—</span>}</div>
              {insc?.majeures_interets?.length > 0 && <InfoField label="Majeures" value={insc.majeures_interets.join(', ')} span />}
            </div>
          </div>

          {insc && (insc.parent1_nom || insc.parent1_prenom || insc.parent1_email) && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">Responsable légal 1</h3>
              <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                <InfoField label="Nom" value={[insc.parent1_civilite, insc.parent1_prenom, insc.parent1_nom].filter(Boolean).join(' ')} />
                <InfoField label="Email" value={insc.parent1_email} type="email" />
                <InfoField label="Téléphone" value={insc.parent1_telephone} type="tel" />
                <InfoField label="Profession" value={insc.parent1_profession} />
              </div>
            </div>
          )}
          {insc && (insc.parent2_nom || insc.parent2_prenom || insc.parent2_email) && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">Responsable légal 2</h3>
              <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                <InfoField label="Nom" value={[insc.parent2_civilite, insc.parent2_prenom, insc.parent2_nom].filter(Boolean).join(' ')} />
                <InfoField label="Email" value={insc.parent2_email} type="email" />
                <InfoField label="Téléphone" value={insc.parent2_telephone} type="tel" />
                <InfoField label="Profession" value={insc.parent2_profession} />
              </div>
            </div>
          )}

          {insc && (insc.structure_sport_art || insc.referent_nom || insc.referent_prenom) && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">Structure sportive / artistique</h3>
              <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                <InfoField label="Structure" value={insc.structure_sport_art} span />
                <InfoField label="Référent" value={[insc.referent_prenom, insc.referent_nom].filter(Boolean).join(' ')} />
                <InfoField label="Email" value={insc.referent_email} type="email" />
                <InfoField label="Téléphone" value={insc.referent_telephone} type="tel" />
              </div>
            </div>
          )}

          {(insc?.passions || insc?.commentaires || eleve?.commentaire) && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">Informations complémentaires</h3>
              <div className="space-y-2 text-muted-foreground">
                {insc?.passions && <div>Passions : <span className="text-foreground">{insc.passions}</span></div>}
                {insc?.commentaires && <div>Commentaires (inscription) : <span className="text-foreground">{insc.commentaires}</span></div>}
                {eleve?.commentaire && <div>Commentaire (classe) : <span className="text-foreground">{eleve.commentaire}</span></div>}
              </div>
            </div>
          )}

          {!insc && (
            <p className="text-xs text-muted-foreground">Élève ajouté manuellement : pas d'inscription finale liée, seules les informations saisies à l'ajout sont disponibles.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const emptyClasseForm = { nom: '', capacite: 28, programme: '', niveau: '', option: '', annee_scolaire: '2026-2027' };
const emptyEleveForm = { prenom: '', nom: '', email: '', telephone: '', lv2: '', option_maths: '', source: 'interne_2a', commentaire: '' };

const AdminGestionClasses = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('unassigned');
  const [manageOpen, setManageOpen] = useState(false);
  const [classeForm, setClasseForm] = useState<any>(emptyClasseForm);
  const [editingClasseId, setEditingClasseId] = useState<string | null>(null);
  const [addEleveOpen, setAddEleveOpen] = useState(false);
  const [eleveForm, setEleveForm] = useState<any>(emptyEleveForm);
  const [detail, setDetail] = useState<EleveDetail | null>(null);

  const { data: classes } = useQuery({
    queryKey: ['admin-classes'],
    queryFn: async () => {
      const { data, error } = await (supabase.from('classes' as any).select('*').order('ordre', { ascending: true }) as any);
      if (error) throw error;
      return (data || []) as Classe[];
    },
  });

  const { data: eleves } = useQuery({
    queryKey: ['admin-classe-eleves'],
    queryFn: async () => {
      const { data, error } = await (supabase.from('classe_eleves' as any).select('*').order('created_at', { ascending: true }) as any);
      if (error) throw error;
      return (data || []) as ClasseEleve[];
    },
  });

  const { data: inscriptions } = useQuery({
    queryKey: ['admin-inscriptions-for-classes'],
    queryFn: async () => {
      const { data, error } = await (supabase.from('inscriptions_finales' as any).select('*').order('created_at', { ascending: false }) as any);
      if (error) throw error;
      return data || [];
    },
  });

  const { data: mathScores } = useMathTestScoresByEmail();

  const inscriptionsById = useMemo(() => {
    const map: Record<string, any> = {};
    (inscriptions || []).forEach((i: any) => { map[i.id] = i; });
    return map;
  }, [inscriptions]);

  const assignedInscriptionIds = useMemo(
    () => new Set((eleves || []).map((e) => e.inscription_id).filter(Boolean)),
    [eleves],
  );

  const unassigned = useMemo(
    () => (inscriptions || []).filter((i: any) => !assignedInscriptionIds.has(i.id)),
    [inscriptions, assignedInscriptionIds],
  );

  const elevesByClasse = useMemo(() => {
    const map: Record<string, ClasseEleve[]> = {};
    (eleves || []).forEach((e) => {
      if (!map[e.classe_id]) map[e.classe_id] = [];
      map[e.classe_id].push(e);
    });
    return map;
  }, [eleves]);

  // Champs affichés d'un élève : les données de l'inscription priment, la ligne manuelle complète
  const resolveEleve = (e: ClasseEleve) => {
    const insc = e.inscription_id ? inscriptionsById[e.inscription_id] : null;
    return {
      prenom: insc?.prenom || e.prenom || '',
      nom: insc?.nom || e.nom || '',
      email: insc?.email || e.email || '',
      telephone: insc?.telephone || e.telephone || '',
      lv1: insc?.lv1 || e.lv1 || '',
      lv2: insc?.lv2 || e.lv2 || '',
      option: insc?.option_choisie || '',
      option_maths: insc?.option_maths_cube || e.option_maths || '',
      niveau: insc ? (niveauLabels[insc.niveau_inscription] || insc.niveau_inscription) : (sourceLabels[e.source] || ''),
      insc,
    };
  };

  // Score au test de maths d'un élève, rattaché par email (inscription ou ligne manuelle)
  const mathScoreForEleve = (e: ClasseEleve): MathTestScoreSummary | undefined => {
    const insc = e.inscription_id ? inscriptionsById[e.inscription_id] : null;
    return (
      mathScoreForEmail(mathScores, insc?.email) ?? mathScoreForEmail(mathScores, e.email)
    );
  };

  // Moyenne au test de maths des élèves notés d'une classe (niveau de la future classe)
  const mathAvgForClasse = (classeId: string) => {
    const scored = (elevesByClasse[classeId] || [])
      .map((e) => mathScoreForEleve(e))
      .filter(Boolean) as MathTestScoreSummary[];
    if (!scored.length) return null;
    const avg = scored.reduce((s, x) => s + x.score_total, 0) / scored.length;
    const max = scored[0].score_max;
    const pct = max > 0 ? Math.round((avg / max) * 100) : 0;
    return { avg, max, pct, count: scored.length };
  };

  // Khûbe = ajouté comme cube interne, ou inscription finale de niveau cube
  const isKhube = (e: ClasseEleve) =>
    e.source === 'cube_interne' ||
    (e.inscription_id ? inscriptionsById[e.inscription_id]?.niveau_inscription === 'cube' : false);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-classe-eleves'] });
    queryClient.invalidateQueries({ queryKey: ['admin-classes'] });
  };

  const assignInscription = async (inscriptionId: string, classeId: string) => {
    const { error } = await (supabase.from('classe_eleves' as any).insert({ classe_id: classeId, inscription_id: inscriptionId, source: 'inscription' } as any) as any);
    if (error) { toast.error(`Erreur : ${error.message}`); return; }
    toast.success('Élève affecté');
    refresh();
  };

  const assignAllSuggested = async () => {
    const rows = unassigned
      .map((i: any) => ({ insc: i, classe: suggestClasse(i, classes || []) }))
      .filter((r: any) => r.classe)
      .map((r: any) => ({ classe_id: r.classe.id, inscription_id: r.insc.id, source: 'inscription' }));
    if (!rows.length) { toast.info('Aucune suggestion disponible'); return; }
    const { error } = await (supabase.from('classe_eleves' as any).insert(rows as any) as any);
    if (error) { toast.error(`Erreur : ${error.message}`); return; }
    toast.success(`${rows.length} élève(s) affecté(s) selon les suggestions`);
    refresh();
  };

  const moveEleve = async (eleveId: string, classeId: string) => {
    const { error } = await (supabase.from('classe_eleves' as any).update({ classe_id: classeId } as any).eq('id', eleveId) as any);
    if (error) { toast.error(`Erreur : ${error.message}`); return; }
    toast.success('Élève déplacé');
    refresh();
  };

  const removeEleve = async (eleveId: string) => {
    const { error } = await (supabase.from('classe_eleves' as any).delete().eq('id', eleveId) as any);
    if (error) { toast.error(`Erreur : ${error.message}`); return; }
    toast.success('Élève retiré de la classe');
    refresh();
  };

  const addManualEleve = async () => {
    if (!eleveForm.prenom || !eleveForm.nom) { toast.error('Prénom et nom requis'); return; }
    if (activeTab === 'unassigned') return;
    const { error } = await (supabase.from('classe_eleves' as any).insert({
      classe_id: activeTab,
      source: eleveForm.source,
      prenom: eleveForm.prenom,
      nom: eleveForm.nom,
      email: eleveForm.email || null,
      telephone: eleveForm.telephone || null,
      lv2: eleveForm.lv2 || null,
      option_maths: eleveForm.option_maths || null,
      commentaire: eleveForm.commentaire || null,
    } as any) as any);
    if (error) { toast.error(`Erreur : ${error.message}`); return; }
    toast.success('Élève ajouté');
    setAddEleveOpen(false);
    setEleveForm(emptyEleveForm);
    refresh();
  };

  const saveClasse = async () => {
    if (!classeForm.nom) { toast.error('Le nom de la classe est requis'); return; }
    const payload = {
      nom: classeForm.nom,
      capacite: Number(classeForm.capacite) || 25,
      programme: classeForm.programme || null,
      niveau: classeForm.niveau || null,
      option: classeForm.option || null,
      annee_scolaire: classeForm.annee_scolaire || '2026-2027',
    };
    const query = editingClasseId
      ? (supabase.from('classes' as any).update(payload as any).eq('id', editingClasseId) as any)
      : (supabase.from('classes' as any).insert({ ...payload, ordre: (classes?.length || 0) + 1 } as any) as any);
    const { error } = await query;
    if (error) { toast.error(`Erreur : ${error.message}`); return; }
    toast.success(editingClasseId ? 'Classe mise à jour' : 'Classe créée');
    setClasseForm(emptyClasseForm);
    setEditingClasseId(null);
    refresh();
  };

  const deleteClasse = async (classeId: string) => {
    const { error } = await (supabase.from('classes' as any).delete().eq('id', classeId) as any);
    if (error) { toast.error(`Erreur : ${error.message}`); return; }
    toast.success('Classe supprimée');
    if (activeTab === classeId) setActiveTab('unassigned');
    refresh();
  };

  const exportXLSX = () => {
    if (!classes?.length) return;
    const wb = XLSX.utils.book_new();

    const synthese = classes.map((c) => {
      const classeEleves = elevesByClasse[c.id] || [];
      const count = classeEleves.length;
      const redoublants = classeEleves.filter((e) => e.source === 'redoublant').length;
      const khubes = classeEleves.filter((e) => isKhube(e)).length;
      const mathStats = mathAvgForClasse(c.id);
      return {
        'Classe': c.nom,
        'Année scolaire': c.annee_scolaire,
        'Capacité': c.capacite,
        'Inscrits': count,
        'dont khûbes': khubes,
        'dont redoublants': redoublants,
        'Places restantes': c.capacite - count,
        'Remplissage': `${c.capacite ? Math.round((count / c.capacite) * 100) : 0}%`,
        'Moyenne test de maths': mathStats ? `${mathStats.avg.toFixed(1)} / ${mathStats.max.toFixed(1)} (${mathStats.pct}%)` : '',
        'Élèves notés au test': mathStats?.count ?? 0,
      };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(synthese), 'Synthèse');

    classes.forEach((c) => {
      const rows = (elevesByClasse[c.id] || []).map((e) => {
        const r = resolveEleve(e);
        const insc = r.insc;
        const mathScore = mathScoreForEleve(e);
        return {
          'Civilité': insc?.civilite || '',
          'Prénom': r.prenom,
          'Nom': r.nom,
          'Email': r.email,
          'Téléphone': r.telephone,
          'Date de naissance': insc?.date_naissance ? format(new Date(insc.date_naissance), 'dd/MM/yyyy') : '',
          'Niveau': r.niveau,
          'Option': r.option,
          'Option maths': r.option_maths,
          'Test de maths': mathScore ? `${mathScore.score_total.toFixed(1)} / ${mathScore.score_max.toFixed(1)}` : '',
          'Test de maths (%)': mathScore ? `${mathScore.percent}%` : '',
          'LV1': r.lv1,
          'LV2': r.lv2,
          'Mention Bac': insc?.mention_bac || '',
          'Établissement d\'origine': insc?.etablissement_actuel || '',
          'Adresse': insc?.adresse || '',
          'Ville': insc?.ville || '',
          'Code postal': insc?.code_postal || '',
          'Parent 1': insc ? [insc.parent1_civilite, insc.parent1_prenom, insc.parent1_nom].filter(Boolean).join(' ') : '',
          'Parent 1 Email': insc?.parent1_email || '',
          'Parent 1 Tél': insc?.parent1_telephone || '',
          'Parent 2': insc ? [insc.parent2_civilite, insc.parent2_prenom, insc.parent2_nom].filter(Boolean).join(' ') : '',
          'Parent 2 Email': insc?.parent2_email || '',
          'Parent 2 Tél': insc?.parent2_telephone || '',
          'Source': sourceLabels[e.source] || e.source,
          'Commentaire': e.commentaire || '',
        };
      });
      // Nom d'onglet Excel : 31 caractères max
      const sheetName = c.nom.slice(0, 31);
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), sheetName);
    });

    XLSX.writeFile(wb, `classes-weid-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  const totalCapacite = (classes || []).reduce((s, c) => s + c.capacite, 0);
  const totalAffectes = eleves?.length || 0;

  const classeSelectItems = (classes || []).map((c) => (
    <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>
  ));

  const suggestedCount = useMemo(
    () => unassigned.filter((i: any) => suggestClasse(i, classes || [])).length,
    [unassigned, classes],
  );

  return (
    <AdminLayout title="Gestion des classes" description="Remplissage des classes pour la rentrée, connecté aux inscriptions finales">
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Classes" value={classes?.length || 0} icon={GraduationCap} />
          <StatCard label="Élèves affectés" value={totalAffectes} icon={Users} color="text-emerald-400" />
          <StatCard label="Places totales" value={totalCapacite} icon={Users} />
          <StatCard label="Inscriptions non affectées" value={unassigned.length} icon={UserPlus} color={unassigned.length ? 'text-amber-400' : 'text-foreground'} />
        </div>

        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base text-foreground">Remplissage par classe</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setManageOpen(true)} className="gap-2">
                <Settings2 className="h-4 w-4" /> Gérer les classes
              </Button>
              <Button variant="outline" size="sm" onClick={exportXLSX} className="gap-2">
                <Download className="h-4 w-4" /> Exporter Excel
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {(classes || []).map((c) => {
              const classeEleves = elevesByClasse[c.id] || [];
              const count = classeEleves.length;
              const redoublants = classeEleves.filter((e) => e.source === 'redoublant').length;
              const khubes = classeEleves.filter((e) => isKhube(e)).length;
              const ratio = c.capacite ? count / c.capacite : 0;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveTab(c.id)}
                  className="w-full text-left group"
                >
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className={`font-medium ${activeTab === c.id ? 'text-primary' : 'text-foreground'} group-hover:text-primary`}>{c.nom}</span>
                    <span className="text-muted-foreground text-xs">
                      {count} / {c.capacite}
                      {khubes > 0 && <span className="text-purple-400"> · dont {khubes} khûbe{khubes > 1 ? 's' : ''}</span>}
                      {redoublants > 0 && <span className="text-orange-400"> · dont {redoublants} redoublant{redoublants > 1 ? 's' : ''}</span>}
                      {ratio >= 1 && <Badge className="ml-2 bg-red-500/15 text-red-400 border-red-500/30">Complète</Badge>}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[hsl(220,20%,18%)] overflow-hidden flex">
                    <div className={`h-full transition-all ${fillRatioColor(ratio)}`} style={{ width: `${Math.min(100, ((count - redoublants - khubes) / (c.capacite || 1)) * 100)}%` }} />
                    {khubes > 0 && (
                      <div className="h-full bg-purple-400 transition-all" style={{ width: `${Math.min(100, (khubes / (c.capacite || 1)) * 100)}%` }} />
                    )}
                    {redoublants > 0 && (
                      <div className="h-full bg-orange-400 transition-all" style={{ width: `${Math.min(100, (redoublants / (c.capacite || 1)) * 100)}%` }} />
                    )}
                  </div>
                </button>
              );
            })}
            <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500 inline-block" /> Élèves</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-purple-400 inline-block" /> Khûbes</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-orange-400 inline-block" /> Redoublants</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" /> ≥ 80 %</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500 inline-block" /> Complète</span>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap h-auto bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,18%)]">
            <TabsTrigger value="unassigned" className="gap-2">
              Non affectés
              {unassigned.length > 0 && <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30">{unassigned.length}</Badge>}
            </TabsTrigger>
            {(classes || []).map((c) => (
              <TabsTrigger key={c.id} value={c.id}>
                {c.nom} <span className="ml-1.5 text-xs text-muted-foreground">{(elevesByClasse[c.id] || []).length}/{c.capacite}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="unassigned">
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base text-foreground">Inscriptions finales sans classe</CardTitle>
                {suggestedCount > 0 && (
                  <Button size="sm" onClick={assignAllSuggested} className="gap-2">
                    <Wand2 className="h-4 w-4" /> Affecter selon suggestion ({suggestedCount})
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {unassigned.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">Toutes les inscriptions finales sont affectées à une classe. Les nouvelles inscriptions apparaîtront ici automatiquement.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Élève</TableHead>
                        <TableHead>Programme</TableHead>
                        <TableHead>Niveau</TableHead>
                        <TableHead>Option</TableHead>
                        <TableHead>Test de maths</TableHead>
                        <TableHead>Suggestion</TableHead>
                        <TableHead className="text-right">Affecter à</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {unassigned.map((i: any) => {
                        const sugg = suggestClasse(i, classes || []);
                        return (
                          <TableRow key={i.id} onClick={() => setDetail({ insc: i, eleve: null })} className="cursor-pointer">
                            <TableCell>
                              <div className="font-medium text-foreground">{i.prenom} {i.nom}</div>
                              <div className="text-xs text-muted-foreground">{i.email}</div>
                            </TableCell>
                            <TableCell>{i.programme}</TableCell>
                            <TableCell>{niveauLabels[i.niveau_inscription] || i.niveau_inscription}</TableCell>
                            <TableCell>{i.option_choisie || '—'}</TableCell>
                            <TableCell><MathScoreCell score={mathScoreForEmail(mathScores, i.email)} /></TableCell>
                            <TableCell onClick={(ev) => ev.stopPropagation()}>
                              {sugg ? (
                                <Button variant="outline" size="sm" onClick={() => assignInscription(i.id, sugg.id)} className="gap-1.5 h-7 text-xs">
                                  <Plus className="h-3 w-3" /> {sugg.nom}
                                </Button>
                              ) : (
                                <span className="text-xs text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right" onClick={(ev) => ev.stopPropagation()}>
                              <Select onValueChange={(v) => assignInscription(i.id, v)}>
                                <SelectTrigger className="h-8 w-44 ml-auto text-xs">
                                  <SelectValue placeholder="Choisir une classe" />
                                </SelectTrigger>
                                <SelectContent>{classeSelectItems}</SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {(classes || []).map((c) => (
            <TabsContent key={c.id} value={c.id}>
              <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-base text-foreground flex items-center gap-3 flex-wrap">
                    <span>{c.nom} — {(elevesByClasse[c.id] || []).length} / {c.capacite} places</span>
                    {(() => {
                      const stats = mathAvgForClasse(c.id);
                      return stats ? (
                        <span className="flex items-center gap-1.5 text-xs font-normal text-sky-400" title="Moyenne au test de maths des élèves notés de la classe">
                          <Calculator className="h-3.5 w-3.5" />
                          Test de maths : {stats.avg.toFixed(1)} / {stats.max.toFixed(1)} ({stats.pct} %) · {stats.count} noté{stats.count > 1 ? 's' : ''}
                        </span>
                      ) : null;
                    })()}
                  </CardTitle>
                  <Button size="sm" onClick={() => { setEleveForm(emptyEleveForm); setAddEleveOpen(true); }} className="gap-2">
                    <UserPlus className="h-4 w-4" /> Ajouter un élève
                  </Button>
                </CardHeader>
                <CardContent>
                  {(elevesByClasse[c.id] || []).length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4">Aucun élève dans cette classe pour le moment.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Élève</TableHead>
                          <TableHead>Téléphone</TableHead>
                          <TableHead>LV2</TableHead>
                          <TableHead>Maths</TableHead>
                          <TableHead>Test de maths</TableHead>
                          <TableHead>Source</TableHead>
                          <TableHead>Commentaire</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(elevesByClasse[c.id] || []).map((e) => {
                          const r = resolveEleve(e);
                          return (
                            <TableRow key={e.id} onClick={() => setDetail({ eleve: e, insc: r.insc })} className="cursor-pointer">
                              <TableCell>
                                <div className="font-medium text-foreground">{r.prenom} {r.nom}</div>
                                <div className="text-xs text-muted-foreground">{r.email}</div>
                              </TableCell>
                              <TableCell className="text-sm">{r.telephone || '—'}</TableCell>
                              <TableCell className="text-sm">{r.lv2 || '—'}</TableCell>
                              <TableCell className="text-sm">{r.option_maths || '—'}</TableCell>
                              <TableCell><MathScoreCell score={mathScoreForEleve(e)} /></TableCell>
                              <TableCell>
                                <Badge variant="outline" className={sourceBadgeClass[e.source] || ''}>{sourceLabels[e.source] || e.source}</Badge>
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">{e.commentaire || ''}</TableCell>
                              <TableCell className="text-right" onClick={(ev) => ev.stopPropagation()}>
                                <div className="flex items-center justify-end gap-1.5">
                                  <Select onValueChange={(v) => moveEleve(e.id, v)}>
                                    <SelectTrigger className="h-7 w-8 px-1.5 [&>svg:last-child]:hidden" title="Déplacer vers une autre classe">
                                      <ArrowRightLeft className="h-3.5 w-3.5" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {(classes || []).filter((cl) => cl.id !== c.id).map((cl) => (
                                        <SelectItem key={cl.id} value={cl.id}>{cl.nom}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-7 w-8 px-1.5 text-red-400 hover:text-red-300">
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Retirer {r.prenom} {r.nom} ?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          L'élève sera retiré de la classe. {e.inscription_id ? "Son inscription finale n'est pas supprimée : il repassera dans « Non affectés »." : 'Cette ligne manuelle sera supprimée.'}
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => removeEleve(e.id)}>Retirer</AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* Fiche détaillée de l'élève (clic sur une ligne) */}
      <EleveDetailDialog
        detail={detail}
        classeNom={detail?.eleve ? (classes || []).find((c) => c.id === detail.eleve!.classe_id)?.nom || null : null}
        mathScore={detail?.eleve ? mathScoreForEleve(detail.eleve) : mathScoreForEmail(mathScores, detail?.insc?.email)}
        onClose={() => setDetail(null)}
      />

      {/* Dialog ajout manuel d'un élève (internes 2A, cubes internes…) */}
      <Dialog open={addEleveOpen} onOpenChange={setAddEleveOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Ajouter un élève</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="eleve-prenom">Prénom *</Label>
                <Input id="eleve-prenom" value={eleveForm.prenom} onChange={(e) => setEleveForm({ ...eleveForm, prenom: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="eleve-nom">Nom *</Label>
                <Input id="eleve-nom" value={eleveForm.nom} onChange={(e) => setEleveForm({ ...eleveForm, nom: e.target.value })} />
              </div>
            </div>
            <div>
              <Label htmlFor="eleve-email">Email</Label>
              <Input id="eleve-email" type="email" value={eleveForm.email} onChange={(e) => setEleveForm({ ...eleveForm, email: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="eleve-tel">Téléphone</Label>
                <Input id="eleve-tel" value={eleveForm.telephone} onChange={(e) => setEleveForm({ ...eleveForm, telephone: e.target.value })} />
              </div>
              <div>
                <Label>Provenance</Label>
                <Select value={eleveForm.source} onValueChange={(v) => setEleveForm({ ...eleveForm, source: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="interne_2a">Interne → 2A</SelectItem>
                    <SelectItem value="cube_interne">Cube interne</SelectItem>
                    <SelectItem value="redoublant">Redoublant</SelectItem>
                    <SelectItem value="manuel">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="eleve-lv2">LV2</Label>
                <Input id="eleve-lv2" value={eleveForm.lv2} onChange={(e) => setEleveForm({ ...eleveForm, lv2: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="eleve-maths">Option maths</Label>
                <Input id="eleve-maths" placeholder="appliquées / approfondies" value={eleveForm.option_maths} onChange={(e) => setEleveForm({ ...eleveForm, option_maths: e.target.value })} />
              </div>
            </div>
            <div>
              <Label htmlFor="eleve-comment">Commentaire</Label>
              <Textarea id="eleve-comment" rows={2} value={eleveForm.commentaire} onChange={(e) => setEleveForm({ ...eleveForm, commentaire: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddEleveOpen(false)}>Annuler</Button>
            <Button onClick={addManualEleve}>Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de gestion des classes (CRUD) */}
      <Dialog open={manageOpen} onOpenChange={(o) => { setManageOpen(o); if (!o) { setClasseForm(emptyClasseForm); setEditingClasseId(null); } }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Gérer les classes</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Classe</TableHead>
                  <TableHead>Année</TableHead>
                  <TableHead>Capacité</TableHead>
                  <TableHead>Inscrits</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(classes || []).map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.nom}</TableCell>
                    <TableCell>{c.annee_scolaire}</TableCell>
                    <TableCell>{c.capacite}</TableCell>
                    <TableCell>{(elevesByClasse[c.id] || []).length}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => {
                            setEditingClasseId(c.id);
                            setClasseForm({ nom: c.nom, capacite: c.capacite, programme: c.programme || '', niveau: c.niveau || '', option: c.option || '', annee_scolaire: c.annee_scolaire });
                          }}
                        >
                          Modifier
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-8 px-1.5 text-red-400 hover:text-red-300">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Supprimer la classe {c.nom} ?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Les {(elevesByClasse[c.id] || []).length} affectation(s) de cette classe seront supprimées. Les inscriptions finales liées repasseront dans « Non affectés ».
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteClasse(c.id)}>Supprimer</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="border-t border-[hsl(220,20%,18%)] pt-4 space-y-3">
              <p className="text-sm font-medium text-foreground">{editingClasseId ? 'Modifier la classe' : 'Nouvelle classe'}</p>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <Label htmlFor="classe-nom">Nom *</Label>
                  <Input id="classe-nom" value={classeForm.nom} onChange={(e) => setClasseForm({ ...classeForm, nom: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="classe-capacite">Capacité</Label>
                  <Input id="classe-capacite" type="number" min={1} value={classeForm.capacite} onChange={(e) => setClasseForm({ ...classeForm, capacite: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <Label>Programme</Label>
                  <Select value={classeForm.programme || 'none'} onValueChange={(v) => setClasseForm({ ...classeForm, programme: v === 'none' ? '' : v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      <SelectItem value="ECG">ECG</SelectItem>
                      <SelectItem value="MPSI">MPSI</SelectItem>
                      <SelectItem value="PCSI">PCSI</SelectItem>
                      <SelectItem value="school-talents">School Talents</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Niveau</Label>
                  <Select value={classeForm.niveau || 'none'} onValueChange={(v) => setClasseForm({ ...classeForm, niveau: v === 'none' ? '' : v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      <SelectItem value="1A">1A</SelectItem>
                      <SelectItem value="2A">2A</SelectItem>
                      <SelectItem value="3A">3A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Option</Label>
                  <Select value={classeForm.option || 'none'} onValueChange={(v) => setClasseForm({ ...classeForm, option: v === 'none' ? '' : v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      <SelectItem value="ESH">ESH</SelectItem>
                      <SelectItem value="HGG">HGG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="classe-annee">Année scolaire</Label>
                  <Input id="classe-annee" value={classeForm.annee_scolaire} onChange={(e) => setClasseForm({ ...classeForm, annee_scolaire: e.target.value })} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Programme / niveau / option servent à suggérer automatiquement la classe des nouvelles inscriptions finales.</p>
              <div className="flex justify-end gap-2">
                {editingClasseId && (
                  <Button variant="outline" onClick={() => { setEditingClasseId(null); setClasseForm(emptyClasseForm); }}>Annuler</Button>
                )}
                <Button onClick={saveClasse}>{editingClasseId ? 'Enregistrer' : 'Créer la classe'}</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminGestionClasses;
