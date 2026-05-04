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
import { Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { CRMTalent } from './CRMTalentsTable';
import { NIVEAU_OPTIONS, SOURCE_OPTIONS, ARTISTE_SPORTIF_OPTIONS, CLASSE_OPTIONS } from './talentFormConfig';
import { Separator } from '@/components/ui/separator';
import { Calendar, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Props {
  talent: CRMTalent | null;
  onClose: () => void;
}

export default function EditTalentSheet({ talent, onClose }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (talent) {
      const f: Record<string, string> = {};
      Object.entries(talent).forEach(([k, v]) => { if (v != null) f[k] = String(v); });
      // Fusion commentaire + discipline dans le champ discipline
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
        commentaire: data.commentaire || null,
        nature_lead: data.nature_lead || null,
        discipline: data.discipline || null,
        niveau_etudes: data.niveau_etudes || null,
        statut_contact: data.statut_contact || null,
        qualification: data.qualification || null,
        source: data.source || null,
        artiste_sportif: data.artiste_sportif || null,
        commentaires: data.commentaires || null,
        artiste_ou_sportif: data.artiste_ou_sportif || null,
        next_step: data.next_step || null,
        quelle_classe: data.quelle_classe || null,
        boucle_mail: data.boucle_mail || null,
        priorite: data.priorite || null,
        date_next_step: data.date_next_step || null,
        dernier_contact: data.dernier_contact || null,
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

  return (
    <Sheet open={!!talent} onOpenChange={open => !open && onClose()}>
      <SheetContent className="w-[500px] sm:max-w-[500px] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <SheetHeader>
          <SheetTitle className="font-serif">Modifier le talent</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 mt-6">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Prénom</Label><Input value={form.prenom || ''} onChange={e => set('prenom', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
            <div><Label>Nom</Label><Input value={form.nom || ''} onChange={e => set('nom', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          </div>
          <div><Label>Email</Label><Input type="email" value={form.email || ''} onChange={e => set('email', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Téléphone</Label><Input value={form.telephone || ''} onChange={e => set('telephone', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Nature du lead</Label><Input value={form.nature_lead || ''} onChange={e => set('nature_lead', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Discipline</Label><Input value={form.discipline || ''} onChange={e => set('discipline', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div>
            <Label>Niveau d'études</Label>
            <Select value={form.niveau_etudes || ''} onValueChange={v => set('niveau_etudes', v)}>
              <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>{NIVEAU_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Statut Contact</Label><Input value={form.statut_contact || ''} onChange={e => set('statut_contact', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Qualification</Label><Input value={form.qualification || ''} onChange={e => set('qualification', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div>
            <Label>Source</Label>
            <Select value={form.source || ''} onValueChange={v => set('source', v)}>
              <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>{SOURCE_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Artiste/Sportif</Label>
            <Select value={form.artiste_sportif || ''} onValueChange={v => set('artiste_sportif', v)}>
              <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>{ARTISTE_SPORTIF_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Quelle classe ?</Label>
            <Select value={form.quelle_classe || ''} onValueChange={v => set('quelle_classe', v)}>
              <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>{CLASSE_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Next Step</Label><Input value={form.next_step || ''} onChange={e => set('next_step', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Date Next Step</Label><Input type="date" value={form.date_next_step || ''} onChange={e => set('date_next_step', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Dernier contact</Label><Input type="date" value={form.dernier_contact || ''} onChange={e => set('dernier_contact', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Priorité</Label><Input value={form.priorite || ''} onChange={e => set('priorite', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Boucle mail ?</Label><Input value={form.boucle_mail || ''} onChange={e => set('boucle_mail', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Artiste ou sportif ?</Label><Input value={form.artiste_ou_sportif || ''} onChange={e => set('artiste_ou_sportif', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Commentaire</Label><Textarea value={form.commentaire || ''} onChange={e => set('commentaire', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Commentaires</Label><Textarea value={form.commentaires || ''} onChange={e => set('commentaires', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>

          {/* Section Tâches */}
          <Separator className="my-4 bg-[hsl(220,20%,20%)]" />
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Tâches
            </h3>

            {/* Current task display */}
            {form.next_step && (
              <div className={`p-2.5 rounded-lg border ${
                form.priorite?.toLowerCase().includes('p1') ? 'border-l-4 border-l-red-500 bg-red-500/10 border-red-500/30' :
                form.priorite?.toLowerCase().includes('p2') ? 'border-l-4 border-l-amber-500 bg-amber-500/10 border-amber-500/30' :
                'border-[hsl(220,20%,22%)] bg-[hsl(220,20%,14%)]'
              }`}>
                <div className="text-xs font-medium text-foreground">{form.next_step}</div>
                <div className="flex items-center gap-2 mt-1">
                  {form.date_next_step && <span className="text-[10px] text-muted-foreground">{form.date_next_step}</span>}
                  {form.priorite && (
                    <Badge className={`text-[9px] px-1 py-0 ${
                      form.priorite.toLowerCase().includes('p1') ? 'bg-red-500/20 text-red-300 border-red-500/40' :
                      'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>{form.priorite}</Badge>
                  )}
                </div>
              </div>
            )}

            {/* Task form fields */}
            <div className="space-y-3 p-3 rounded-lg bg-[hsl(220,20%,13%)] border border-[hsl(220,20%,20%)]">
              <div>
                <Label className="text-xs">Next Step</Label>
                <Input
                  value={form.next_step || ''}
                  onChange={e => set('next_step', e.target.value)}
                  placeholder="Description de la tâche..."
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)] text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Date Next Step</Label>
                <Input
                  type="date"
                  value={form.date_next_step || ''}
                  onChange={e => set('date_next_step', e.target.value)}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)] text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Priorité</Label>
                <Select value={form.priorite || ''} onValueChange={v => set('priorite', v)}>
                  <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)] text-xs">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="P1 MQL">P1 (MQL)</SelectItem>
                    <SelectItem value="P2 MQL potentiel">P2 (MQL potentiel)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-4">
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
        </div>
      </SheetContent>
    </Sheet>
  );
}
