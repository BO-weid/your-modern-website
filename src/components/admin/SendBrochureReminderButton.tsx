import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Send, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

interface Props {
  contactId: string;
  contactEmail?: string;
  className?: string;
}

interface Preview {
  subject: string;
  html: string;
  program: string;
  filiere: string;
  recipient: string;
  availablePrograms: string[];
}

const PROGRAM_LABELS: Record<string, string> = {
  'prepa-ecg': 'Brochure Prépa ECG',
  'prepa-scientifique': 'Brochure Prépa Scientifique (MPSI/PCSI)',
  'school-talents': 'Brochure WeiD School Talents',
  'programme-officiel-mpsi': 'Programme Officiel MPSI',
  'programme-officiel-ecg': 'Programme Officiel ECG',
  'programme-officiel-pcsi': 'Programme Officiel PCSI',
  'comparatif-sportifs': 'Comparatif sportifs de haut niveau',
  'summer-camp-tennis': 'Brochure Summer Camp — Formule Tennis',
  'summer-camp-aventure': 'Brochure Summer Camp — Formule Aventure',
};

const SendBrochureReminderButton = ({ contactId, contactEmail, className }: Props) => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<string>('');

  const loadPreview = async (program?: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-brochure-reminder', {
        body: { contactId, preview: true, program },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setPreview(data);
      setSelectedProgram(data.program);
    } catch (e: any) {
      toast({ title: 'Erreur', description: e.message, variant: 'destructive' });
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = async () => {
    setOpen(true);
    setPreview(null);
    await loadPreview();
  };

  const handleProgramChange = async (val: string) => {
    setSelectedProgram(val);
    await loadPreview(val);
  };

  const handleSend = async () => {
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-brochure-reminder', {
        body: { contactId, program: selectedProgram },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({ title: 'Brochure renvoyée', description: `Email envoyé à ${preview?.recipient}` });
      qc.invalidateQueries({ queryKey: ['contact-email-events', contactId] });
      setOpen(false);
    } catch (e: any) {
      toast({ title: 'Erreur', description: e.message, variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className={cn("w-full gap-2", className)}
        onClick={handleOpen}
        disabled={!contactEmail}
      >
        <Send className="h-4 w-4" />
        Renvoyer la brochure
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Renvoi brochure — prévisualisation</DialogTitle>
          </DialogHeader>

          {loading && !preview && (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Chargement...
            </div>
          )}

          {preview && (
            <div className="space-y-4">
              {preview.availablePrograms.length > 1 && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Brochure à renvoyer</Label>
                  <Select value={selectedProgram} onValueChange={handleProgramChange} disabled={loading}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {preview.availablePrograms.map(p => (
                        <SelectItem key={p} value={p}>{PROGRAM_LABELS[p] || p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="text-xs text-muted-foreground space-y-1">
                <p><strong>Destinataire :</strong> {preview.recipient}</p>
                <p><strong>Sujet :</strong> {preview.subject}</p>
                <p><strong>Pièce jointe :</strong> Brochure {preview.filiere}</p>
              </div>

              <div className="border rounded-md overflow-hidden bg-white">
                <iframe
                  srcDoc={preview.html}
                  className="w-full h-[500px] border-0"
                  title="Aperçu email"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={sending}>
              Annuler
            </Button>
            <Button onClick={handleSend} disabled={!preview || sending || loading}>
              {sending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Confirmer l'envoi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SendBrochureReminderButton;
