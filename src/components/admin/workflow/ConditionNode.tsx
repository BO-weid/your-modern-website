import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { GitBranch, MailOpen, MousePointer, Clock, Tag, Trash2, AlertTriangle } from 'lucide-react';
import { useWorkflowEditor } from './editorContext';

interface ConditionNodeData {
  label: string;
  condition_type: string;
  _orphanYes?: boolean;
  _orphanNo?: boolean;
}

const conditionIcons: Record<string, typeof GitBranch> = {
  email_opened: MailOpen,
  link_clicked: MousePointer,
  delay_passed: Clock,
  has_tag: Tag,
};

const conditionLabels: Record<string, string> = {
  email_opened: 'Email ouvert ?',
  link_clicked: 'Lien cliqué ?',
  delay_passed: 'Délai écoulé ?',
  has_tag: 'A le tag ?',
  has_status: 'A le statut ?',
};

const ConditionNode = memo(({ id, data, selected }: NodeProps) => {
  const nodeData = data as unknown as ConditionNodeData;
  const Icon = conditionIcons[nodeData.condition_type] || GitBranch;
  const { onDeleteNode } = useWorkflowEditor();

  return (
    <div className={`
      group relative px-4 py-3 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/10
      border-2 ${selected ? 'border-orange-400' : 'border-orange-500/50'}
      shadow-lg shadow-orange-500/10 min-w-[200px]
      transition-all duration-200 hover:shadow-orange-500/20
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-orange-500 !border-2 !border-orange-300 opacity-0 group-hover:opacity-100 transition-opacity"
      />
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDeleteNode(id); }}
        className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground border-2 border-[hsl(220,20%,8%)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
        aria-label="Supprimer"
      >
        <Trash2 className="h-3 w-3" />
      </button>
      {(nodeData._orphanYes || nodeData._orphanNo) && (
        <div
          title={`Branche${nodeData._orphanYes && nodeData._orphanNo ? 's' : ''} sans suite : ${
            [nodeData._orphanYes && 'Oui', nodeData._orphanNo && 'Non'].filter(Boolean).join(' & ')
          }`}
          className="absolute -top-2 -left-2 h-6 w-6 rounded-full bg-red-500 border-2 border-[hsl(220,20%,8%)] flex items-center justify-center shadow-md animate-pulse"
        >
          <AlertTriangle className="h-3 w-3 text-white" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-orange-500/30 flex items-center justify-center">
          <Icon className="h-5 w-5 text-orange-400" />
        </div>
        <div>
          <p className="text-xs font-medium text-orange-400 uppercase tracking-wide">Condition</p>
          <p className="text-sm font-semibold text-foreground">
            {nodeData.label || conditionLabels[nodeData.condition_type]}
          </p>
        </div>
      </div>

      {/* Two source handles, positioned at bottom-left (yes) and bottom-right (no) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        style={{ left: '28%' }}
        className="!w-3 !h-3 !bg-emerald-500 !border-2 !border-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        style={{ left: '72%' }}
        className="!w-3 !h-3 !bg-red-500 !border-2 !border-red-300 opacity-0 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
});

ConditionNode.displayName = 'ConditionNode';

export default ConditionNode;
