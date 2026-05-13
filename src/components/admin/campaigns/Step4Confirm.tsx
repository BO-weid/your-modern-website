import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle2, Send, Mail } from 'lucide-react';
import { useState } from 'react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useCampaignSegment, type SegmentFilters } from '@/hooks/useCampaignSegment';
import { toast } from 'sonner';

interface Props {
  campaignId?: string;
  name: string;
  subject: string;
  body: string;
  fromName: string;
  fromEmail: string;
  testSentAt: string | null;
  filters: SegmentFilters;
  excludeRecentDays: number;
  onConfirmSend: () => Promise<void>;
}

export default function Step4Confirm(props: Props) {
  const { name, subject, body, fromName, fromEmail, testSentAt, filters, excludeRecentDays, onConfirmSend } = props;
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const { data: summary } = useCampaignSegment(filters, excludeRecentDays, null);

  const checks = {
    name: name.trim().length > 0,
    subject: subject.trim().length > 0,
    body: body.trim().length > 0,
    test: !!testSentAt,
    recipients: (summary?.unique_recipients ?? 0) > 0,
  };
  const allRequired = checks.name && checks.subject && checks.body && checks.recipients;

  const handleConfirm = async () => {
    setSending(true);
    try {
      await onConfirmSend();
      setOpen(false);
    } catch (e: any) {
      toast.error(`Erreur : ${e.message ?? e}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Étape 4 — Confirmation</h2>
        <p className="text-sm text-muted-foreground">
          Vérifiez le récapitulatif avant l'envoi définitif.
        </p>
      </div>

      <Card className="p-5 space-y-3 bg-muted/20">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-muted-foreground">Nom :</span> <strong>{name || <em className="text-amber-500">manquant</em>}</strong></div>
          <div><span className="text-muted-foreground">Expéditeur :</span> <strong>{fromName} &lt;{fromEmail}&gt;</strong></div>
          <div className="col-span-2"><span className="text-muted-foreground">Sujet :</span> <strong>{subject || <em className="text-amber-500">manquant</em>}</strong></div>
          <div className="col-span-2"><span className="text-muted-foreground">Destinataires uniques :</span>{' '}
            <strong className="text-lg">{(summary?.unique_recipients ?? 0).toLocaleString('fr-FR')}</strong>
            {summary && (
              <span className="text-xs text-muted-foreground ml-2">
                ({summary.duplicates_merged} doublons fusionnés, {summary.excluded_unsubscribed} désabonnés exclus)
              </span>
            )}
          </div>
        </div>
      </Card>

      {!testSentAt && (
        <Alert className="border-amber-500/30 bg-amber-500/5">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <AlertDescription>
            Vous n'avez pas envoyé de test. Recommandé pour vérifier le rendu et la délivrabilité.
          </AlertDescription>
        </Alert>
      )}

      <Alert className="border-blue-500/30 bg-blue-500/5">
        <Mail className="h-4 w-4 text-blue-500" />
        <AlertDescription className="text-xs">
          Vérifiez que SPF/DKIM/DMARC sont configurés et verts sur <strong>weid.education</strong> dans le dashboard Resend.
          Sans configuration correcte, le risque de spam est élevé.
        </AlertDescription>
      </Alert>

      <div className="flex justify-end">
        <Button
          size="lg"
          className="gap-2 bg-orange-600 hover:bg-orange-700 text-white"
          onClick={() => setOpen(true)}
          disabled={!allRequired}
        >
          <Send className="h-4 w-4" />
          Confirmer l'envoi à {(summary?.unique_recipients ?? 0).toLocaleString('fr-FR')} destinataires
        </Button>
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer l'envoi de la campagne ?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <div>
                Vous êtes sur le point d'envoyer cette campagne à{' '}
                <strong>{(summary?.unique_recipients ?? 0).toLocaleString('fr-FR')} destinataires uniques</strong>.
                <br />
                <strong className="text-destructive">Cette action est irréversible.</strong>
              </div>
              {!testSentAt && (
                <div className="text-amber-500 text-sm flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  Aucun test n'a été envoyé. Confirmer quand même ?
                </div>
              )}
              <div className="text-xs text-muted-foreground flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                Les désabonnés et les emails invalides sont automatiquement exclus.
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sending}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleConfirm(); }}
              disabled={sending}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {sending ? 'Envoi…' : 'Confirmer l\'envoi'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
