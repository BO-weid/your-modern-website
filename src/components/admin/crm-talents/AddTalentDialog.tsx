import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { TalentFormFields, NIVEAU_OPTIONS, SOURCE_OPTIONS, ARTISTE_SPORTIF_OPTIONS, CLASSE_OPTIONS } from './talentFormConfig';
import { undoHistory } from './useUndoHistory';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddTalentDialog({ open, onOpenChange }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const { data: inserted, error } = await supabase.from('crm_talents').insert([{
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
      }]).select('id, prenom, nom').single();
      if (error) throw error;
      return inserted as { id: string; prenom: string | null; nom: string | null };
    },
    onSuccess: (created) => {
      undoHistory.push({
        label: `la création de ${(created.prenom || '') + ' ' + (created.nom || '')}`.trim() || 'la création du lead',
        undo: async () => {
          await supabase.from('crm_talents').delete().eq('id', created.id);
          queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
        },
      });
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Talent ajouté');
      setForm({});
      onOpenChange(false);
    },
    onError: () => toast.error("Erreur lors de l'ajout"),
  });

  const set = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="font-serif">Ajouter un talent</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div><Label>Prénom</Label><Input value={form.prenom || ''} onChange={e => set('prenom', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div><Label>Nom</Label><Input value={form.nom || ''} onChange={e => set('nom', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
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
          <div className="col-span-2"><Label>Commentaire</Label><Textarea value={form.commentaire || ''} onChange={e => set('commentaire', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
          <div className="col-span-2"><Label>Commentaires</Label><Textarea value={form.commentaires || ''} onChange={e => set('commentaires', e.target.value)} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]" /></div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-[hsl(220,20%,25%)]">Annuler</Button>
          <Button variant="primary" onClick={() => mutation.mutate(form)} disabled={mutation.isPending}>
            {mutation.isPending ? 'Ajout...' : 'Ajouter'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
