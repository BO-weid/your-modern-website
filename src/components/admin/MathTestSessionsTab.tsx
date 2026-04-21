import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, MapPin, Users, CheckCircle2, Copy, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { normalizeProgram } from '@/types/mathTest';
import { useMathTestReponses, useMathTestConfig, computeMathScore } from '@/hooks/useMathTest';

const programLabels: Record<string, string> = {
  'prepa-ecg': 'ECG',
  'prepa-mpsi': 'MPSI',
  'WeiD Prépa ECG': 'ECG',
  'WeiD Prépa MPSI/MP2I': 'MPSI',
};

// ─── Inscription row ───────────────────────────────────────────────────
const InscriptionRow = ({
  inscription,
  onEdit,
}: {
  inscription: any;
  onEdit: (i: any) => void;
}) => {
  const queryClient = useQueryClient();
  const { data: reponses } = useMathTestReponses(inscription.candidature_id);
  const normalizedProgram = normalizeProgram(inscription.program);
  const { data: config } = useMathTestConfig(normalizedProgram);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase
        .from('math_test_inscriptions')
        .delete()
        .eq('id', inscription.id) as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-math-test-inscriptions'] });
      toast.success('Inscription supprimée');
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  let scoreLabel: string | null = null;
  let scorePercent = 0;

  if (inscription.candidature_id && reponses && reponses.length > 0 && config && config.some((c: any) => c.reponse_correcte)) {
    const score = computeMathScore(config, reponses, normalizedProgram);
    scoreLabel = `${score.score_total.toFixed(1)} / ${score.score_max.toFixed(0)}`;
    scorePercent = score.score_max > 0 ? Math.round((score.score_total / score.score_max) * 100) : 0;
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-muted/50 transition-colors group">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {inscription.first_name} {inscription.last_name}
        </p>
        <p className="text-xs text-muted-foreground truncate">{inscription.email}</p>
      </div>
      <Badge variant="outline" className="text-xs shrink-0">
        {programLabels[inscription.program] || programLabels[normalizedProgram] || inscription.program}
      </Badge>
      {inscription.test_effectue ? (
        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs shrink-0">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Effectué
        </Badge>
      ) : (
        <Badge variant="secondary" className="text-xs shrink-0">Inscrit</Badge>
      )}
      <div className="w-32 text-right shrink-0">
        {scoreLabel ? (
          <div className="flex items-center justify-end gap-2">
            <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full ${scorePercent >= 70 ? 'bg-emerald-500' : scorePercent >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
            <span className="text-xs font-mono text-foreground">{scoreLabel}</span>
          </div>
        ) : inscription.score_total != null ? (
          <span className="text-xs font-mono text-foreground">
            {inscription.score_total} / {inscription.score_max || '?'}
          </span>
        ) : inscription.test_effectue ? (
          <span className="text-xs text-amber-400">Barème manquant</span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
        onClick={() => onEdit(inscription)}
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette inscription&nbsp;?</AlertDialogTitle>
            <AlertDialogDescription>
              {inscription.first_name} {inscription.last_name} ({inscription.email}) sera retiré de cette session.
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// ─── Edit dialog ───────────────────────────────────────────────────────
const EditInscriptionDialog = ({
  inscription,
  sessions,
  open,
  onOpenChange,
}: {
  inscription: any;
  sessions: any[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const queryClient = useQueryClient();
  const [sessionId, setSessionId] = useState(inscription.session_id);
  const [program, setProgram] = useState(inscription.program);
  const [firstName, setFirstName] = useState(inscription.first_name || '');
  const [lastName, setLastName] = useState(inscription.last_name || '');
  const [email, setEmail] = useState(inscription.email || '');
  const [phone, setPhone] = useState(inscription.phone || '');
  const [testEffectue, setTestEffectue] = useState(inscription.test_effectue || false);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase
        .from('math_test_inscriptions')
        .update({
          session_id: sessionId,
          program,
          first_name: firstName,
          last_name: lastName,
          email,
          phone: phone || null,
          test_effectue: testEffectue,
        })
        .eq('id', inscription.id) as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-math-test-inscriptions'] });
      toast.success('Inscription mise à jour');
      onOpenChange(false);
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background border-border sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Modifier l'inscription</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Prénom</Label>
              <Input value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Nom</Label>
              <Input value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Email</Label>
            <Input value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Téléphone</Label>
            <Input value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Filière</Label>
            <Select value={program} onValueChange={setProgram}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="prepa-ecg">Prépa ECG</SelectItem>
                <SelectItem value="prepa-mpsi">Prépa MPSI</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Session</Label>
            <Select value={sessionId} onValueChange={setSessionId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sessions.map(s => (
                  <SelectItem key={s.id} value={s.id}>
                    {format(new Date(s.date_session), "d MMMM yyyy – HH'h'mm", { locale: fr })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={testEffectue}
              onChange={e => setTestEffectue(e.target.checked)}
              id="test-effectue"
              className="rounded"
            />
            <Label htmlFor="test-effectue" className="text-xs cursor-pointer">Test effectué</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button size="sm" onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ─── Main component ────────────────────────────────────────────────────
export const MathTestSessionsTab = () => {
  const [editingInscription, setEditingInscription] = useState<any>(null);

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['admin-math-test-sessions'],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_sessions')
        .select('*')
        .order('date_session', { ascending: false }) as any);
      if (error) throw error;
      return data as Array<{
        id: string;
        date_session: string;
        duree_minutes: number;
        lieu: string;
        is_active: boolean;
        max_participants: number | null;
        notes: string | null;
      }>;
    },
  });

  const { data: allInscriptions } = useQuery({
    queryKey: ['admin-math-test-inscriptions'],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_inscriptions')
        .select('*')
        .order('created_at', { ascending: false }) as any);
      if (error) throw error;
      return data as any[];
    },
  });

  const copyLink = () => {
    const url = `${window.location.origin}/test-maths`;
    navigator.clipboard.writeText(url);
    toast.success('Lien copié dans le presse-papier');
  };

  const isPast = (date: string) => new Date(date) < new Date();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Link bar */}
      <Card className="bg-card border-border">
        <CardContent className="py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-foreground">Lien d'inscription (à envoyer aux candidats)</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {window.location.origin}/test-maths
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={copyLink}>
              <Copy className="h-4 w-4 mr-1" /> Copier
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href="/test-maths" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-1" /> Ouvrir
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sessions */}
      {sessions?.map((session) => {
        const inscriptions = allInscriptions?.filter(i => i.session_id === session.id) || [];
        const ecg = inscriptions.filter(i => normalizeProgram(i.program) === 'prepa-ecg');
        const mpsi = inscriptions.filter(i => normalizeProgram(i.program) === 'prepa-mpsi');
        const past = isPast(session.date_session);

        return (
          <Card key={session.id} className="bg-card border-border">
            <CardContent className="p-0">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-primary" />
                  <div>
                    <h3 className="font-medium text-foreground text-sm">
                      {format(new Date(session.date_session), "EEEE d MMMM yyyy", { locale: fr })}
                      <span className="text-muted-foreground ml-2">
                        à {format(new Date(session.date_session), "HH'h'mm", { locale: fr })}
                      </span>
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {session.duree_minutes} min</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {session.lieu}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {inscriptions.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => {
                        const emails = inscriptions.map((i: any) => i.email).filter(Boolean).join(', ');
                        navigator.clipboard.writeText(emails);
                        toast.success(`${inscriptions.length} email${inscriptions.length > 1 ? 's' : ''} copié${inscriptions.length > 1 ? 's' : ''}`);
                      }}
                    >
                      <Copy className="h-3 w-3 mr-1" /> Emails
                    </Button>
                  )}
                  {past ? (
                    <Badge variant="secondary" className="text-xs">Passée</Badge>
                  ) : (
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">À venir</Badge>
                  )}
                  <Badge variant="outline" className="text-xs">
                    <Users className="h-3 w-3 mr-1" /> {inscriptions.length} inscrit{inscriptions.length > 1 ? 's' : ''}
                  </Badge>
                </div>
              </div>

              {inscriptions.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                  Aucun inscrit pour cette session
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {ecg.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground px-4 py-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
                        ECG ({ecg.length})
                      </p>
                      {ecg.map(i => <InscriptionRow key={i.id} inscription={i} onEdit={setEditingInscription} />)}
                    </div>
                  )}
                  {mpsi.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground px-4 py-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400 inline-block" />
                        MPSI ({mpsi.length})
                      </p>
                      {mpsi.map(i => <InscriptionRow key={i.id} inscription={i} onEdit={setEditingInscription} />)}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}

      {editingInscription && (
        <EditInscriptionDialog
          key={editingInscription.id}
          inscription={editingInscription}
          sessions={sessions || []}
          open={!!editingInscription}
          onOpenChange={(open) => { if (!open) setEditingInscription(null); }}
        />
      )}
    </div>
  );
};
