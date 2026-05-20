import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Mail, Tag, UserCog, Bell, Trash2, AlertTriangle } from 'lucide-react';
import { useWorkflowEditor } from './editorContext';

interface ActionNodeData {
  label: string;
  action_type: string;
  template_id?: string;
  _orphan?: boolean;
}

const actionIcons: Record<string, typeof Mail> = {
  send_email: Mail,
  add_tag: Tag,
  update_status: UserCog,
  notify_team: Bell,
};

const actionLabels: Record<string, string> = {
  send_email: 'Envoyer email',
  add_tag: 'Ajouter tag',
  update_status: 'Modifier statut',
  notify_team: 'Notifier équipe',
};

const ActionNode = memo(({ id, data, selected }: NodeProps) => {
  const nodeData = data as unknown as ActionNodeData;
  const Icon = actionIcons[nodeData.action_type] || Mail;
  const { onDeleteNode } = useWorkflowEditor();

  return (
    <div className={`
      group relative px-4 py-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10
      border-2 ${selected ? 'border-blue-400' : 'border-blue-500/50'}
      shadow-lg shadow-blue-500/10 min-w-[200px]
      transition-all duration-200 hover:shadow-blue-500/20
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-blue-300 opacity-0 group-hover:opacity-100 transition-opacity"
      />
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDeleteNode(id); }}
        className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground border-2 border-[hsl(220,20%,8%)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
        aria-label="Supprimer"
      >
        <Trash2 className="h-3 w-3" />
      </button>
      {nodeData._orphan && (
        <div
          title="Étape sans suite"
          className="absolute -top-2 -left-2 h-6 w-6 rounded-full bg-red-500 border-2 border-[hsl(220,20%,8%)] flex items-center justify-center shadow-md animate-pulse"
        >
          <AlertTriangle className="h-3 w-3 text-white" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-blue-500/30 flex items-center justify-center">
          <Icon className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <p className="text-xs font-medium text-blue-400 uppercase tracking-wide">Action</p>
          <p className="text-sm font-semibold text-foreground">
            {nodeData.label || actionLabels[nodeData.action_type]}
          </p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-blue-300 opacity-0 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
});

ActionNode.displayName = 'ActionNode';

export default ActionNode;
