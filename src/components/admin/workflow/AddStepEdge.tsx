import { memo } from 'react';
import {
  EdgeLabelRenderer,
  BaseEdge,
  getSmoothStepPath,
  EdgeProps,
} from '@xyflow/react';
import AddStepMenu from './AddStepMenu';
import { useWorkflowEditor } from './editorContext';

interface AddStepEdgeData {
  branch?: 'yes' | 'no' | null;
  terminal?: boolean; // edge points to a ghost "add" node
}

const branchColor = (b?: 'yes' | 'no' | null) =>
  b === 'yes' ? 'hsl(142 71% 50%)' : b === 'no' ? 'hsl(0 78% 62%)' : 'hsl(28 95% 60%)';

const branchLabel = (b?: 'yes' | 'no' | null) =>
  b === 'yes' ? '✓ Oui' : b === 'no' ? '✗ Non' : null;

const AddStepEdge = memo((props: EdgeProps) => {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    markerEnd,
  } = props;
  const d = (data || {}) as AddStepEdgeData;
  const { onInsertOnEdge } = useWorkflowEditor();

  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 12,
  });

  const stroke = branchColor(d.branch);
  const isTerminal = !!d.terminal;
  const label = branchLabel(d.branch);

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        style={{
          stroke: isTerminal ? 'hsl(0 78% 62%)' : stroke,
          strokeWidth: isTerminal ? 2 : 3,
          strokeDasharray: isTerminal ? '6 4' : undefined,
          opacity: isTerminal ? 0.7 : 1,
        }}
      />
      <EdgeLabelRenderer>
        {label && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${sourceX}px, ${sourceY + 18}px)`,
              pointerEvents: 'none',
            }}
            className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
          >
            <span
              className="px-1.5 py-0.5 rounded-md border"
              style={{
                color: stroke,
                borderColor: stroke,
                backgroundColor: 'hsl(220 20% 10%)',
              }}
            >
              {label}
            </span>
          </div>
        )}
        {!isTerminal && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="nodrag nopan"
          >
            <AddStepMenu
              size="sm"
              variant="subtle"
              onPick={(kind) => onInsertOnEdge(id, kind)}
            />
          </div>
        )}
      </EdgeLabelRenderer>
    </>
  );
});

AddStepEdge.displayName = 'AddStepEdge';
export default AddStepEdge;
