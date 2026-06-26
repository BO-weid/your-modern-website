import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { SUBJECTS, type KhubeCandidate } from '@/lib/khubeScoring';

interface KhubeCandidateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidate?: KhubeCandidate | null;
}

type NoteState = Record<string, string>;

const emptyNotes: NoteState = Object.fromEntries(SUBJECTS.map((s) => [s.key, '']));

const KhubeCandidateDialog = ({ open, onOpenChange, candidate }: KhubeCandidateDialogProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [annee, setAnnee] = useState('');
  const [proposition, setProposition] = useState('');
  const [acceptation, setAcceptation] = useState('');
  const [approche, setApproche] = useState(false);
  const [estHistorique, setEstHistorique] = useState(false);
  const [mathsAppro, setMathsAppro] = useState<'none' | 'appro' | 'appli'>('none');
  const [ecoleIntegree, setEcoleIntegree] = useState('');
  const [prepaOrigine, setPrepaOrigine] = useState('');
  const [notesAdmin, setNotesAdmin] = useState('');
  const [notes, setNotes] = useState<NoteState>(emptyNotes);

  useEffect(() => {
    if (!open) return;
    if (candidate) {
      setNom(candidate.nom ?? '');
      setPrenom(candidate.prenom ?? '');
      setAnnee(candidate.annee != null ? String(candidate.annee) : '');
      setProposition(candidate.proposition ?? '');
      setAcceptation(candidate.acceptation ?? '');
      setApproche(candidate.approche ?? false);
      setEstHistorique(candidate.est_historique ?? false);
      setMathsAppro(candidate.maths_appro === true ? 'appro' : candidate.maths_appro === false ? 'appli' : 'none');
      setEcoleIntegree(candidate.ecole_integree ?? '');
      setPrepaOrigine(candidate.prepa_origine ?? '');
      setNotesAdmin(candidate.notes_admin ?? '');
      setNotes(
        Object.fromEntries(
          SUBJECTS.map((s) => {
            const v = candidate[s.noteField];
            return [s.key, v != null ? String(v) : ''];
          }),
        ),
      );
    } else {
      setNom('');
      setPrenom('');
      setAnnee('2026');
      setProposition('');
      setAcceptation('');
      setApproche(false);
      setEstHistorique(false);
      setMathsAppro('none');
      setEcoleIntegree('');
      setPrepaOrigine('');
      setNotesAdmin('');
      setNotes(emptyNotes);
    }
  }, [open, candidate]);

  const parseNote = (v: string): number | null => {
    const t = v.trim().replace(',', '.');
    if (t === '') return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  };

  const handleSubmit = async () => {
    if (!nom.trim()) {
      toast({ title: 'Le nom est obligatoire', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        nom: nom.trim(),
        prenom: prenom.trim() || null,
        annee: annee.trim() ? parseInt(annee, 10) : null,
        proposition: proposition.trim() || null,
        acceptation: acceptation.trim() || null,
        approche,
        est_historique: estHistorique,
        maths_appro: mathsAppro === 'appro' ? true : mathsAppro === 'appli' ? false : null,
        ecole_integree: ecoleIntegree.trim() || null,
        prepa_origine: prepaOrigine.trim() || null,
        notes_admin: notesAdmin.trim() || null,
      };
      for (const s of SUBJECTS) {
        payload[s.noteField as string] = parseNote(notes[s.key]);
      }

      if (candidate) {
        const { error } = await supabase.from('khube_candidates').update(payload as never).eq('id', candidate.id);
        if (error) throw error;
        toast({ title: 'Candidat mis à jour' });
      } else {
        const { error } = await supabase.from('khube_candidates').insert(payload as never);
        if (error) throw error;
        toast({ title: 'Candidat ajouté' });
      }
      queryClient.invalidateQueries({ queryKey: ['khube-candidates'] });
      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'Erreur',
        description: err instanceof Error ? err.message : 'Enregistrement impossible',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{candidate ? 'Modifier le candidat' : 'Ajouter un candidat'}</DialogTitle>
          <DialogDescription>
            Saisis les notes du concours écrit. Les scores pondérés sont calculés automatiquement.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Nom *</Label>
              <Input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="DUPONT" />
            </div>
            <div>
              <Label>Prénom</Label>
              <Input value={prenom} onChange={(e) => setPrenom(e.target.value)} placeholder="Jean" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Année concours</Label>
              <Input value={annee} onChange={(e) => setAnnee(e.target.value)} placeholder="2026" inputMode="numeric" />
            </div>
            <div>
              <Label>Proposition WeiD</Label>
              <Select value={proposition || 'none'} onValueChange={(v) => setProposition(v === 'none' ? '' : v)}>
                <SelectTrigger>
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">—</SelectItem>
                  <SelectItem value="Oui">Oui (proposé)</SelectItem>
                  <SelectItem value="Liste d'attente">Liste d'attente</SelectItem>
                  <SelectItem value="Non">Non</SelectItem>
                  <SelectItem value="Process avorté">Process avorté</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Acceptation candidat</Label>
              <Input
                value={acceptation}
                onChange={(e) => setAcceptation(e.target.value)}
                placeholder="Oui / Non / ..."
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>École intégrée</Label>
              <Input
                value={ecoleIntegree}
                onChange={(e) => setEcoleIntegree(e.target.value)}
                placeholder="HEC, ESSEC, EML…"
              />
            </div>
            <div>
              <Label>Prépa d'origine</Label>
              <Input
                value={prepaOrigine}
                onChange={(e) => setPrepaOrigine(e.target.value)}
                placeholder="Ipésup, Saint-Cyr…"
              />
            </div>
          </div>

          <div className="rounded-lg border border-border p-3">
            <Label className="text-sm font-semibold">Notes du concours écrit (/20)</Label>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SUBJECTS.map((s) => (
                <div key={s.key}>
                  <Label className="text-xs text-muted-foreground">{s.label}</Label>
                  <Input
                    value={notes[s.key]}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [s.key]: e.target.value }))}
                    placeholder="—"
                    inputMode="decimal"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-6">
            <div>
              <Label className="mb-1 block">Filière maths</Label>
              <Select value={mathsAppro} onValueChange={(v) => setMathsAppro(v as 'none' | 'appro' | 'appli')}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Non renseignée</SelectItem>
                  <SelectItem value="appro">Maths Approfondies</SelectItem>
                  <SelectItem value="appli">Maths Appliquées</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={approche} onCheckedChange={setApproche} id="approche" />
              <Label htmlFor="approche" className="cursor-pointer">Approché / contacté</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={estHistorique} onCheckedChange={setEstHistorique} id="historique" />
              <Label htmlFor="historique" className="cursor-pointer">
                Candidat historique (référence)
              </Label>
            </div>
          </div>
          <p className="text-xs text-muted-foreground -mt-2">
            Laisse « historique » désactivé pour un nouveau candidat 2026 : il sera mis en évidence et comparé à l'historique.
          </p>

          <div>
            <Label>Notes internes</Label>
            <Textarea value={notesAdmin} onChange={(e) => setNotesAdmin(e.target.value)} rows={2} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {candidate ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default KhubeCandidateDialog;
