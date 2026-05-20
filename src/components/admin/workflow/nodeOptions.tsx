import { Mail, Clock, GitBranch, Tag, UserCog, Bell } from 'lucide-react';
import type { NodeKind } from './editorContext';

export interface NodeOption {
  kind: NodeKind;
  label: string;
  description: string;
  Icon: typeof Mail;
  color: string;
}

export const NODE_OPTIONS: NodeOption[] = [
  { kind: 'send_email', label: 'Envoyer un email', description: 'Envoie un template au contact', Icon: Mail, color: 'text-blue-400' },
  { kind: 'delay', label: 'Attendre (délai)', description: 'Pause avant la prochaine étape', Icon: Clock, color: 'text-gray-300' },
  { kind: 'condition', label: 'Condition', description: 'Branche selon une règle (ex: email ouvert)', Icon: GitBranch, color: 'text-orange-400' },
  { kind: 'add_tag', label: 'Ajouter un tag', description: 'Marque le contact avec un tag', Icon: Tag, color: 'text-blue-400' },
  { kind: 'update_status', label: 'Changer le statut', description: 'Met à jour le statut du contact', Icon: UserCog, color: 'text-blue-400' },
  { kind: 'notify_team', label: "Notifier l'équipe", description: 'Envoie une notification interne', Icon: Bell, color: 'text-blue-400' },
];

export function buildNodeFromKind(kind: NodeKind): { type: string; data: Record<string, unknown> } {
  switch (kind) {
    case 'send_email':
      return { type: 'action', data: { action_type: 'send_email', template_id: null, label: 'Envoyer un email' } };
    case 'delay':
      return { type: 'delay', data: { delay_value: 1, delay_unit: 'hours', label: 'Attendre 1h' } };
    case 'condition':
      return { type: 'condition', data: { condition_type: 'email_opened', label: 'Email ouvert ?' } };
    case 'add_tag':
      return { type: 'action', data: { action_type: 'add_tag', tag_name: '', label: 'Ajouter un tag' } };
    case 'update_status':
      return { type: 'action', data: { action_type: 'update_status', new_status: '', label: 'Changer le statut' } };
    case 'notify_team':
      return { type: 'action', data: { action_type: 'notify_team', notify_message: '', label: "Notifier l'équipe" } };
  }
}
