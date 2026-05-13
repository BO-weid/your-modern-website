import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props {
  campaignId?: string;
  testSentAt: string | null;
  onTestSent: () => void;
  saveDraft: () => Promise<string | undefined>;
  hasContent: boolean;
}

export default function Step3Test({ campaignId, testSentAt, onTestSent, saveDraft, hasContent }: Props) {
  const { user } = useAuth();
  const [toEmail, setToEmail] = useState(user?.email ?? '');
  const [sending, setSending] = useState(false);

  const sendTest = async () => {
    if (!toEmail) { toast.error('Adresse email requise'); return; }
    if (!hasContent) { toast.error('Renseignez le sujet et le contenu d\'abord'); return; }
    setSending(true);
    try {
      const id = campaignId ?? (await saveDraft());
      if (!id) throw new Error('Impossible de sauvegarder le brouillon');
      const { data, error } = await supabase.functions.invoke('send-campaign-test', {
        body: { campaignId: id, toEmail },
      });
      if (error) {
        // Tente de lire le body JSON de la réponse pour afficher l'erreur métier réelle
        let detail = '';
        try {
          const ctx: any = (error as any).context;
          if (ctx?.json) {
            const body = await ctx.json();
            if (body?.error) {
              const allowed = body.allowed as string[] | undefined;
              detail = allowed?.length ? ` Liste autorisée : ${allowed.join(', ')}` : '';
              throw new Error(`${body.error}.${detail}`);
            }
          }
        } catch (inner: any) {
          if (inner?.message) throw inner;
        }
        throw error;
      }
      if (data?.error) throw new Error(data.error);
      toast.success(`Test envoyé à ${toEmail}`);
      onTestSent();
    } catch (e: any) {
      toast.error(`Échec : ${e.message ?? e}`, { duration: 10000 });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Étape 3 — Test</h2>
        <p className="text-sm text-muted-foreground">
          Envoyez-vous un test pour valider le rendu, les variables et la délivrabilité avant l'envoi en masse.
        </p>
      </div>

      <Card className="p-5 space-y-4 bg-muted/20">
        <div>
          <Label>Adresse de test</Label>
          <Input
            type="email"
            value={toEmail}
            onChange={(e) => setToEmail(e.target.value)}
            placeholder="vous@weid.education"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Le test est rendu avec les variables du <strong>premier destinataire</strong> du segment.
          </p>
        </div>

        <Button onClick={sendTest} disabled={sending} className="gap-2">
          <Send className="h-4 w-4" />
          {sending ? 'Envoi…' : 'Envoyer le test'}
        </Button>

        {testSentAt ? (
          <Alert className="border-emerald-500/30 bg-emerald-500/5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <AlertDescription>
              Dernier test envoyé le {format(new Date(testSentAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="border-amber-500/30 bg-amber-500/5">
            <AlertCircle className="h-4 w-4 text-amber-500" />
            <AlertDescription>Aucun test envoyé pour cette campagne.</AlertDescription>
          </Alert>
        )}
      </Card>
    </div>
  );
}
