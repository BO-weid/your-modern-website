import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface GmailLabel {
  id: string;
  name: string;
  type: 'system' | 'user';
  color?: {
    textColor?: string;
    backgroundColor?: string;
  };
}

// Well-known Gmail system labels with French display names
const SYSTEM_LABEL_NAMES: Record<string, string> = {
  INBOX: 'Boîte de réception',
  SENT: 'Envoyés',
  DRAFT: 'Brouillons',
  SPAM: 'Spam',
  TRASH: 'Corbeille',
  UNREAD: 'Non lu',
  STARRED: 'Favoris',
  IMPORTANT: 'Important',
  CATEGORY_PERSONAL: 'Personnel',
  CATEGORY_SOCIAL: 'Réseaux sociaux',
  CATEGORY_PROMOTIONS: 'Promotions',
  CATEGORY_UPDATES: 'Mises à jour',
  CATEGORY_FORUMS: 'Forums',
};

// Labels to hide from the UI (internal Gmail labels)
const HIDDEN_LABELS = new Set([
  'CHAT', 'SENT', 'DRAFT', 'SPAM', 'TRASH', 'UNREAD',
  'CATEGORY_PERSONAL', 'CATEGORY_SOCIAL', 'CATEGORY_PROMOTIONS',
  'CATEGORY_UPDATES', 'CATEGORY_FORUMS',
]);

export function getDisplayName(label: { id: string; name?: string }): string {
  return SYSTEM_LABEL_NAMES[label.id] || label.name || label.id;
}

export function isVisibleLabel(labelId: string): boolean {
  return !HIDDEN_LABELS.has(labelId);
}

// Color mapping for Gmail label colors
const GMAIL_LABEL_COLORS: Record<string, string> = {
  // System labels
  INBOX: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  STARRED: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  IMPORTANT: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

export function getLabelColorClass(labelId: string): string {
  return GMAIL_LABEL_COLORS[labelId] || 'bg-purple-500/15 text-purple-300 border-purple-500/25';
}

export function useGmailLabels(recipientEmail?: string | null) {
  const queryClient = useQueryClient();

  // Fetch available Gmail labels
  const { data: labels, isLoading } = useQuery({
    queryKey: ['gmail-labels', recipientEmail],
    queryFn: async () => {
      if (!recipientEmail) return [];

      const { data, error } = await supabase.functions.invoke('gmail-manage-labels', {
        body: {
          action: 'list',
          recipientEmail,
        },
      });

      if (error) {
        console.error('Error fetching Gmail labels:', error);
        return [];
      }

      if (data?.error) {
        console.error('Gmail labels error:', data.error);
        return [];
      }

      const allLabels = (data?.labels || []) as GmailLabel[];
      // Filter to user-visible labels only, and sort: user labels first, then system
      return allLabels
        .filter(l => isVisibleLabel(l.id))
        .sort((a, b) => {
          if (a.type === 'user' && b.type !== 'user') return -1;
          if (a.type !== 'user' && b.type === 'user') return 1;
          return (a.name || '').localeCompare(b.name || '');
        });
    },
    enabled: !!recipientEmail,
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });

  // Modify labels on a message
  const modifyLabels = useMutation({
    mutationFn: async ({
      messageId,
      addLabelIds,
      removeLabelIds,
      emailId,
    }: {
      messageId: string;
      addLabelIds?: string[];
      removeLabelIds?: string[];
      emailId: string;
      recipientEmail: string;
    }) => {
      const { data, error } = await supabase.functions.invoke('gmail-manage-labels', {
        body: {
          action: 'modify',
          recipientEmail,
          messageId,
          addLabelIds: addLabelIds || [],
          removeLabelIds: removeLabelIds || [],
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inbox-emails'] });
    },
    onError: (error: any) => {
      console.error('Error modifying labels:', error);
      toast.error('Erreur lors de la modification des labels');
    },
  });

  return {
    labels: labels || [],
    isLoading,
    modifyLabels,
  };
}
