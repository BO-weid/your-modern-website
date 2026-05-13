import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

// Decodes a base64url token of the form base64url(contact_id|campaign_id|hmac).
// HMAC verification will happen server-side in Phase A.5 (webhook + edge function).
// For now, we record the unsubscribe in email_unsubscribes via the contact_id parsed from the token.
function decodeToken(t: string): { contactId: string; campaignId: string } | null {
  try {
    const padded = t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4);
    const raw = atob(padded);
    const [contactId, campaignId] = raw.split('|');
    if (!contactId || !campaignId) return null;
    return { contactId, campaignId };
  } catch {
    return null;
  }
}

export default function Unsubscribe() {
  const [params] = useSearchParams();
  const [state, setState] = useState<'loading' | 'ok' | 'error' | 'invalid'>('loading');

  useEffect(() => {
    const token = params.get('t');
    if (!token) { setState('invalid'); return; }
    const decoded = decodeToken(token);
    if (!decoded) { setState('invalid'); return; }

    (async () => {
      // Look up contact email
      const { data: contact } = await supabase
        .from('contacts')
        .select('email')
        .eq('id', decoded.contactId)
        .maybeSingle();
      if (!contact?.email) { setState('error'); return; }

      const { error } = await supabase.from('email_unsubscribes').insert({
        contact_id: decoded.contactId,
        email: contact.email,
        source: 'campaign_link',
        source_campaign_id: decoded.campaignId,
      });
      if (error && !error.message?.toLowerCase().includes('duplicate')) {
        setState('error');
      } else {
        setState('ok');
      }
    })();
  }, [params]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        {state === 'loading' && <p className="text-muted-foreground">Désabonnement en cours…</p>}
        {state === 'ok' && (
          <>
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
            <h1 className="text-xl font-semibold">Désabonnement confirmé</h1>
            <p className="text-sm text-muted-foreground">
              Vous ne recevrez plus d'emails de notre part. Merci de votre attention jusqu'ici.
            </p>
          </>
        )}
        {state === 'invalid' && (
          <>
            <AlertCircle className="h-12 w-12 text-amber-500 mx-auto" />
            <h1 className="text-xl font-semibold">Lien invalide</h1>
            <p className="text-sm text-muted-foreground">Ce lien de désabonnement est incorrect ou a expiré.</p>
          </>
        )}
        {state === 'error' && (
          <>
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <h1 className="text-xl font-semibold">Erreur</h1>
            <p className="text-sm text-muted-foreground">
              Impossible d'enregistrer votre demande. Contactez-nous à contact@weid.one.
            </p>
          </>
        )}
        <Button asChild variant="outline" className="mt-4">
          <a href="https://weid.education">Retour au site</a>
        </Button>
      </Card>
    </div>
  );
}
