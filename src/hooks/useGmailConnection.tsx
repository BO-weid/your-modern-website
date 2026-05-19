import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const SUPABASE_URL = "https://wvzpjqdhsriwyhzizind.supabase.co";
const GMAIL_CLIENT_ID = "961161938992-nlgr2lv74dalour43hsu1flmefmeklmm.apps.googleusercontent.com";

interface GmailConnection {
  id: string;
  user_id: string;
  email: string;
  is_active: boolean;
  watch_expiration: string | null;
  created_at: string;
  updated_at: string;
}

export function useGmailConnection() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get current user's Gmail connection
  const { data: connection, isLoading } = useQuery({
    queryKey: ['gmail-connection', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from('gmail_oauth_tokens')
        .select('id, user_id, email, is_active, watch_expiration, created_at, updated_at')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching Gmail connection:', error);
        throw error;
      }

      return data as GmailConnection | null;
    },
    enabled: !!user?.id,
  });

  // Get all team Gmail connections (for admin view)
  const { data: allConnections } = useQuery({
    queryKey: ['gmail-connections-all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gmail_oauth_tokens')
        .select('id, user_id, email, is_active, watch_expiration, created_at, updated_at')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching all Gmail connections:', error);
        throw error;
      }

      return data as GmailConnection[];
    },
    enabled: !!user?.id,
  });

  // Start OAuth flow
  const connectGmail = () => {
    if (!user?.id) {
      toast.error('Vous devez être connecté');
      return;
    }

    // Build OAuth URL
    const redirectUri = `${SUPABASE_URL}/functions/v1/gmail-oauth-callback`;
    const state = btoa(JSON.stringify({
      user_id: user.id,
      redirect_url: window.location.origin + '/admin/inbox',
    }));

    const scopes = [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.modify',
    ].join(' ');

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', GMAIL_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', scopes);
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    authUrl.searchParams.set('state', state);

    // Redirect to Google OAuth
    window.location.href = authUrl.toString();
  };

  // Disconnect Gmail
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('gmail_oauth_tokens')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gmail-connection'] });
      queryClient.invalidateQueries({ queryKey: ['gmail-connections-all'] });
      toast.success('Gmail déconnecté');
    },
    onError: (error) => {
      console.error('Error disconnecting Gmail:', error);
      toast.error('Erreur lors de la déconnexion');
    },
  });

  return {
    connection,
    allConnections,
    isLoading,
    isConnected: !!connection?.is_active,
    connectedEmail: connection?.email,
    watchExpiration: connection?.watch_expiration,
    connectGmail,
    disconnectGmail: disconnectMutation.mutate,
    isDisconnecting: disconnectMutation.isPending,
  };
}