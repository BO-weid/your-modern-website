import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import AddStepMenu from './AddStepMenu';
import { useWorkflowEditor } from './editorContext';

interface AddNodeData {
  parentId: string;
  branch: 'yes' | 'no' | null;
}

const AddNode = memo(({ data }: NodeProps) => {
  const d = data as unknown as AddNodeData;
  const { onInsertAfter } = useWorkflowEditor();

  return (
    <div className="flex flex-col items-center" style={{ pointerEvents: 'all' }}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2 !h-2 !bg-transparent !border-0 !opacity-0"
      />
      <AddStepMenu onPick={(kind) => onInsertAfter(d.parentId, d.branch, kind)} />
    </div>
  );
});

AddNode.displayName = 'AddNode';
export default AddNode;
