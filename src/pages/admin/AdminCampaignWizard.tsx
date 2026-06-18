import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Save, ChevronLeft } from 'lucide-react';
import { useCampaign, useUpsertCampaign, FROM_EMAIL_OPTIONS } from '@/hooks/useCampaigns';
import type { SegmentFilters } from '@/hooks/useCampaignSegment';
import Step1Segment from '@/components/admin/campaigns/Step1Segment';
import Step2Content from '@/components/admin/campaigns/Step2Content';
import Step3Test from '@/components/admin/campaigns/Step3Test';
import Step4Confirm from '@/components/admin/campaigns/Step4Confirm';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const STEPS = [
  { n: 1, label: 'Segment' },
  { n: 2, label: 'Contenu' },
  { n: 3, label: 'Test' },
  { n: 4, label: 'Confirmation' },
];

export default function AdminCampaignWizard() {
  const navigate = useNavigate();
  const { id: routeId } = useParams<{ id: string }>();
  const isNew = !routeId || routeId === 'new';
  const { data: existing, isLoading } = useCampaign(isNew ? undefined : routeId);
  const upsert = useUpsertCampaign();

  // State
  const [campaignId, setCampaignId] = useState<string | undefined>(isNew ? undefined : routeId);
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [fromName, setFromName] = useState(FROM_EMAIL_OPTIONS[0].name);
  const [fromEmail, setFromEmail] = useState(FROM_EMAIL_OPTIONS[0].email);
  const [replyTo, setReplyTo] = useState('francois.libert@weid.one');
  const [filters, setFilters] = useState<SegmentFilters>({});
  const [manualEmails, setManualEmails] = useState<string[]>([]);
  const [wrapperVariant, setWrapperVariant] = useState<'prepa' | 'talents' | 'talents_artiste' | null>(null);
  const [includeRdvCard, setIncludeRdvCard] = useState(false);
  const [excludeRecentDays, setExcludeRecentDays] = useState(7);
  const [testSentAt, setTestSentAt] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Hydrate from existing
  useEffect(() => {
    if (!existing) return;
    setCampaignId(existing.id);
    setName(existing.name ?? '');
    setSubject(existing.subject ?? '');
    setBody(existing.body_text ?? '');
    setFromName(existing.from_name ?? FROM_EMAIL_OPTIONS[0].name);
    setFromEmail(existing.from_email ?? FROM_EMAIL_OPTIONS[0].email);
    setReplyTo(existing.reply_to ?? '');
    setFilters((existing.segment_filters as SegmentFilters) ?? {});
    setManualEmails(((existing as any).manual_emails as string[] | null) ?? []);
    setWrapperVariant(((existing as any).wrapper_variant as any) ?? null);
    setIncludeRdvCard(!!(existing as any).include_rdv_card);
    setTestSentAt(existing.test_sent_at);
  }, [existing]);


  // Build payload
  const payload = useMemo(() => ({
    id: campaignId,
    name: name || 'Brouillon sans titre',
    subject,
    body_text: body,
    from_name: fromName,
    from_email: fromEmail,
    reply_to: replyTo,
    segment_filters: filters as any,
    manual_emails: manualEmails.length > 0 ? manualEmails : null,
    wrapper_variant: wrapperVariant,
    include_rdv_card: includeRdvCard,
    status: 'draft' as const,
  } as any), [campaignId, name, subject, body, fromName, fromEmail, replyTo, filters, manualEmails, wrapperVariant, includeRdvCard]);


  const saveDraft = async (): Promise<string | undefined> => {
    setIsSavingDraft(true);
    try {
      const data = await upsert.mutateAsync(payload);
      if (data?.id && !campaignId) {
        setCampaignId(data.id);
        // Redirige l'URL pour que le rafraîchissement préserve la campagne (et les emails manuels).
        if (isNew) navigate(`/admin/campaigns/${data.id}/edit`, { replace: true });
      }
      setLastSavedAt(new Date());
      return data?.id ?? campaignId;
    } catch (e: any) {
      toast.error(`Échec sauvegarde : ${e.message ?? e}`);
      return undefined;
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Auto-save every 10 seconds when there are pending changes (debounced via interval)
  const dirtyRef = useRef(false);
  useEffect(() => { dirtyRef.current = true; }, [name, subject, body, fromName, fromEmail, replyTo, filters, manualEmails, wrapperVariant, includeRdvCard]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (dirtyRef.current && (name || subject || body)) {
        dirtyRef.current = false;
        saveDraft();
      }
    }, 10000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, subject, body, fromName, fromEmail, replyTo, filters, manualEmails, campaignId]);


  const onConfirmSend = async () => {
    // Will be wired to A.4 send-campaign edge function. For now, mark as scheduled to indicate readiness.
    toast.info('L\'envoi en masse sera activé à l\'étape A.4 (edge function d\'envoi).');
  };

  if (!isNew && isLoading) {
    return (
      <AdminLayout title="Campagne">
        <div className="text-muted-foreground">Chargement…</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={isNew ? 'Nouvelle campagne' : 'Éditer la campagne'}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/campaigns')}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Retour à la liste
          </Button>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {isSavingDraft ? 'Sauvegarde…' :
              lastSavedAt ? `Brouillon sauvegardé à ${lastSavedAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` :
              'Auto-sauvegarde toutes les 10 s'}
            <Button size="sm" variant="outline" onClick={saveDraft} disabled={isSavingDraft}>
              <Save className="h-3 w-3 mr-1" /> Sauvegarder
            </Button>
          </div>
        </div>

        {/* Stepper */}
        <Card className="p-4 bg-muted/10">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => (
              <div key={s.n} className="flex items-center gap-3 flex-1">
                <button
                  type="button"
                  onClick={() => setStep(s.n)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors text-sm',
                    step === s.n ? 'bg-primary text-primary-foreground' :
                    step > s.n ? 'text-emerald-500 hover:bg-muted' : 'text-muted-foreground hover:bg-muted',
                  )}
                >
                  <span className={cn(
                    'flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold',
                    step === s.n ? 'bg-primary-foreground/20' :
                    step > s.n ? 'bg-emerald-500/20' : 'bg-muted-foreground/20',
                  )}>{s.n}</span>
                  {s.label}
                </button>
                {i < STEPS.length - 1 && <div className="flex-1 h-px bg-border/40" />}
              </div>
            ))}
          </div>
        </Card>

        {/* Step content */}
        <div>
          {step === 1 && (
            <Step1Segment filters={filters} setFilters={setFilters}
              excludeRecentDays={excludeRecentDays} setExcludeRecentDays={setExcludeRecentDays}
              manualEmails={manualEmails} setManualEmails={setManualEmails} />
          )}

          {step === 2 && (
            <Step2Content
              name={name} setName={setName}
              subject={subject} setSubject={setSubject}
              body={body} setBody={setBody}
              fromName={fromName} setFromName={setFromName}
              fromEmail={fromEmail} setFromEmail={setFromEmail}
              replyTo={replyTo} setReplyTo={setReplyTo}
              wrapperVariant={wrapperVariant} setWrapperVariant={setWrapperVariant}
              includeRdvCard={includeRdvCard} setIncludeRdvCard={setIncludeRdvCard}
              filters={filters} excludeRecentDays={excludeRecentDays}
            />
          )}
          {step === 3 && (
            <Step3Test
              campaignId={campaignId}
              testSentAt={testSentAt}
              onTestSent={() => setTestSentAt(new Date().toISOString())}
              saveDraft={saveDraft}
              hasContent={!!subject && !!body}
            />
          )}
          {step === 4 && (
            <Step4Confirm
              manualEmails={manualEmails}
              campaignId={campaignId}
              name={name}
              subject={subject}
              body={body}
              fromName={fromName}
              fromEmail={fromEmail}
              testSentAt={testSentAt}
              filters={filters}
              excludeRecentDays={excludeRecentDays}
              onConfirmSend={onConfirmSend}
            />
          )}
        </div>

        {/* Nav */}
        <div className="flex items-center justify-between pt-4 border-t border-border/30">
          <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Précédent
          </Button>
          {step < 4 ? (
            <Button onClick={async () => { await saveDraft(); setStep((s) => s + 1); }}>
              Suivant <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">
              Cliquez sur « Confirmer l'envoi » ci-dessus pour finaliser.
            </span>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
