import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Trash2, Calendar } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { CRMTalent } from './CRMTalentsTable';
import { NIVEAU_OPTIONS, ARTISTE_SPORTIF_OPTIONS } from './talentFormConfig';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

interface Props {
  talent: CRMTalent | null;
  onClose: () => void;
}

const PRIORITE_OPTIONS: { value: string; label: string; cls: string }[] = [
  { value: "P3 don't know", label: "P3 (don't know)", cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'P2 MQL potentiel', label: 'P2 (MQL potentiel)', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'P1 MQL', label: 'P1 (MQL)', cls: 'bg-green-100 text-green-800 border-green-200' },
];

const STATUT_CONTACT_OPTIONS: { value: string; cls: string }[] = [
  { value: 'Eu au téléphone', cls: 'bg-green-100 text-green-800 border-green-200' },
  { value: 'Message sur le répondeur', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  { value: 'SMS envoyé', cls: 'bg-amber-50 text-amber-900 border-amber-200' },
  { value: 'Appelé sans réponse', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  { value: 'Vu en direct', cls: 'bg-pink-100 text-pink-800 border-pink-200' },
  { value: 'Faux numéro', cls: 'bg-red-100 text-red-800 border-red-200' },
  { value: 'Mail envoyé', cls: 'bg-gray-200 text-gray-800 border-gray-300' },
  { value: 'Déchet', cls: 'bg-gray-200 text-gray-800 border-gray-300' },
];

const QUALIFICATION_OPTIONS: { value: string; cls: string }[] = [
  { value: 'Déchet', cls: 'bg-red-100 text-red-800 border-red-200' },
  { value: 'Deal mort', cls: 'bg-red-100 text-red-800 border-red-200' },
  { value: 'Candidature refusée', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  { value: 'Contact intéressant', cls: 'bg-gray-200 text-gray-800 border-gray-300' },
  { value: 'A qualifier', cls: 'bg-gray-200 text-gray-800 border-gray-300' },
  { value: 'MQL potentiel (dans 1 an min)', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'MQL potentiel (année pro)', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'MQL validé', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'MQL validé +++', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'Candidature en cours', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  { value: 'Candidature effectuée', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  { value: 'Entretien planifié', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'En attente de confirmation', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'Confirmation - sans acompte', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'Confirmation finale', cls: 'bg-green-100 text-green-800 border-green-200' },
];

function getCls(opts: { value: string; cls: string }[], val?: string) {
  return opts.find(o => o.value === val)?.cls;
}

function ColoredSelect({
  value, onChange, options, placeholder,
}: {
  value?: string;
  onChange: (v: string) => void;
  options: { value: string; label?: string; cls: string }[];
  placeholder?: string;
}) {
  const current = options.find(o => o.value === value);
  return (
    <Select value={value || ''} onValueChange={onChange}>
      <SelectTrigger
        className={`h-8 text-xs border ${current ? current.cls : 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]'}`}
      >
        <SelectValue placeholder={placeholder || 'Sélectionner'} />
      </SelectTrigger>
      <SelectContent className="max-h-64">
        {options.map(o => (
          <SelectItem key={o.value} value={o.value}>
            <span className={`inline-block px-2 py-0.5 rounded border text-xs ${o.cls}`}>
              {o.label || o.value}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function EditTalentSheet({ talent, onClose }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (talent) {
      const f: Record<string, string> = {};
      Object.entries(talent).forEach(([k, v]) => { if (v != null) f[k] = String(v); });
      const c = (talent.commentaire ?? '').toString().trim();
      const d = (talent.discipline ?? '').toString().trim();
      f.discipline = [c, d].filter(Boolean).join(' / ');
      delete f.commentaire;
      setForm(f);
    }
  }, [talent]);

  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const { error } = await supabase.from('crm_talents').update({
        prenom: data.prenom || null,
        nom: data.nom || null,
        email: data.email || null,
        telephone: data.telephone || null,
        commentaire: null,
        nature_lead: data.nature_lead || null,
        discipline: data.discipline || null,
        niveau_etudes: data.niveau_etudes || null,
        statut_contact: data.statut_contact || null,
        qualification: data.qualification || null,
        artiste_sportif: data.artiste_sportif || null,
        commentaires: data.commentaires || null,
        artiste_ou_sportif: data.artiste_ou_sportif || null,
        next_step: data.next_step || null,
        boucle_mail: data.boucle_mail || null,
        priorite: data.priorite || null,
        date_next_step: data.date_next_step || null,
        dernier_contact: data.dernier_contact || null,
        commentaire_francois: data.commentaire_francois || null,
      }).eq('id', talent!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Talent mis à jour');
      onClose();
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('crm_talents').delete().eq('id', talent!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Talent supprimé');
      onClose();
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const set = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const inputCls = "h-8 text-xs bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]";
  const labelCls = "text-[11px] text-muted-foreground mb-0.5 block";

  return (
    <Sheet open={!!talent} onOpenChange={open => !open && onClose()}>
      <SheetContent className="w-[900px] sm:max-w-[900px] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)] p-4">
        <SheetHeader className="mb-3">
          <SheetTitle className="font-serif text-base">Modifier le talent</SheetTitle>
        </SheetHeader>

        <div className="grid grid-cols-3 gap-x-4 gap-y-2">
          {/* Col 1: Identité */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div><Label className={labelCls}>Prénom</Label><Input className={inputCls} value={form.prenom || ''} onChange={e => set('prenom', e.target.value)} /></div>
              <div><Label className={labelCls}>Nom</Label><Input className={inputCls} value={form.nom || ''} onChange={e => set('nom', e.target.value)} /></div>
            </div>
            <div><Label className={labelCls}>Email</Label><Input type="email" className={inputCls} value={form.email || ''} onChange={e => set('email', e.target.value)} /></div>
            <div><Label className={labelCls}>Téléphone</Label><Input className={inputCls} value={form.telephone || ''} onChange={e => set('telephone', e.target.value)} /></div>
            <div><Label className={labelCls}>Nature du lead</Label><Input className={inputCls} value={form.nature_lead || ''} onChange={e => set('nature_lead', e.target.value)} /></div>
            <div><Label className={labelCls}>Discipline / Commentaire</Label><Input className={inputCls} value={form.discipline || ''} onChange={e => set('discipline', e.target.value)} /></div>
            <div>
              <Label className={labelCls}>Niveau d'études</Label>
              <Select value={form.niveau_etudes || ''} onValueChange={v => set('niveau_etudes', v)}>
                <SelectTrigger className={inputCls}><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>{NIVEAU_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className={labelCls}>Artiste/Sportif</Label>
              <Select value={form.artiste_sportif || ''} onValueChange={v => set('artiste_sportif', v)}>
                <SelectTrigger className={inputCls}><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>{ARTISTE_SPORTIF_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          {/* Col 2: Statuts */}
          <div className="space-y-2">
            <div>
              <Label className={labelCls}>Statut Contact</Label>
              <ColoredSelect value={form.statut_contact} onChange={v => set('statut_contact', v)} options={STATUT_CONTACT_OPTIONS} />
            </div>
            <div>
              <Label className={labelCls}>Qualification</Label>
              <ColoredSelect value={form.qualification} onChange={v => set('qualification', v)} options={QUALIFICATION_OPTIONS} />
            </div>
            <div>
              <Label className={labelCls}>Priorité</Label>
              <ColoredSelect value={form.priorite} onChange={v => set('priorite', v)} options={PRIORITE_OPTIONS} />
            </div>
            <div><Label className={labelCls}>Dernier contact</Label><Input type="date" className={inputCls} value={form.dernier_contact || ''} onChange={e => set('dernier_contact', e.target.value)} /></div>
            <div>
              <Label className={labelCls}>Commentaire de François</Label>
              <Textarea
                value={form.commentaire_francois || ''}
                onChange={e => set('commentaire_francois', e.target.value)}
                rows={3}
                className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)] text-xs min-h-[70px]"
              />
            </div>
          </div>

          {/* Col 3: Tâches */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-foreground flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Tâches
            </h3>
            {form.next_step && (
              <div className={`p-2 rounded border text-xs ${
                form.priorite?.toLowerCase().includes('p1') ? 'border-l-4 border-l-red-500 bg-red-500/10 border-red-500/30' :
                form.priorite?.toLowerCase().includes('p2') ? 'border-l-4 border-l-amber-500 bg-amber-500/10 border-amber-500/30' :
                'border-[hsl(220,20%,22%)] bg-[hsl(220,20%,14%)]'
              }`}>
                <div className="text-xs font-medium text-foreground">{form.next_step}</div>
                {form.date_next_step && <span className="text-[10px] text-muted-foreground">{form.date_next_step}</span>}
              </div>
            )}
            <div className="space-y-2 p-2 rounded bg-[hsl(220,20%,13%)] border border-[hsl(220,20%,20%)]">
              <div>
                <Label className={labelCls}>Next Step</Label>
                <Input value={form.next_step || ''} onChange={e => set('next_step', e.target.value)} placeholder="Description..." className={inputCls} />
              </div>
              <div>
                <Label className={labelCls}>Date Next Step</Label>
                <Input type="date" value={form.date_next_step || ''} onChange={e => set('date_next_step', e.target.value)} className={inputCls} />
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-3 bg-[hsl(220,20%,20%)]" />

        <div className="flex justify-between">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm"><Trash2 className="h-4 w-4 mr-1" /> Supprimer</Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer ce talent ?</AlertDialogTitle>
                <AlertDialogDescription>Cette action est irréversible.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-[hsl(220,20%,25%)]">Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteMutation.mutate()} className="bg-destructive text-destructive-foreground">Supprimer</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button variant="primary" onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
