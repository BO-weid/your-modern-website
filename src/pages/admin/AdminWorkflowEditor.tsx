import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Edge,
  Node,
  BackgroundVariant,
  Panel,
  MarkerType,
  EdgeTypes,
} from '@xyflow/react';
import dagre from '@dagrejs/dagre';
import '@xyflow/react/dist/style.css';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ArrowLeft, Save, PlayCircle, LayoutGrid, Undo2, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

import TriggerNode from '@/components/admin/workflow/TriggerNode';
import ActionNode from '@/components/admin/workflow/ActionNode';
import ConditionNode from '@/components/admin/workflow/ConditionNode';
import DelayNode from '@/components/admin/workflow/DelayNode';
import AddNode from '@/components/admin/workflow/AddNode';
import AddStepEdge from '@/components/admin/workflow/AddStepEdge';
import NodeEditor, { triggerTypeLabel } from '@/components/admin/workflow/NodeEditor';
import { WorkflowEditorContext, type NodeKind } from '@/components/admin/workflow/editorContext';
import { buildNodeFromKind } from '@/components/admin/workflow/nodeOptions';

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  delay: DelayNode,
  add: AddNode,
};

const edgeTypes: EdgeTypes = {
  addStep: AddStepEdge,
};

interface WorkflowNode {
  id: string;
  workflow_id: string;
  node_type: string;
  node_data: Record<string, unknown>;
  position_x: number;
  position_y: number;
  parent_node_id: string | null;
  branch_type: string | null;
  sort_order: number;
}

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  trigger_type: string;
  trigger_jpo_date_id: string | null;
  is_active: boolean;
}


const NODE_W = 220;
const NODE_H = 90;
const RANK_SEP = 110;
const NODE_SEP = 60;

const isAdd = (n: { type?: string | null }) => n.type === 'add';
const isGhostEdge = (e: { id: string }) => e.id.startsWith('eg-');

const branchStroke = (b?: string | null) =>
  b === 'yes' ? 'hsl(142 71% 50%)' : b === 'no' ? 'hsl(0 78% 62%)' : 'hsl(28 95% 60%)';

function buildAddNodesAndEdges(realNodes: Node[], realEdges: Edge[]) {
  const ghostNodes: Node[] = [];
  const ghostEdges: Edge[] = [];

  for (const node of realNodes) {
    if (node.type === 'condition') {
      (['yes', 'no'] as const).forEach((branch, idx) => {
        const hasChild = realEdges.some(
          (e) => e.source === node.id && e.sourceHandle === branch,
        );
        if (hasChild) return;
        const gid = `ghost-${node.id}-${branch}`;
        const offsetX = branch === 'yes' ? -110 : 110;
        ghostNodes.push({
          id: gid,
          type: 'add',
          position: { x: node.position.x + offsetX + 80, y: node.position.y + 150 },
          data: { parentId: node.id, branch },
          draggable: false,
          selectable: false,
        });
        ghostEdges.push({
          id: `eg-${gid}`,
          source: node.id,
          target: gid,
          sourceHandle: branch,
          type: 'addStep',
          data: { branch, terminal: true },
          markerEnd: { type: MarkerType.ArrowClosed, color: branchStroke(branch) },
        });
      });
    } else {
      const hasChild = realEdges.some((e) => e.source === node.id);
      if (hasChild) continue;
      const gid = `ghost-${node.id}`;
      ghostNodes.push({
        id: gid,
        type: 'add',
        position: { x: node.position.x + 90, y: node.position.y + 130 },
        data: { parentId: node.id, branch: null },
        draggable: false,
        selectable: false,
      });
      ghostEdges.push({
        id: `eg-${gid}`,
        source: node.id,
        target: gid,
        type: 'addStep',
        data: { terminal: true },
        markerEnd: { type: MarkerType.ArrowClosed, color: branchStroke(null) },
      });
    }
  }

  return { ghostNodes, ghostEdges };
}

function styleRealEdge(e: Edge): Edge {
  const branch = (e.data as { branch?: string } | undefined)?.branch ?? null;
  const color = branchStroke(branch);
  return {
    ...e,
    type: 'addStep',
    data: { ...(e.data || {}), branch },
    markerEnd: { type: MarkerType.ArrowClosed, color },
  };
}

function autoLayout(realNodes: Node[], realEdges: Edge[]): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: 'TB', nodesep: NODE_SEP, ranksep: RANK_SEP });
  g.setDefaultEdgeLabel(() => ({}));
  realNodes.forEach((n) => g.setNode(n.id, { width: NODE_W, height: NODE_H }));
  realEdges.forEach((e) => g.setEdge(e.source, e.target));
  dagre.layout(g);
  return realNodes.map((n) => {
    const p = g.node(n.id);
    return p ? { ...n, position: { x: p.x - NODE_W / 2, y: p.y - NODE_H / 2 } } : n;
  });
}

const AdminWorkflowEditor = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { user } = useAuth();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [forceRestart, setForceRestart] = useState(false);
  const [testing, setTesting] = useState(false);
  const [conditionToDelete, setConditionToDelete] = useState<string | null>(null);
  const [pendingTriggerChange, setPendingTriggerChange] = useState<
    { newType: string; activeCount: number } | null
  >(null);

  const commitTriggerChange = useCallback(
    async (newType: string) => {
      const { error } = await supabase
        .from('email_workflows')
        .update({ trigger_type: newType })
        .eq('id', id);
      if (error) {
        toast.error(`Échec de la mise à jour : ${error.message}`);
        return;
      }
      // Update local trigger node label + data
      setNodes((nds) =>
        nds.map((n) =>
          n.type === 'trigger'
            ? { ...n, data: { ...n.data, trigger_type: newType, label: triggerTypeLabel(newType) } }
            : n,
        ),
      );
      queryClient.invalidateQueries({ queryKey: ['workflow', id] });
      toast.success(`Déclencheur modifié : ${triggerTypeLabel(newType)}`);
    },
    [id, queryClient, setNodes],
  );

  const handleTriggerTypeChange = useCallback(
    async (newType: string) => {
      // Count in-flight executions (running OR waiting)
      const { count, error } = await supabase
        .from('email_workflow_executions')
        .select('id', { count: 'exact', head: true })
        .eq('workflow_id', id!)
        .in('status', ['running', 'waiting']);
      if (error) {
        toast.error(`Vérification impossible : ${error.message}`);
        return;
      }
      const active = count ?? 0;
      if (active > 0) {
        setPendingTriggerChange({ newType, activeCount: active });
        return;
      }
      await commitTriggerChange(newType);
    },
    [id, commitTriggerChange],
  );

  useEffect(() => {
    if (user?.email && !testEmail) setTestEmail(user.email);
  }, [user, testEmail]);

  // Mutation helpers operating on real-only nodes/edges then re-syncing ghosts
  const syncWithGhosts = useCallback((realNodes: Node[], realEdges: Edge[]) => {
    // Tag each real node with orphan info (no outgoing real edge / missing branch)
    const taggedReal = realNodes.map((n) => {
      if (n.type === 'condition') {
        const hasYes = realEdges.some((e) => e.source === n.id && e.sourceHandle === 'yes');
        const hasNo = realEdges.some((e) => e.source === n.id && e.sourceHandle === 'no');
        return { ...n, data: { ...n.data, _orphanYes: !hasYes, _orphanNo: !hasNo, _orphan: false } };
      }
      const hasOut = realEdges.some((e) => e.source === n.id);
      return { ...n, data: { ...n.data, _orphan: !hasOut, _orphanYes: false, _orphanNo: false } };
    });
    const styled = realEdges.map(styleRealEdge);
    const { ghostNodes, ghostEdges } = buildAddNodesAndEdges(taggedReal, styled);
    setNodes([...taggedReal, ...ghostNodes]);
    setEdges([...styled, ...ghostEdges]);
  }, [setNodes, setEdges]);

  // Count of real nodes that have no outgoing connection (or condition with missing branch).
  // Trigger included: a trigger without successor is also broken.
  const orphanCount = useMemo(() => {
    let n = 0;
    for (const node of nodes) {
      if (isAdd(node)) continue;
      const d = node.data as { _orphan?: boolean; _orphanYes?: boolean; _orphanNo?: boolean };
      if (node.type === 'condition') {
        if (d._orphanYes) n++;
        if (d._orphanNo) n++;
      } else {
        if (d._orphan) n++;
      }
    }
    return n;
  }, [nodes]);

  // ----- Undo history (real nodes/edges snapshots, max 15) -----
  type Snapshot = { nodes: Node[]; edges: Edge[] };
  const historyRef = useRef<Snapshot[]>([]);
  const [historyVersion, setHistoryVersion] = useState(0);
  const isDraggingRef = useRef(false);
  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Edge[]>([]);
  useEffect(() => { nodesRef.current = nodes; }, [nodes]);
  useEffect(() => { edgesRef.current = edges; }, [edges]);

  const pushHistory = useCallback(() => {
    const realNodes = nodesRef.current
      .filter((n) => !isAdd(n))
      .map((n) => ({ ...n, position: { ...n.position }, data: { ...n.data } }));
    const realEdges = edgesRef.current
      .filter((e) => !isGhostEdge(e))
      .map((e) => ({ ...e, data: { ...(e.data || {}) } }));
    historyRef.current.push({ nodes: realNodes, edges: realEdges });
    if (historyRef.current.length > 15) historyRef.current.shift();
    setHistoryVersion((v) => v + 1);
  }, []);

  const handleUndo = useCallback(() => {
    const snap = historyRef.current.pop();
    if (!snap) return;
    syncWithGhosts(snap.nodes, snap.edges);
    setHasChanges(true);
    setSelectedNode(null);
    setHistoryVersion((v) => v + 1);
    toast.success('Action annulée');
  }, [syncWithGhosts]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && !e.shiftKey && e.key.toLowerCase() === 'z') {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) return;
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo]);


  const handleStartTest = async () => {
    if (!id || !testEmail.trim()) return;
    setTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke('start-workflow-test', {
        body: { workflow_id: id, email: testEmail.trim(), force_restart: forceRestart },
      });
      if (error) throw error;
      if (data?.existing) {
        toast.warning(data.message, {
          action: {
            label: 'Forcer le redémarrage',
            onClick: () => { setForceRestart(true); setTimeout(handleStartTest, 100); },
          },
        });
      } else {
        toast.success(`Workflow démarré pour ${testEmail}`);
        setTestDialogOpen(false);
        setForceRestart(false);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Erreur: ${msg}`);
    } finally {
      setTesting(false);
    }
  };

  const { data: workflow, isLoading: workflowLoading } = useQuery({
    queryKey: ['workflow', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflows')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as Workflow;
    },
    enabled: !!id,
  });

  const { data: workflowNodes, isLoading: nodesLoading } = useQuery({
    queryKey: ['workflow-nodes', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflow_nodes')
        .select('*')
        .eq('workflow_id', id)
        .order('sort_order');
      if (error) throw error;
      return data as WorkflowNode[];
    },
    enabled: !!id,
  });

  // Initial load → convert DB → real nodes/edges → sync ghosts
  useEffect(() => {
    if (!workflowNodes || !workflow) return;

    if (workflowNodes.length === 0) {
      const triggerNode: Node = {
        id: 'trigger-1',
        type: 'trigger',
        position: { x: 250, y: 50 },
        data: {
          label: workflow.trigger_type === 'brochure'
            ? 'Demande de brochure'
            : workflow.trigger_type === 'jpo'
              ? 'Inscription JPO'
              : workflow.trigger_type === 'jpo_date'
                ? 'Inscrits à une JPO précise'
                : 'Déclencheur',
          trigger_type: workflow.trigger_type,
        },
      };
      syncWithGhosts([triggerNode], []);
      return;
    }

    const realNodes: Node[] = workflowNodes.map((n) => ({
      id: n.id,
      type: n.node_type,
      position: { x: n.position_x, y: n.position_y },
      data: { ...n.node_data, dbId: n.id },
    }));

    const realEdges: Edge[] = workflowNodes
      .filter((n) => n.parent_node_id)
      .map((n) => ({
        id: `e-${n.parent_node_id}-${n.id}`,
        source: n.parent_node_id!,
        target: n.id,
        sourceHandle: n.branch_type === 'yes' ? 'yes' : n.branch_type === 'no' ? 'no' : undefined,
        data: { branch: n.branch_type },
      }));

    syncWithGhosts(realNodes, realEdges);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workflowNodes, workflow]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (isAdd(node)) return;
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => setSelectedNode(null), []);

  // ----- Insert/Delete operations -----
  const getReal = useCallback(() => {
    const realNodes = nodes.filter((n) => !isAdd(n));
    const realEdges = edges.filter((e) => !isGhostEdge(e));
    return { realNodes, realEdges };
  }, [nodes, edges]);

  const handleInsertAfter = useCallback(
    (parentId: string, branch: 'yes' | 'no' | null, kind: NodeKind) => {
      const { realNodes, realEdges } = getReal();
      const parent = realNodes.find((n) => n.id === parentId);
      if (!parent) return;
      pushHistory();
      const built = buildNodeFromKind(kind);
      const newId = `${built.type}-${Date.now()}`;
      const offsetX = branch === 'yes' ? -130 : branch === 'no' ? 130 : 0;
      const newNode: Node = {
        id: newId,
        type: built.type,
        position: { x: parent.position.x + offsetX, y: parent.position.y + 160 },
        data: built.data,
      };
      const newEdge: Edge = {
        id: `e-${parentId}-${newId}`,
        source: parentId,
        target: newId,
        sourceHandle: branch ?? undefined,
        data: { branch },
      };
      syncWithGhosts([...realNodes, newNode], [...realEdges, newEdge]);
      setHasChanges(true);
      setSelectedNode(newNode);
    },
    [getReal, syncWithGhosts, pushHistory],
  );

  const handleInsertOnEdge = useCallback(
    (edgeId: string, kind: NodeKind) => {
      const { realNodes, realEdges } = getReal();
      const edge = realEdges.find((e) => e.id === edgeId);
      if (!edge) return;
      const source = realNodes.find((n) => n.id === edge.source);
      const target = realNodes.find((n) => n.id === edge.target);
      if (!source || !target) return;
      pushHistory();
      const built = buildNodeFromKind(kind);
      const newId = `${built.type}-${Date.now()}`;
      const newNode: Node = {
        id: newId,
        type: built.type,
        position: {
          x: (source.position.x + target.position.x) / 2,
          y: (source.position.y + target.position.y) / 2,
        },
        data: built.data,
      };
      const branch = (edge.data as { branch?: 'yes' | 'no' | null } | undefined)?.branch ?? null;
      const remaining = realEdges.filter((e) => e.id !== edgeId);
      const inEdge: Edge = {
        id: `e-${edge.source}-${newId}`,
        source: edge.source,
        target: newId,
        sourceHandle: edge.sourceHandle,
        data: { branch },
      };
      const outEdge: Edge = {
        id: `e-${newId}-${edge.target}`,
        source: newId,
        target: edge.target,
        data: { branch: null },
      };
      syncWithGhosts([...realNodes, newNode], [...remaining, inEdge, outEdge]);
      setHasChanges(true);
      setSelectedNode(newNode);
    },
    [getReal, syncWithGhosts, pushHistory],
  );

  const performDelete = useCallback(
    (nodeId: string, cascade: boolean) => {
      const { realNodes, realEdges } = getReal();
      const node = realNodes.find((n) => n.id === nodeId);
      if (!node || node.type === 'trigger') return;
      pushHistory();

      if (cascade) {
        // Remove node + all descendants
        const toRemove = new Set<string>([nodeId]);
        const queue = [nodeId];
        while (queue.length) {
          const cur = queue.shift()!;
          realEdges.filter((e) => e.source === cur).forEach((e) => {
            if (!toRemove.has(e.target)) {
              toRemove.add(e.target);
              queue.push(e.target);
            }
          });
        }
        const newNodes = realNodes.filter((n) => !toRemove.has(n.id));
        const newEdges = realEdges.filter(
          (e) => !toRemove.has(e.source) && !toRemove.has(e.target),
        );
        syncWithGhosts(newNodes, newEdges);
      } else {
        // Linear: reconnect incoming to outgoing (single out expected for action/delay)
        const incoming = realEdges.filter((e) => e.target === nodeId);
        const outgoing = realEdges.filter((e) => e.source === nodeId);
        const newEdges = realEdges.filter((e) => e.source !== nodeId && e.target !== nodeId);
        // For each incoming, reconnect to each outgoing's target (typically 1×1)
        incoming.forEach((inE) => {
          outgoing.forEach((outE) => {
            const branch = (inE.data as { branch?: string | null } | undefined)?.branch ?? null;
            newEdges.push({
              id: `e-${inE.source}-${outE.target}`,
              source: inE.source,
              target: outE.target,
              sourceHandle: inE.sourceHandle,
              data: { branch },
            });
          });
        });
        const newNodes = realNodes.filter((n) => n.id !== nodeId);
        syncWithGhosts(newNodes, newEdges);
      }
      setSelectedNode(null);
      setHasChanges(true);
    },
    [getReal, syncWithGhosts, pushHistory],
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node || node.type === 'trigger') return;
      if (node.type === 'condition') {
        setConditionToDelete(nodeId);
      } else {
        performDelete(nodeId, false);
      }
    },
    [nodes, performDelete],
  );

  const handleAutoLayout = useCallback(() => {
    const { realNodes, realEdges } = getReal();
    pushHistory();
    const laidOut = autoLayout(realNodes, realEdges);
    syncWithGhosts(laidOut, realEdges);
    setHasChanges(true);
    toast.success('Workflow réorganisé');
  }, [getReal, syncWithGhosts, pushHistory]);

  const updateNodeData = useCallback(
    (nodeId: string, data: Record<string, unknown>) => {
      pushHistory();
      setNodes((nds) =>
        nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n)),
      );
      setHasChanges(true);
    },
    [setNodes, pushHistory],
  );

  // ----- Manual connections (drag from handle to handle) -----
  const isValidConnection = useCallback(
    (conn: { source?: string | null; target?: string | null; sourceHandle?: string | null }) => {
      const { source, target, sourceHandle } = conn;
      if (!source || !target || source === target) return false;
      const { realEdges } = getReal();
      // Reject duplicate connection on the same source handle
      const dupe = realEdges.some(
        (e) => e.source === source && (e.sourceHandle ?? null) === (sourceHandle ?? null),
      );
      if (dupe) return false;
      // Reject if target already has an incoming edge (single-parent model)
      if (realEdges.some((e) => e.target === target)) return false;
      // Reject loops: target must not be an ancestor of source
      const parentOf = new Map<string, string>();
      realEdges.forEach((e) => parentOf.set(e.target, e.source));
      let cur: string | undefined = source;
      const seen = new Set<string>();
      while (cur && !seen.has(cur)) {
        if (cur === target) return false;
        seen.add(cur);
        cur = parentOf.get(cur);
      }
      return true;
    },
    [getReal],
  );

  const handleConnect = useCallback(
    (conn: { source?: string | null; target?: string | null; sourceHandle?: string | null }) => {
      if (!conn.source || !conn.target) return;
      if (!isValidConnection(conn)) {
        toast.error('Connexion invalide');
        return;
      }
      const { realNodes, realEdges } = getReal();
      const branch =
        conn.sourceHandle === 'yes' || conn.sourceHandle === 'no' ? conn.sourceHandle : null;
      const newEdge: Edge = {
        id: `e-${conn.source}-${conn.target}-${Date.now()}`,
        source: conn.source,
        target: conn.target,
        sourceHandle: conn.sourceHandle ?? undefined,
        data: { branch },
      };
      pushHistory();
      syncWithGhosts(realNodes, [...realEdges, newEdge]);
      setHasChanges(true);
    },
    [getReal, syncWithGhosts, pushHistory, isValidConnection],
  );


  // ----- Save -----
  const saveMutation = useMutation({
    mutationFn: async () => {
      const realNodes = nodes.filter((n) => !isAdd(n));
      const realEdges = edges.filter((e) => !isGhostEdge(e));

      // Validation : refuser de sauvegarder si des étapes non-trigger n'ont pas de parent,
      // ce qui couperait silencieusement le workflow à l'exécution.
      const orphans = realNodes.filter(
        (n) => n.type !== 'trigger' && !realEdges.some((e) => e.target === n.id),
      );
      if (orphans.length > 0) {
        const names = orphans
          .map((n) => (n.data as { label?: string }).label || n.type)
          .slice(0, 3)
          .join(', ');
        const more = orphans.length > 3 ? ` (+${orphans.length - 3})` : '';
        throw new Error(
          `${orphans.length} étape(s) ne sont rattachées à rien : ${names}${more}. Connecte-les au workflow ou supprime-les avant de sauvegarder.`,
        );
      }

      // Topological order from trigger
      const adj = new Map<string, string[]>();
      realEdges.forEach((e) => {
        if (!adj.has(e.source)) adj.set(e.source, []);
        adj.get(e.source)!.push(e.target);
      });
      const ordered: Node[] = [];
      const visited = new Set<string>();
      const queue = realNodes.filter((n) => n.type === 'trigger').map((n) => n.id);
      while (queue.length) {
        const cur = queue.shift()!;
        if (visited.has(cur)) continue;
        visited.add(cur);
        const n = realNodes.find((x) => x.id === cur);
        if (n) ordered.push(n);
        (adj.get(cur) || []).forEach((t) => queue.push(t));
      }
      realNodes.forEach((n) => { if (!visited.has(n.id)) ordered.push(n); });

      await supabase.from('email_workflow_nodes').delete().eq('workflow_id', id);

      const nodeIdMap: Record<string, string> = {};
      for (let i = 0; i < ordered.length; i++) {
        const node = ordered[i];
        const parentEdge = realEdges.find((e) => e.target === node.id);
        const branchType = parentEdge
          ? (parentEdge.data as { branch?: string | null } | undefined)?.branch
            ?? (parentEdge.sourceHandle === 'yes' ? 'yes' : parentEdge.sourceHandle === 'no' ? 'no' : null)
          : null;

        // Strip internal UI flags (_orphan*, dbId) before persisting node_data
        const cleanData: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(node.data as Record<string, unknown>)) {
          if (k === '_orphan' || k === '_orphanYes' || k === '_orphanNo' || k === 'dbId') continue;
          cleanData[k] = v;
        }

        const insertData = {
          workflow_id: id!,
          node_type: node.type!,
          node_data: cleanData,
          position_x: node.position.x,
          position_y: node.position.y,
          parent_node_id: parentEdge ? nodeIdMap[parentEdge.source] ?? null : null,
          branch_type: branchType,
          sort_order: i,
        };

        const { data, error } = await supabase
          .from('email_workflow_nodes')
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .insert([insertData as any])
          .select()
          .single();
        if (error) throw error;
        nodeIdMap[node.id] = data.id;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-nodes', id] });
      toast.success('Workflow sauvegardé');
      setHasChanges(false);
    },
    onError: (e) => {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Erreur sauvegarde: ${msg}`);
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (is_active: boolean) => {
      const { error } = await supabase.from('email_workflows').update({ is_active }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow', id] });
      toast.success('Statut mis à jour');
    },
  });

  const ctxValue = useMemo(
    () => ({
      onInsertAfter: handleInsertAfter,
      onInsertOnEdge: handleInsertOnEdge,
      onDeleteNode: handleDeleteNode,
    }),
    [handleInsertAfter, handleInsertOnEdge, handleDeleteNode],
  );

  if (workflowLoading || nodesLoading) {
    return (
      <AdminLayout title="Chargement..." description="">
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      </AdminLayout>
    );
  }

  if (!workflow) {
    return (
      <AdminLayout title="Workflow non trouvé" description="">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Ce workflow n'existe pas</p>
          <Link to="/admin/workflows">
            <Button variant="outline">Retour aux workflows</Button>
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <WorkflowEditorContext.Provider value={ctxValue}>
      <AdminLayout title={workflow.name} description={workflow.description || 'Éditeur de workflow'}>
        <div className="h-[calc(100vh-180px)] flex gap-4">
          <div className="flex-1 bg-[hsl(220,20%,8%)] rounded-xl border border-[hsl(220,20%,18%)] overflow-hidden">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={(changes) => {
                const dragStart = changes.some(
                  (c) => c.type === 'position' && 'dragging' in c && c.dragging,
                );
                if (dragStart && !isDraggingRef.current) {
                  isDraggingRef.current = true;
                  pushHistory();
                }
                onNodesChange(changes);
                const dragEnd = changes.some(
                  (c) => c.type === 'position' && 'dragging' in c && !c.dragging,
                );
                if (dragEnd) {
                  isDraggingRef.current = false;
                  setHasChanges(true);
                  // Re-sync ghost positions to follow moved parents
                  setTimeout(() => {
                    setNodes((curr) => {
                      const real = curr.filter((n) => !isAdd(n));
                      const realE = edges.filter((e) => !isGhostEdge(e));
                      const { ghostNodes } = buildAddNodesAndEdges(real, realE);
                      return [...real, ...ghostNodes];
                    });
                  }, 0);
                }
              }}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              defaultEdgeOptions={{ type: 'addStep' }}
              nodesConnectable={true}
              onConnect={handleConnect}
              isValidConnection={isValidConnection}
              connectionRadius={28}
              fitView
              className="workflow-canvas"
            >
              <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="hsl(220, 20%, 20%)" />
              <Controls className="!bg-[hsl(220,20%,16%)] !border-[hsl(220,20%,25%)] !rounded-lg [&>button]:!bg-[hsl(220,20%,16%)] [&>button]:!border-[hsl(220,20%,25%)] [&>button]:!text-foreground [&>button:hover]:!bg-[hsl(220,20%,20%)]" />

              <Panel position="top-left" className="flex items-center gap-3">
                <Link to="/admin/workflows">
                  <Button variant="outline" size="sm" className="border-[hsl(220,20%,25%)] bg-[hsl(220,20%,12%)]">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Retour
                  </Button>
                </Link>
                <Badge variant={workflow.is_active ? 'default' : 'secondary'}>
                  {workflow.is_active ? 'Actif' : 'Inactif'}
                </Badge>
                {hasChanges && (
                  <Badge variant="outline" className="border-amber-500 text-amber-500">
                    Modifications non sauvegardées
                  </Badge>
                )}
                {orphanCount > 0 && (
                  <Badge variant="outline" className="border-red-500 text-red-400 gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {orphanCount} étape{orphanCount > 1 ? 's' : ''} sans suite
                  </Badge>
                )}
              </Panel>

              <Panel position="top-right" className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-[hsl(220,20%,12%)] rounded-lg px-3 py-2 border border-[hsl(220,20%,25%)]">
                  <Label htmlFor="active-switch" className="text-sm text-muted-foreground">
                    Activer
                  </Label>
                  <Switch
                    id="active-switch"
                    checked={workflow.is_active}
                    onCheckedChange={(checked) => toggleActiveMutation.mutate(checked)}
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleUndo}
                  disabled={historyRef.current.length === 0}
                  title="Annuler (Cmd/Ctrl+Z)"
                  className="border-[hsl(220,20%,25%)] bg-[hsl(220,20%,12%)]"
                >
                  <Undo2 className="h-4 w-4 mr-2" />
                  Annuler
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAutoLayout}
                  className="border-[hsl(220,20%,25%)] bg-[hsl(220,20%,12%)]"
                >
                  <LayoutGrid className="h-4 w-4 mr-2" />
                  Réorganiser
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setTestDialogOpen(true)}
                  className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 bg-[hsl(220,20%,12%)]"
                >
                  <PlayCircle className="h-4 w-4 mr-2" />
                  Tester ce workflow
                </Button>
                <Button
                  onClick={() => saveMutation.mutate()}
                  disabled={!hasChanges || saveMutation.isPending}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saveMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </Panel>
            </ReactFlow>
          </div>

          <div className="w-80 shrink-0">
            <NodeEditor
              node={selectedNode ? (nodes.find((n) => n.id === selectedNode.id) ?? null) : null}
              onUpdate={updateNodeData}
              onDelete={handleDeleteNode}
              onClose={() => setSelectedNode(null)}
              onTriggerTypeChange={handleTriggerTypeChange}
              workflowTriggerType={workflow?.trigger_type}
              workflowTriggerJpoDateId={workflow?.trigger_jpo_date_id ?? null}
              onWorkflowTriggerJpoDateChange={async (jpoDateId) => {
                const { error } = await supabase
                  .from('email_workflows')
                  .update({ trigger_jpo_date_id: jpoDateId })
                  .eq('id', id!);
                if (error) { toast.error(error.message); return; }
                queryClient.invalidateQueries({ queryKey: ['workflow', id] });
                toast.success('JPO ciblée mise à jour');
              }}
            />
          </div>

        </div>

        <Dialog open={testDialogOpen} onOpenChange={setTestDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tester ce workflow</DialogTitle>
              <DialogDescription>
                Enrôle immédiatement une adresse email dans ce workflow (au premier nœud).
                Sauvegardez vos modifications avant de tester. Les délais sont respectés tels quels
                (utilisez 1 min pour itérer vite). Aucune exclusion d'équipe : tout email passe.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-2">
              <div>
                <Label htmlFor="test-email">Adresse email</Label>
                <Input
                  id="test-email"
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={forceRestart}
                  onChange={(e) => setForceRestart(e.target.checked)}
                />
                Forcer le redémarrage si une exécution est déjà active
              </label>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setTestDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleStartTest} disabled={testing || !testEmail.trim() || hasChanges}>
                {hasChanges ? 'Sauvegardez d\'abord' : testing ? 'Démarrage…' : 'Démarrer le test'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!conditionToDelete} onOpenChange={(o) => !o && setConditionToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer cette condition ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette condition a deux branches (Oui / Non). Sa suppression entraîne aussi celle
                de toutes les étapes qui en dépendent. Cette action est irréversible.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (conditionToDelete) performDelete(conditionToDelete, true);
                  setConditionToDelete(null);
                }}
              >
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog
          open={!!pendingTriggerChange}
          onOpenChange={(o) => !o && setPendingTriggerChange(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Changer le déclencheur de ce workflow ?</AlertDialogTitle>
              <AlertDialogDescription>
                ⚠️ Ce workflow a actuellement{' '}
                <strong>{pendingTriggerChange?.activeCount}</strong> lead(s) en cours d'exécution.
                Changer le déclencheur en{' '}
                <strong>{pendingTriggerChange ? triggerTypeLabel(pendingTriggerChange.newType) : ''}</strong>{' '}
                n'affectera pas ces exécutions en cours, mais modifiera la façon dont les futurs
                leads sont enrôlés. Confirmer le changement ?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  if (pendingTriggerChange) {
                    await commitTriggerChange(pendingTriggerChange.newType);
                  }
                  setPendingTriggerChange(null);
                }}
              >
                Confirmer le changement
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AdminLayout>
    </WorkflowEditorContext.Provider>
  );
};

export default AdminWorkflowEditor;
