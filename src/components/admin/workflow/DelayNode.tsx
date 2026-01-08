import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Clock } from 'lucide-react';

interface DelayNodeData {
  label: string;
  delay_value: number;
  delay_unit: string;
}

const unitLabels: Record<string, string> = {
  minutes: 'min',
  hours: 'h',
  days: 'j',
};

const DelayNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as DelayNodeData;
  const unit = unitLabels[nodeData.delay_unit] || nodeData.delay_unit;
  
  return (
    <div className={`
      px-4 py-3 rounded-xl bg-gradient-to-br from-gray-500/20 to-gray-600/10 
      border-2 ${selected ? 'border-gray-400' : 'border-gray-500/50'} 
      shadow-lg shadow-gray-500/10 min-w-[160px]
      transition-all duration-200 hover:shadow-gray-500/20
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-gray-500 !border-2 !border-gray-300"
      />
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-gray-500/30 flex items-center justify-center">
          <Clock className="h-5 w-5 text-gray-400" />
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Délai</p>
          <p className="text-sm font-semibold text-foreground">
            {nodeData.label || `Attendre ${nodeData.delay_value}${unit}`}
          </p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-gray-500 !border-2 !border-gray-300"
      />
    </div>
  );
});

DelayNode.displayName = 'DelayNode';

export default DelayNode;
