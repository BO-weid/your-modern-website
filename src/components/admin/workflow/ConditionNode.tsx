import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { GitBranch, MailOpen, MousePointer, Clock, Tag } from 'lucide-react';

interface ConditionNodeData {
  label: string;
  condition_type: string;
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

const ConditionNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as ConditionNodeData;
  const Icon = conditionIcons[nodeData.condition_type] || GitBranch;
  
  return (
    <div className={`
      px-4 py-3 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/10 
      border-2 ${selected ? 'border-orange-400' : 'border-orange-500/50'} 
      shadow-lg shadow-orange-500/10 min-w-[180px]
      transition-all duration-200 hover:shadow-orange-500/20
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-orange-500 !border-2 !border-orange-300"
      />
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
      <div className="flex justify-between mt-3 px-2">
        <div className="flex flex-col items-center">
          <Handle
            type="source"
            position={Position.Bottom}
            id="yes"
            className="!w-3 !h-3 !bg-emerald-500 !border-2 !border-emerald-300 !relative !transform-none !left-0"
            style={{ position: 'relative', left: 0, transform: 'none' }}
          />
          <span className="text-[10px] text-emerald-400 mt-1">Oui</span>
        </div>
        <div className="flex flex-col items-center">
          <Handle
            type="source"
            position={Position.Bottom}
            id="no"
            className="!w-3 !h-3 !bg-red-500 !border-2 !border-red-300 !relative !transform-none !left-0"
            style={{ position: 'relative', left: 0, transform: 'none' }}
          />
          <span className="text-[10px] text-red-400 mt-1">Non</span>
        </div>
      </div>
    </div>
  );
});

ConditionNode.displayName = 'ConditionNode';

export default ConditionNode;
