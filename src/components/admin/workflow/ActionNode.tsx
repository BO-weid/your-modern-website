import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Mail, Tag, UserCog, Bell } from 'lucide-react';

interface ActionNodeData {
  label: string;
  action_type: string;
  template_id?: string;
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

const ActionNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as ActionNodeData;
  const Icon = actionIcons[nodeData.action_type] || Mail;
  
  return (
    <div className={`
      px-4 py-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 
      border-2 ${selected ? 'border-blue-400' : 'border-blue-500/50'} 
      shadow-lg shadow-blue-500/10 min-w-[180px]
      transition-all duration-200 hover:shadow-blue-500/20
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-blue-300"
      />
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
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-blue-300"
      />
    </div>
  );
});

ActionNode.displayName = 'ActionNode';

export default ActionNode;
