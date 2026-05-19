import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const classes = ['Seconde', 'Première', 'Terminale', 'Post-Bac', 'CPGE 1ère année', 'Autre'];

const schema = z.object({
  first_name: z.string().trim().min(1, 'Prénom requis').max(100),
  last_name: z.string().trim().min(1, 'Nom requis').max(100),
  email: z.string().trim().email('Email invalide').max(255),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  classe: z.string().min(1, 'Classe requise'),
  lycee_origine: z.string().trim().max(150).optional().or(z.literal('')),
  nb_personnes: z.number().int().min(1).max(20),
  jpo_date_id: z.string().uuid('Sélectionnez une JPO'),
});

const AddJPORegistrationDialog = () => {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    classe: '', lycee_origine: '', nb_personnes: 1, jpo_date_id: '',
  });

  const { data: jpoDates } = useQuery({
    queryKey: ['jpo-dates-active-jpo'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jpo_dates')
        .select('id, date_evenement, event_type, is_active')
        .eq('event_type', 'jpo')
        .eq('is_active', true)
        .order('date_evenement', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: open,
  });

  const reset = () => setForm({
    first_name: '', last_name: '', email: '', phone: '',
    classe: '', lycee_origine: '', nb_personnes: 1, jpo_date_id: '',
  });

  const handleSubmit = async () => {
    const parsed = schema.safeParse({ ...form, nb_personnes: Number(form.nb_personnes) });
    if (!parsed.success) {
      toast({ variant: 'destructive', title: 'Formulaire invalide', description: parsed.error.issues[0].message });
      return;
    }
    const v = parsed.data;
    setSubmitting(true);
    try {
      const emailNorm = v.email.toLowerCase().trim();

      // 1. Find or create contact
      const { data: existing, error: selErr } = await supabase
        .from('contacts')
        .select('id, first_name, last_name')
        .ilike('email', emailNorm)
        .maybeSingle();
      if (selErr) throw selErr;

      let contactId: string;
      let displayName: string;
      if (existing) {
        contactId = existing.id;
        displayName = `${existing.first_name ?? v.first_name} ${existing.last_name ?? v.last_name}`.trim();
      } else {
        const { data: inserted, error: insErr } = await supabase
          .from('contacts')
          .insert({
            first_name: v.first_name,
            last_name: v.last_name,
            email: emailNorm,
            phone: v.phone || null,
            classe: v.classe,
            lycee_origine: v.lycee_origine || null,
            status: 'new',
            source: 'jpo_manuel',
          })
          .select('id')
          .single();
        if (insErr) throw insErr;
        contactId = inserted.id;
        displayName = `${v.first_name} ${v.last_name}`;
      }

      // 2. Get JPO date
      const jpo = jpoDates?.find(j => j.id === v.jpo_date_id);
      if (!jpo) throw new Error('JPO introuvable');

      // 3. Insert interaction
      const { error: intErr } = await supabase.from('interactions').insert({
        contact_id: contactId,
        interaction_type: 'jpo',
        event_type: 'portes-ouvertes',
        event_date: jpo.date_evenement,
        form_source: 'portes-ouvertes',
        program: 'prepa-ecg',
        call_confirmed: false,
        no_response: false,
        comments: `Nombre de personnes: ${v.nb_personnes}`,
        submitted_at: new Date().toISOString(),
      });
      if (intErr) throw intErr;

      toast({ title: 'Inscription créée', description: `Inscription enregistrée pour ${displayName}` });
      reset();
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ['jpo-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['admin-jpo-dates'] });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: e.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une inscription
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nouvelle inscription JPO</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Prénom *</Label>
            <Input value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>Nom *</Label>
            <Input value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Email *</Label>
            <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>Téléphone</Label>
            <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>Classe *</Label>
            <Select value={form.classe} onValueChange={v => setForm(f => ({ ...f, classe: v }))}>
              <SelectTrigger><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
              <SelectContent>
                {classes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Lycée d'origine</Label>
            <Input value={form.lycee_origine} onChange={e => setForm(f => ({ ...f, lycee_origine: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>Nombre de personnes *</Label>
            <Input type="number" min={1} max={20} value={form.nb_personnes}
              onChange={e => setForm(f => ({ ...f, nb_personnes: Number(e.target.value) || 1 }))} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Événement JPO *</Label>
            <Select value={form.jpo_date_id} onValueChange={v => setForm(f => ({ ...f, jpo_date_id: v }))}>
              <SelectTrigger><SelectValue placeholder="Choisir une date..." /></SelectTrigger>
              <SelectContent>
                {jpoDates?.map(j => (
                  <SelectItem key={j.id} value={j.id}>
                    {format(new Date(j.date_evenement), 'EEEE d MMMM yyyy', { locale: fr })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={submitting}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Enregistrement...' : 'Créer l\'inscription'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddJPORegistrationDialog;
