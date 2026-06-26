import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle2, Send, Mail, Ban, Clock, Gauge } from 'lucide-react';
import { useState, useMemo } from 'react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCampaignSegment, type SegmentFilters } from '@/hooks/useCampaignSegment';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';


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
  manualEmails: string[];
  onConfirmSend?: () => Promise<void>;
}

const HARD_CAP = 5000;
const TIER_TYPED = 50;       // 50–500: tape ENVOYER
const TIER_2_CHECKS = 500;   // 500–2000: tape ENVOYER + 2 cases
const TIER_3_CHECKS = 2000;  // > 2000: + 3e case

export default function Step4Confirm(props: Props) {
  const { campaignId, name, subject, body, fromName, fromEmail, testSentAt, filters, excludeRecentDays, manualEmails } = props;
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [check1, setCheck1] = useState(false);
  const [check2, setCheck2] = useState(false);
  const [check3, setCheck3] = useState(false);
  // Délivrabilité : cadence d'envoi.
  // Valeurs > 0 = emails/minute. Valeurs négatives = intervalle en secondes entre chaque mail
  // (ex. -120 = 1 mail toutes les 2 min). Encodage compact dans un seul Select.
  const [cadence, setCadence] = useState<number>(100);
  const isInterval = cadence < 0;
  const intervalSeconds = isInterval ? Math.abs(cadence) : null;
  const throttle = isInterval ? 1 : cadence;
  // Planification (datetime-local, vide = envoi immédiat)
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduledLocal, setScheduledLocal] = useState<string>('');
  const navigate = useNavigate();

  const manualMode = (manualEmails?.length ?? 0) > 0;
  const { data: summary } = useCampaignSegment(filters, excludeRecentDays, null, !manualMode);
  const recipients = manualMode ? manualEmails.length : (summary?.unique_recipients ?? 0);

  const checks = {
    name: name.trim().length > 0,
    subject: subject.trim().length > 0,
    body: body.trim().length > 0,
    recipients: recipients > 0,
    capOk: recipients <= HARD_CAP,
    hasCampaignId: !!campaignId,
  };
  const allRequired = checks.name && checks.subject && checks.body && checks.recipients && checks.capOk && checks.hasCampaignId;

  // Tier escalating confirmation
  const tier = useMemo(() => {
    if (recipients > TIER_3_CHECKS) return 3;
    if (recipients > TIER_2_CHECKS) return 2;
    if (recipients > TIER_TYPED) return 1;
    return 0;
  }, [recipients]);

  const needsTypedConfirm = tier >= 1;
  const needs2Checks = tier >= 2;
  const needs3rdCheck = tier >= 3;

  const typedOk = !needsTypedConfirm || confirmText.trim().toUpperCase() === 'ENVOYER';
  const checksOk =
    (!needs2Checks || (check1 && check2)) &&
    (!needs3rdCheck || check3);
  const canConfirm = typedOk && checksOk;

  const resetConfirmState = () => {
    setConfirmText('');
    setCheck1(false);
    setCheck2(false);
    setCheck3(false);
  };

  const handleConfirm = async () => {
    if (!campaignId) { toast.error('Sauvegardez d\'abord la campagne.'); return; }
    if (!canConfirm) {
      toast.error('Complétez toutes les confirmations requises.');
      return;
    }
    // Compute scheduled_at if planning is enabled
    let scheduledIso: string | null = null;
    if (scheduleEnabled) {
      if (!scheduledLocal) { toast.error('Choisissez une date et heure de planification.'); return; }
      const d = new Date(scheduledLocal);
      if (isNaN(d.getTime())) { toast.error('Date invalide.'); return; }
      if (d.getTime() < Date.now() + 60_000) {
        toast.error('La date planifiée doit être au moins 1 minute dans le futur.');
        return;
      }
      scheduledIso = d.toISOString();
    }
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-campaign', {
        body: {
          campaign_id: campaignId,
          throttle_per_minute: throttle,
          send_interval_seconds: intervalSeconds,
          scheduled_at: scheduledIso,
        },
      });
      if (error) {
        const ctx: any = (error as any).context;
        let reason = error.message;
        try {
          if (ctx && typeof ctx.json === 'function') {
            const parsed = await ctx.json();
            reason = parsed?.reason || parsed?.error || reason;
          } else if (ctx?.body) {
            const parsed = typeof ctx.body === 'string' ? JSON.parse(ctx.body) : ctx.body;
            reason = parsed?.reason || parsed?.error || reason;
          }
        } catch { /* ignore */ }
        toast.error(`Échec : ${reason}`);
        return;
      }
      const cadenceLabel = isInterval
        ? `1 mail / ${intervalSeconds! >= 60 ? `${intervalSeconds! / 60} min` : `${intervalSeconds} s`}`
        : `${throttle} mails/min`;
      if (data?.scheduled) {
        toast.success(`Campagne planifiée pour le ${new Date(data.scheduled_at).toLocaleString('fr-FR')} (${cadenceLabel}).`);
      } else {
        toast.success(`Campagne lancée — ${data?.queued ?? 0} destinataires en file (${cadenceLabel}).`);
      }
      setOpen(false);
      navigate('/admin/campaigns');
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
            <strong className="text-lg">{recipients.toLocaleString('fr-FR')}</strong>
            {summary && (
              <span className="text-xs text-muted-foreground ml-2">
                ({summary.duplicates_merged} doublons fusionnés, {summary.excluded_unsubscribed} désabonnés exclus)
              </span>
            )}
          </div>
        </div>
      </Card>

      {!checks.capOk && (
        <Alert variant="destructive">
          <Ban className="h-4 w-4" />
          <AlertDescription>
            Limite dépassée : {recipients.toLocaleString('fr-FR')} destinataires (max {HARD_CAP.toLocaleString('fr-FR')} par campagne).
            Restreignez votre segment.
          </AlertDescription>
        </Alert>
      )}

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

      {/* Délivrabilité : cadence + planification */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-orange-500" />
          <h3 className="text-sm font-semibold">Délivrabilité & planification</h3>
        </div>

        <div className="space-y-2">
          <Label htmlFor="cadence" className="text-sm">Cadence d'envoi</Label>
          <Select value={String(cadence)} onValueChange={(v) => setCadence(Number(v))}>
            <SelectTrigger id="cadence">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-600">1 mail toutes les 10 min — ultra lent (warm-up / max délivrabilité)</SelectItem>
              <SelectItem value="-300">1 mail toutes les 5 min</SelectItem>
              <SelectItem value="-120">1 mail toutes les 2 min</SelectItem>
              <SelectItem value="-60">1 mail / min</SelectItem>
              <SelectItem value="10">10 / min — très lent (1 toutes les 6 s)</SelectItem>
              <SelectItem value="30">30 / min — lent (1 toutes les 2 s)</SelectItem>
              <SelectItem value="60">60 / min — modéré (1 / seconde)</SelectItem>
              <SelectItem value="100">100 / min — par défaut</SelectItem>
              <SelectItem value="250">250 / min — rapide</SelectItem>
              <SelectItem value="500">500 / min — rafale</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {isInterval ? (
              <>Pour {recipients.toLocaleString('fr-FR')} destinataires : environ{' '}
                <strong>
                  {(() => {
                    const totalMin = Math.ceil((recipients * intervalSeconds!) / 60);
                    if (totalMin >= 60) return `${Math.floor(totalMin / 60)} h ${totalMin % 60} min`;
                    return `${totalMin} min`;
                  })()}
                </strong> d'envoi total.
              </>
            ) : (
              <>Pour {recipients.toLocaleString('fr-FR')} destinataires : environ{' '}
                <strong>{Math.max(1, Math.ceil(recipients / throttle))} min</strong> d'envoi total.
              </>
            )}{' '}
            Une cadence basse améliore la délivrabilité (moins de risque de spam / rate-limit).
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t border-border/40">
          <div className="flex items-center gap-2">
            <Checkbox
              id="schedule"
              checked={scheduleEnabled}
              onCheckedChange={(v) => setScheduleEnabled(!!v)}
            />
            <Label htmlFor="schedule" className="text-sm font-normal cursor-pointer flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Planifier l'envoi (sinon : immédiat)
            </Label>
          </div>
          {scheduleEnabled && (
            <Input
              type="datetime-local"
              value={scheduledLocal}
              onChange={(e) => setScheduledLocal(e.target.value)}
              min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)}
              className="max-w-xs"
            />
          )}
          {scheduleEnabled && scheduledLocal && (
            <p className="text-xs text-muted-foreground">
              Démarrage prévu : <strong>{new Date(scheduledLocal).toLocaleString('fr-FR')}</strong>.
              Le cron lance automatiquement la campagne à l'heure prévue.
            </p>
          )}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button
          size="lg"
          className="gap-2 bg-orange-600 hover:bg-orange-700 text-white"
          onClick={() => { resetConfirmState(); setOpen(true); }}
          disabled={!allRequired}
        >
          <Send className="h-4 w-4" />
          {scheduleEnabled
            ? `Planifier pour ${recipients.toLocaleString('fr-FR')} destinataires`
            : `Confirmer l'envoi à ${recipients.toLocaleString('fr-FR')} destinataires`}
        </Button>
      </div>

      <AlertDialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetConfirmState(); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Confirmer l'envoi de la campagne
              {tier === 1 && <span className="ml-2 text-sm text-amber-500">(palier 1)</span>}
              {tier === 2 && <span className="ml-2 text-sm text-orange-500">(palier 2 — risque élevé)</span>}
              {tier === 3 && <span className="ml-2 text-sm text-red-500">(palier 3 — envoi massif)</span>}
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3" asChild>
              <div>
                <div>
                  Vous êtes sur le point d'envoyer cette campagne à{' '}
                  <strong>{recipients.toLocaleString('fr-FR')} destinataires uniques</strong>.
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
                  Le domaine Resend et le quota mensuel sont vérifiés avant le lancement.
                </div>

                {needsTypedConfirm && (
                  <div className="space-y-2 pt-2">
                    <p className="text-sm font-medium">
                      Tapez <strong>ENVOYER</strong> pour confirmer.
                    </p>
                    <Input
                      value={confirmText}
                      onChange={(e) => setConfirmText(e.target.value)}
                      placeholder="ENVOYER"
                      disabled={sending}
                    />
                  </div>
                )}

                {needs2Checks && (
                  <div className="space-y-2 pt-3 border-t border-border/40">
                    <p className="text-sm font-medium text-orange-500">
                      Confirmations supplémentaires requises :
                    </p>
                    <div className="flex items-start gap-2">
                      <Checkbox id="chk1" checked={check1} onCheckedChange={(v) => setCheck1(!!v)} disabled={sending} />
                      <Label htmlFor="chk1" className="text-sm font-normal cursor-pointer leading-tight">
                        Je confirme avoir vérifié le segment ciblé.
                      </Label>
                    </div>
                    <div className="flex items-start gap-2">
                      <Checkbox id="chk2" checked={check2} onCheckedChange={(v) => setCheck2(!!v)} disabled={sending} />
                      <Label htmlFor="chk2" className="text-sm font-normal cursor-pointer leading-tight">
                        Je confirme avoir effectué un test à mon adresse au préalable.
                      </Label>
                    </div>
                    {needs3rdCheck && (
                      <div className="flex items-start gap-2">
                        <Checkbox id="chk3" checked={check3} onCheckedChange={(v) => setCheck3(!!v)} disabled={sending} />
                        <Label htmlFor="chk3" className="text-sm font-normal cursor-pointer leading-tight">
                          Je confirme avoir prévenu l'équipe de cet envoi.
                        </Label>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sending}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleConfirm(); }}
              disabled={sending || !canConfirm}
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
