import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface InboxEmail {
  id: string;
  from_email: string;
  from_name: string | null;
  to_email: string;
  recipient_email: string | null;
  gmail_message_id: string | null;
  subject: string | null;
  body_text: string | null;
  body_html: string | null;
  received_at: string;
  resend_email_id: string | null;
  contact_id: string | null;
  assigned_to: string | null;
  status: string;
  is_archived: boolean;
  replied_at: string | null;
  reply_email_event_id: string | null;
  raw_payload: any;
  created_at: string;
  updated_at: string;
  contact?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  } | null;
}

export function useInboxEmails(filters?: {
  status?: string;
  isArchived?: boolean;
  contactId?: string;
}) {
  return useQuery({
    queryKey: ['inbox-emails', filters],
    queryFn: async () => {
      let query = supabase
        .from('inbox_emails')
        .select(`
          *,
          contact:contacts(id, first_name, last_name, email)
        `)
        .order('received_at', { ascending: false });

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters?.isArchived !== undefined) {
        query = query.eq('is_archived', filters.isArchived);
      }

      if (filters?.contactId) {
        query = query.eq('contact_id', filters.contactId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching inbox emails:', error);
        throw error;
      }

      return data as InboxEmail[];
    },
  });
}

export function useUpdateInboxEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      id, 
      updates 
    }: { 
      id: string; 
      updates: Partial<Pick<InboxEmail, 'status' | 'is_archived' | 'contact_id' | 'assigned_to'>> 
    }) => {
      const { data, error } = await supabase
        .from('inbox_emails')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inbox-emails'] });
    },
    onError: (error) => {
      console.error('Error updating inbox email:', error);
      toast.error('Erreur lors de la mise à jour');
    },
  });
}

export function useDeleteInboxEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('inbox_emails')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inbox-emails'] });
      toast.success('Email supprimé');
    },
    onError: (error) => {
      console.error('Error deleting inbox email:', error);
      toast.error('Erreur lors de la suppression');
    },
  });
}
