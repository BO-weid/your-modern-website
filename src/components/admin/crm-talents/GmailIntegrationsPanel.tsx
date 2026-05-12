import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useGmailConnection } from '@/hooks/useGmailConnection';
import { Button } from '@/components/ui/button';
import { Mail, Plus, RefreshCw, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface GmailToken {
  id: string;
  user_id: string;
  email: string;
  is_active: boolean;
  watch_expiration: string | null;
  created_at: string;
  updated_at: string;
}

export default function GmailIntegrationsPanel() {
  const { user } = useAuth();
  const { connectGmail } = useGmailConnection();
  const queryClient = useQueryClient();
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const { data: connections, isLoading } = useQuery({
    queryKey: ['gmail-connections-talents'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gmail_oauth_tokens')
        .select('id,user_id,email,is_active,watch_expiration,created_at,updated_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as GmailToken[];
    },
    enabled: !!user?.id,
  });

  const disconnect = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('gmail_oauth_tokens').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Boîte Gmail déconnectée');
      queryClient.invalidateQueries({ queryKey: ['gmail-connections-talents'] });
    },
    onError: (e: any) => toast.error(`Erreur : ${e.message}`),
  });

  const runSync = async (tokenId: string, days = 30) => {
    setSyncingId(tokenId);
    const t = toast.loading(`Synchronisation des ${days} derniers jours...`);
    try {
      const { data, error } = await supabase.functions.invoke('gmail-sync-talents', {
        body: { gmail_token_id: tokenId, days },
      });
      if (error) throw error;
      const inserted = data?.inserted ?? 0;
      const total = data?.total_messages ?? 0;
      const dup = data?.skipped_duplicate ?? 0;
      toast.success(
        `Sync terminée : ${inserted} nouveaux email(s) loggés (${total} analysés, ${dup} déjà présents)`,
        { id: t }
      );
    } catch (e: any) {
      console.error(e);
      toast.error(`Échec de la sync : ${e.message || 'erreur inconnue'}`, { id: t });
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="max-w-3xl space-y-6 py-6">
      <div>
        <h2 className="text-[18px] font-semibold text-[#1A1A1A] flex items-center gap-2">
          <Mail className="h-5 w-5" /> Intégrations email
        </h2>
        <p className="text-[13px] text-[#6B6B6B] mt-1">
          Connecte les boîtes Gmail de l'équipe pour faire remonter automatiquement les échanges
          avec les leads dans l'onglet « Activité » de chaque fiche.
        </p>
      </div>

      <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1A1A1A]">Boîtes Gmail connectées</h3>
            <p className="text-[12px] text-[#6B6B6B]">
              Phase 1 : sync des 30 derniers jours, matching par email, log dans l'activité.
            </p>
          </div>
          <Button
            onClick={connectGmail}
            className="gap-2 bg-[#1A1A1A] text-white hover:bg-[#333] h-9"
          >
            <Plus className="h-4 w-4" /> Connecter une boîte Gmail
          </Button>
        </div>

        {isLoading && (
          <p className="text-[13px] text-[#6B6B6B] py-6 text-center">Chargement...</p>
        )}

        {!isLoading && (!connections || connections.length === 0) && (
          <div className="border border-dashed border-[#EAEAEA] rounded-md py-10 text-center">
            <Mail className="h-8 w-8 mx-auto text-[#B0B0B0] mb-2" />
            <p className="text-[13px] text-[#6B6B6B]">
              Aucune boîte connectée. Clique sur « Connecter une boîte Gmail » pour démarrer.
            </p>
          </div>
        )}

        <div className="space-y-2">
          {connections?.map((c) => {
            const isMine = c.user_id === user?.id;
            const isSyncing = syncingId === c.id;
            return (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 p-3 border border-[#EAEAEA] rounded-md bg-[#FAFAF7]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-full bg-white border border-[#EAEAEA] flex items-center justify-center">
                    {c.is_active ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#1A1A1A] truncate">
                      {c.email}
                      {isMine && (
                        <span className="ml-2 text-[11px] text-[#6B6B6B]">(toi)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6B6B6B]">
                      Connecté le {format(new Date(c.created_at), 'd MMM yyyy', { locale: fr })}
                      {c.watch_expiration && (
                        <> · Watch jusqu'au{' '}
                        {format(new Date(c.watch_expiration), 'd MMM', { locale: fr })}</>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-[12px]"
                    disabled={isSyncing}
                    onClick={() => runSync(c.id, 30)}
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Sync...' : 'Sync 30j'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-[#A8302D] hover:bg-red-50 hover:text-[#A8302D]"
                    onClick={() => {
                      if (confirm(`Déconnecter ${c.email} ?`)) disconnect.mutate(c.id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-[#EAEAEA] bg-white p-4 text-[12px] text-[#6B6B6B] leading-relaxed">
        <p className="font-semibold text-[#1A1A1A] mb-1">Comment ça marche</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Au clic sur « Connecter une boîte Gmail », tu autorises l'accès à TA boîte.</li>
          <li>
            La sync parcourt les emails reçus et envoyés et les rattache au contact dont l'email
            correspond (matching contre <code>contacts.email</code> et <code>crm_talents.email</code>).
          </li>
          <li>
            Seuls les emails matchés à un contact sont loggés dans l'activité. Aucune donnée des
            autres mails n'est stockée.
          </li>
          <li>
            La déduplication se fait par <code>gmail_message_id</code> : tu peux relancer la sync
            sans créer de doublons.
          </li>
        </ul>
      </div>
    </div>
  );
}
