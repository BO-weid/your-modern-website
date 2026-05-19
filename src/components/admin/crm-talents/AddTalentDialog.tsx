import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  NATURE_LEAD_OPTIONS,
  NIVEAU_ETUDES_OPTIONS,
  STATUT_CONTACT_OPTIONS,
  QUALIFICATION_OPTIONS,
  ARTISTE_SPORTIF_OPTIONS,
  PRIORITE_OPTIONS,
  type ColumnOption,
} from './tableColumnConfig';
import { undoHistory } from './useUndoHistory';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NEXT_STEP_OPTIONS: ColumnOption[] = [
  { value: 'Appel', cls: '' },
  { value: 'Appel si pas de réponse', cls: '' },
  { value: 'Mail', cls: '' },
  { value: 'Mail followup', cls: '' },
  { value: 'Mail si appel manqué', cls: '' },
];

const inputCls = "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]";
const triggerCls = "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]";

export default function AddTalentDialog({ open, onOpenChange }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, string>>({});
  const [sendWelcome, setSendWelcome] = useState(false);

  const mutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const { data: inserted, error } = await supabase.from('crm_talents').insert([{
        prenom: data.prenom || null,
        nom: data.nom || null,
        email: data.email || null,
        telephone: data.telephone || null,
        statut_contact: data.statut_contact || null,
        qualification: data.qualification || null,
        priorite: data.priorite || null,
        dernier_contact: data.dernier_contact || null,
        nature_lead: data.nature_lead || null,
        niveau_etudes: data.niveau_etudes || null,
        artiste_ou_sportif: data.artiste_ou_sportif || null,
        discipline: data.discipline || null,
        commentaires: data.commentaires || null,
        commentaire_francois: data.commentaire_francois || null,
        next_step: data.next_step || null,
        date_next_step: data.date_next_step || null,
        source: 'manual_crm',
      }]).select('id, prenom, nom, email').single();
      if (error) throw error;

      // Optionally send welcome email
      if (sendWelcome && inserted.email) {
        try {
          const { error: fnErr } = await supabase.functions.invoke('send-talent-welcome', {
            body: {
              talentId: inserted.id,
              email: inserted.email,
              firstName: inserted.prenom || '',
              lastName: inserted.nom || '',
            },
          });
          if (fnErr) {
            console.error('send-talent-welcome error', fnErr);
            toast.error("Lead créé mais l'envoi du mail a échoué");
          } else {
            toast.success('Mail de bienvenue envoyé');
          }
        } catch (e) {
          console.error(e);
          toast.error("Lead créé mais l'envoi du mail a échoué");
        }
      }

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
      setSendWelcome(false);
      onOpenChange(false);
    },
    onError: () => toast.error("Erreur lors de l'ajout"),
  });

  const set = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const renderSelect = (key: string, options: ColumnOption[]) => (
    <Select value={form[key] || ''} onValueChange={v => set(key, v)}>
      <SelectTrigger className={triggerCls}><SelectValue placeholder="Sélectionner" /></SelectTrigger>
      <SelectContent>
        {options.map(o => (
          <SelectItem key={o.value} value={o.value}>{o.label || o.value}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-white/70 mt-2">
      {children}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="font-serif">Ajouter un talent</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <SectionTitle>Identité</SectionTitle>
          <div><Label>Prénom</Label><Input value={form.prenom || ''} onChange={e => set('prenom', e.target.value)} className={inputCls} /></div>
          <div><Label>Nom</Label><Input value={form.nom || ''} onChange={e => set('nom', e.target.value)} className={inputCls} /></div>
          <div><Label>Email</Label><Input type="email" value={form.email || ''} onChange={e => set('email', e.target.value)} className={inputCls} /></div>
          <div><Label>Téléphone</Label><Input value={form.telephone || ''} onChange={e => set('telephone', e.target.value)} className={inputCls} /></div>
          <div className="col-span-2 flex items-start gap-2 rounded-md border border-[hsl(220,20%,22%)] bg-[hsl(220,20%,14%)] p-3">
            <Checkbox
              id="send-welcome"
              checked={sendWelcome}
              onCheckedChange={(v) => setSendWelcome(v === true)}
              disabled={!form.email}
              className="mt-0.5"
            />
            <div className="flex-1">
              <Label htmlFor="send-welcome" className="cursor-pointer text-sm font-medium">
                Envoyer le mail de bienvenue automatique
              </Label>
              <p className="text-[11px] text-white/60 mt-0.5">
                Décocher si le lead ne s'attend pas à un contact (ajout interne via événement, recommandation, etc.).
              </p>
            </div>
          </div>

          <SectionTitle>Suivi commercial</SectionTitle>
          <div><Label>Statut Contact</Label>{renderSelect('statut_contact', STATUT_CONTACT_OPTIONS)}</div>
          <div><Label>Qualification</Label>{renderSelect('qualification', QUALIFICATION_OPTIONS)}</div>
          <div><Label>Priorité</Label>{renderSelect('priorite', PRIORITE_OPTIONS)}</div>
          <div><Label>Dernier contact</Label><Input type="date" value={form.dernier_contact || ''} onChange={e => set('dernier_contact', e.target.value)} className={inputCls} /></div>

          <SectionTitle>Profil candidat</SectionTitle>
          <div><Label>Nature du lead</Label>{renderSelect('nature_lead', NATURE_LEAD_OPTIONS)}</div>
          <div><Label>Niveau d'études</Label>{renderSelect('niveau_etudes', NIVEAU_ETUDES_OPTIONS)}</div>
          <div><Label>Artiste / Sportif</Label>{renderSelect('artiste_ou_sportif', ARTISTE_SPORTIF_OPTIONS)}</div>
          <div><Label>Discipline / Commentaire</Label><Input value={form.discipline || ''} onChange={e => set('discipline', e.target.value)} className={inputCls} /></div>
          <div className="col-span-2"><Label>Message du candidat</Label><Textarea value={form.commentaires || ''} onChange={e => set('commentaires', e.target.value)} className={inputCls} /></div>

          <SectionTitle>Notes internes</SectionTitle>
          <div className="col-span-2"><Label>Commentaire de François</Label><Textarea value={form.commentaire_francois || ''} onChange={e => set('commentaire_francois', e.target.value)} className={inputCls} /></div>

          <SectionTitle>Tâches</SectionTitle>
          <div><Label>Next Step</Label>{renderSelect('next_step', NEXT_STEP_OPTIONS)}</div>
          <div><Label>Date Next Step</Label><Input type="date" value={form.date_next_step || ''} onChange={e => set('date_next_step', e.target.value)} className={inputCls} /></div>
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
