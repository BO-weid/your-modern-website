import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Zap, Mail, Calendar, Users, CalendarClock } from 'lucide-react';

interface TriggerNodeData {
  label: string;
  trigger_type: string;
  trigger_program?: string | null;
}

const triggerIcons = {
  brochure: Mail,
  jpo: Calendar,
  jpo_date: CalendarClock,
  contact: Users,
};


const TriggerNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as TriggerNodeData;
  const Icon = triggerIcons[nodeData.trigger_type as keyof typeof triggerIcons] || Mail;

  return (
    <div className={`
      group relative px-4 py-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/10
      border-2 ${selected ? 'border-emerald-400' : 'border-emerald-500/50'}
      shadow-lg shadow-emerald-500/10 min-w-[200px]
      transition-all duration-200 hover:shadow-emerald-500/20
    `}>
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-emerald-500/30 flex items-center justify-center">
          <Zap className="h-5 w-5 text-emerald-400" />
        </div>
        <div>
          <p className="text-xs font-medium text-emerald-400 uppercase tracking-wide">Déclencheur</p>
          <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5" />
            {nodeData.label}
          </p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-emerald-500 !border-2 !border-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
});

TriggerNode.displayName = 'TriggerNode';

export default TriggerNode;
