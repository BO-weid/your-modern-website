import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Clock, Trash2, AlertTriangle } from 'lucide-react';
import { useWorkflowEditor } from './editorContext';

interface DelayNodeData {
  label: string;
  delay_value: number;
  delay_unit: string;
  _orphan?: boolean;
}

const unitLabels: Record<string, string> = {
  minutes: 'min',
  hours: 'h',
  days: 'j',
};

const DelayNode = memo(({ id, data, selected }: NodeProps) => {
  const nodeData = data as unknown as DelayNodeData;
  const unit = unitLabels[nodeData.delay_unit] || nodeData.delay_unit;
  const { onDeleteNode } = useWorkflowEditor();

  return (
    <div className={`
      group relative px-4 py-3 rounded-xl bg-gradient-to-br from-violet-500/20 to-violet-600/10
      border-2 ${selected ? 'border-violet-400' : 'border-violet-500/50'}
      shadow-lg shadow-violet-500/10 min-w-[180px]
      transition-all duration-200 hover:shadow-violet-500/20
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-violet-500 !border-2 !border-violet-300 opacity-0 group-hover:opacity-100 transition-opacity"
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
        <div className="h-9 w-9 rounded-lg bg-violet-500/30 flex items-center justify-center">
          <Clock className="h-5 w-5 text-violet-300" />
        </div>
        <div>
          <p className="text-xs font-medium text-violet-300 uppercase tracking-wide">Délai</p>
          <p className="text-sm font-semibold text-foreground">
            {nodeData.label || `Attendre ${nodeData.delay_value}${unit}`}
          </p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-violet-500 !border-2 !border-violet-300 opacity-0 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
});

DelayNode.displayName = 'DelayNode';

export default DelayNode;
