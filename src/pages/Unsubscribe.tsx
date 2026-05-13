import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

type State = 'idle' | 'submitting' | 'ok' | 'invalid' | 'error';

export default function Unsubscribe() {
  const [params] = useSearchParams();
  const token = params.get('t') ?? '';
  const [state, setState] = useState<State>(token ? 'idle' : 'invalid');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);

  // Auto-confirm: la majorité des gens cliquent et veulent juste être désabonnés.
  // Pour conformité One-Click (RFC 8058) on agit dès l'arrivée sur la page.
  useEffect(() => {
    if (!token) return;
    (async () => {
      setState('submitting');
      try {
        const { data, error } = await supabase.functions.invoke('unsubscribe-verify', {
          body: { token },
        });
        if (error) {
          setErrorMsg(error.message || 'Erreur inconnue');
          setState('error');
          return;
        }
        if (!data?.ok) {
          setState(data?.reason === 'bad_signature' || data?.reason === 'invalid_token' ? 'invalid' : 'error');
          setErrorMsg(data?.reason ?? '');
          return;
        }
        setConfirmedEmail(data.email ?? null);
        setState('ok');
      } catch (e) {
        setErrorMsg((e as Error).message);
        setState('error');
      }
    })();
  }, [token]);

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: '#f8f7f4', fontFamily: 'Georgia, serif' }}
    >
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-4xl" style={{ color: '#1a1a2e', fontFamily: 'Georgia, serif' }}>WeiD</h1>
          <p className="text-sm mt-1" style={{ color: '#b8860b' }}>L'école des talents</p>
        </div>

        <div
          className="rounded-xl p-10 text-center"
          style={{ backgroundColor: '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
        >
          {(state === 'idle' || state === 'submitting') && (
            <>
              <Loader2 className="h-10 w-10 animate-spin mx-auto" style={{ color: '#1a1a2e' }} />
              <h2 className="text-xl mt-4" style={{ color: '#1a1a2e' }}>Désabonnement en cours…</h2>
              <p className="text-sm mt-2" style={{ color: '#666' }}>
                Nous traitons votre demande, merci de patienter.
              </p>
            </>
          )}

          {state === 'ok' && (
            <>
              <CheckCircle2 className="h-12 w-12 mx-auto" style={{ color: '#10b981' }} />
              <h2 className="text-2xl mt-4" style={{ color: '#1a1a2e' }}>Désabonnement confirmé</h2>
              <p className="text-base mt-3" style={{ color: '#333', lineHeight: 1.6 }}>
                Vous ne recevrez plus d'emails de notre part
                {confirmedEmail ? <> à <strong>{confirmedEmail}</strong></> : null}.
              </p>
              <p className="text-sm mt-2" style={{ color: '#666' }}>
                Merci de l'attention que vous nous avez portée.
              </p>
            </>
          )}

          {state === 'invalid' && (
            <>
              <AlertCircle className="h-12 w-12 mx-auto" style={{ color: '#f59e0b' }} />
              <h2 className="text-2xl mt-4" style={{ color: '#1a1a2e' }}>Lien invalide</h2>
              <p className="text-base mt-3" style={{ color: '#333' }}>
                Ce lien de désabonnement est incorrect ou a expiré.
              </p>
              <p className="text-sm mt-2" style={{ color: '#666' }}>
                Contactez-nous à{' '}
                <a href="mailto:contact@weid.one" style={{ color: '#b8860b' }}>contact@weid.one</a>{' '}
                pour être désabonné manuellement.
              </p>
            </>
          )}

          {state === 'error' && (
            <>
              <AlertCircle className="h-12 w-12 mx-auto" style={{ color: '#dc2626' }} />
              <h2 className="text-2xl mt-4" style={{ color: '#1a1a2e' }}>Une erreur est survenue</h2>
              <p className="text-base mt-3" style={{ color: '#333' }}>
                Nous n'avons pas pu enregistrer votre demande.
              </p>
              <p className="text-sm mt-2" style={{ color: '#666' }}>
                Écrivez-nous à{' '}
                <a href="mailto:contact@weid.one" style={{ color: '#b8860b' }}>contact@weid.one</a>{' '}
                et nous nous en occupons.
              </p>
              {errorMsg && (
                <p className="text-xs mt-3" style={{ color: '#999' }}>Détail : {errorMsg}</p>
              )}
            </>
          )}
        </div>

        <div className="text-center mt-6">
          <a
            href="https://weid.education"
            className="text-sm underline"
            style={{ color: '#1a1a2e', fontFamily: 'Georgia, serif' }}
          >
            Retour sur weid.education
          </a>
        </div>
      </div>
    </div>
  );
}
