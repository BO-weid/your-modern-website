import { createContext, useContext } from 'react';

export type NodeKind =
  | 'send_email'
  | 'delay'
  | 'condition'
  | 'add_tag'
  | 'update_status'
  | 'notify_team';

export interface WorkflowEditorCtx {
  onInsertAfter: (parentId: string, branch: 'yes' | 'no' | null, kind: NodeKind) => void;
  onInsertOnEdge: (edgeId: string, kind: NodeKind) => void;
  onDeleteNode: (nodeId: string) => void;
}

export const WorkflowEditorContext = createContext<WorkflowEditorCtx | null>(null);

export const useWorkflowEditor = () => {
  const ctx = useContext(WorkflowEditorContext);
  if (!ctx) throw new Error('WorkflowEditorContext missing');
  return ctx;
};
