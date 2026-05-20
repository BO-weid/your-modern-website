import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { UserPlus } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (contact: any) => void;
}

const inputCls = 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]';
const triggerCls = 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]';

const NIVEAU_OPTIONS = ['Seconde', 'Première', 'Terminale', 'Post-Bac', 'Étudiant', 'Autre'];
const PROFIL_OPTIONS = [
  { value: 'eleve', label: 'Élève' },
  { value: 'parent', label: 'Parent' },
  { value: 'autre', label: 'Autre' },
];
const PROGRAMS_OPTIONS = ['MPSI', 'PCSI', 'ECG', 'School Talents', 'Cours particuliers', 'Stages'];

export default function AddContactDialog({ open, onOpenChange, onCreated }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, any>>({});
  const [programs, setPrograms] = useState<string[]>([]);
  const [isPriority, setIsPriority] = useState(false);

  const reset = () => {
    setForm({});
    setPrograms([]);
    setIsPriority(false);
  };

  const set = (k: string, v: any) => setForm((p) => ({ ...p, [k]: v }));

  const toggleProgram = (p: string) => {
    setPrograms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const mutation = useMutation({
    mutationFn: async () => {
      if (!form.first_name || !form.last_name || !form.email) {
        throw new Error('Prénom, nom et email sont requis');
      }
      const email = String(form.email).trim().toLowerCase();

      // Check duplicate
      const { data: existing } = await supabase
        .from('contacts')
        .select('id, first_name, last_name, email')
        .ilike('email', email)
        .maybeSingle();
      if (existing) {
        const err: any = new Error('duplicate');
        err.existing = existing;
        throw err;
      }

      const nowIso = new Date().toISOString();
      const payload: any = {
        first_name: form.first_name?.trim(),
        last_name: form.last_name?.trim(),
        email,
        phone: form.phone?.trim() || null,
        civilite: form.civilite || null,
        profil: form.profil || null,
        classe: form.classe || null,
        lycee_origine: form.lycee_origine?.trim() || null,
        ville: form.ville?.trim() || null,
        code_postal: form.code_postal?.trim() || null,
        date_naissance: form.date_naissance || null,
        programs_interested: programs.length ? programs : null,
        notes: form.notes?.trim() || null,
        status: form.status || 'new',
        source: 'manual_crm',
        is_priority: isPriority,
        first_interaction_at: nowIso,
      };

      const { data: inserted, error } = await supabase
        .from('contacts')
        .insert([payload])
        .select('*')
        .single();
      if (error) throw error;

      // Log activity (best effort)
      await supabase.from('contact_activity_logs').insert({
        contact_id: inserted.id,
        action_type: 'manual_creation',
        notes: 'Lead créé manuellement depuis le CRM',
        metadata: { source: 'manual_crm', programs_interested: programs },
      });

      return inserted;
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['crm-brochure-followups-full'] });
      toast.success('Lead ajouté au CRM');
      reset();
      onOpenChange(false);
      onCreated?.(created);
    },
    onError: (err: any) => {
      if (err?.message === 'duplicate' && err.existing) {
        const e = err.existing;
        toast.error(`Un contact existe déjà avec cet email : ${e.first_name} ${e.last_name}`);
      } else {
        toast.error(err?.message || 'Erreur lors de la création');
      }
    },
  });

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-white/70 mt-2">
      {children}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <UserPlus className="h-5 w-5" /> Ajouter un lead
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 mt-2">
          <SectionTitle>Identité</SectionTitle>
          <div>
            <Label>Civilité</Label>
            <Select value={form.civilite || ''} onValueChange={(v) => set('civilite', v)}>
              <SelectTrigger className={triggerCls}><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="M.">M.</SelectItem>
                <SelectItem value="Mme">Mme</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Profil</Label>
            <Select value={form.profil || ''} onValueChange={(v) => set('profil', v)}>
              <SelectTrigger className={triggerCls}><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>
                {PROFIL_OPTIONS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div><Label>Prénom *</Label><Input value={form.first_name || ''} onChange={(e) => set('first_name', e.target.value)} className={inputCls} /></div>
          <div><Label>Nom *</Label><Input value={form.last_name || ''} onChange={(e) => set('last_name', e.target.value)} className={inputCls} /></div>
          <div><Label>Email *</Label><Input type="email" value={form.email || ''} onChange={(e) => set('email', e.target.value)} className={inputCls} /></div>
          <div><Label>Téléphone</Label><Input value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} className={inputCls} /></div>

          <SectionTitle>Scolarité</SectionTitle>
          <div>
            <Label>Niveau / Classe</Label>
            <Select value={form.classe || ''} onValueChange={(v) => set('classe', v)}>
              <SelectTrigger className={triggerCls}><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>
                {NIVEAU_OPTIONS.map((n) => (<SelectItem key={n} value={n}>{n}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div><Label>Lycée d'origine</Label><Input value={form.lycee_origine || ''} onChange={(e) => set('lycee_origine', e.target.value)} className={inputCls} /></div>
          <div><Label>Ville</Label><Input value={form.ville || ''} onChange={(e) => set('ville', e.target.value)} className={inputCls} /></div>
          <div><Label>Code postal</Label><Input value={form.code_postal || ''} onChange={(e) => set('code_postal', e.target.value)} className={inputCls} /></div>
          <div><Label>Date de naissance</Label><Input type="date" value={form.date_naissance || ''} onChange={(e) => set('date_naissance', e.target.value)} className={inputCls} /></div>

          <SectionTitle>Intérêt</SectionTitle>
          <div className="col-span-2">
            <Label>Programmes intéressés</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {PROGRAMS_OPTIONS.map((p) => {
                const active = programs.includes(p);
                return (
                  <button
                    type="button"
                    key={p}
                    onClick={() => toggleProgram(p)}
                    className={`px-3 py-1.5 rounded-md text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)] text-white/70 hover:text-white'}`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <SectionTitle>Suivi</SectionTitle>
          <div className="col-span-2"><Label>Notes</Label><Textarea value={form.notes || ''} onChange={(e) => set('notes', e.target.value)} className={inputCls} rows={3} /></div>
          <div className="col-span-2 flex items-start gap-2 rounded-md border border-[hsl(220,20%,22%)] bg-[hsl(220,20%,14%)] p-3">
            <Checkbox id="is-priority" checked={isPriority} onCheckedChange={(v) => setIsPriority(v === true)} className="mt-0.5" />
            <Label htmlFor="is-priority" className="cursor-pointer text-sm font-medium">
              Marquer comme prioritaire (apparaît dans "À prioriser")
            </Label>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-[hsl(220,20%,25%)]">Annuler</Button>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            {mutation.isPending ? 'Ajout...' : 'Ajouter le lead'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
