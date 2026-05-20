import { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  Panel,
} from '@xyflow/react';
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
  ArrowLeft,
  Save,
  Plus,
  Mail,
  Clock,
  GitBranch,
  Tag,
  UserCog,
  Bell,
  Zap,
  PlayCircle,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

import TriggerNode from '@/components/admin/workflow/TriggerNode';
import ActionNode from '@/components/admin/workflow/ActionNode';
import ConditionNode from '@/components/admin/workflow/ConditionNode';
import DelayNode from '@/components/admin/workflow/DelayNode';
import NodeEditor from '@/components/admin/workflow/NodeEditor';

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  delay: DelayNode,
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
  is_active: boolean;
}

const AdminWorkflowEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const { user } = useAuth();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [forceRestart, setForceRestart] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (user?.email && !testEmail) setTestEmail(user.email);
  }, [user, testEmail]);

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
    } catch (e: any) {
      toast.error(`Erreur: ${e.message || e}`);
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

  // Convert DB nodes to React Flow nodes and edges
  useEffect(() => {
    if (!workflowNodes || !workflow) return;
    
    if (workflowNodes.length === 0) {
      // Create initial trigger node
      const triggerNode: Node = {
        id: 'trigger-1',
        type: 'trigger',
        position: { x: 250, y: 50 },
        data: { 
          label: workflow.trigger_type === 'brochure' ? 'Demande de brochure' : 'Inscription JPO',
          trigger_type: workflow.trigger_type,
        },
      };
      setNodes([triggerNode]);
      setEdges([]);
      return;
    }

    const flowNodes: Node[] = workflowNodes.map(node => ({
      id: node.id,
      type: node.node_type,
      position: { x: node.position_x, y: node.position_y },
      data: { ...node.node_data, dbId: node.id },
    }));

    const flowEdges: Edge[] = workflowNodes
      .filter(node => node.parent_node_id)
      .map(node => ({
        id: `e-${node.parent_node_id}-${node.id}`,
        source: node.parent_node_id!,
        target: node.id,
        label: node.branch_type === 'yes' ? 'Oui' : node.branch_type === 'no' ? 'Non' : undefined,
        animated: true,
      }));

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [workflowNodes, workflow, setNodes, setEdges]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
      setHasChanges(true);
    },
    [setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const addNode = (type: string) => {
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: 250, y: (nodes.length + 1) * 150 },
      data: getDefaultNodeData(type),
    };
    setNodes((nds) => [...nds, newNode]);
    setHasChanges(true);
    setSelectedNode(newNode);
  };

  const getDefaultNodeData = (type: string): Record<string, unknown> => {
    switch (type) {
      case 'action':
        return { action_type: 'send_email', template_id: null, label: 'Envoyer un email' };
      case 'condition':
        return { condition_type: 'email_opened', label: 'Email ouvert ?' };
      case 'delay':
        return { delay_value: 24, delay_unit: 'hours', label: 'Attendre 24h' };
      default:
        return {};
    }
  };

  const updateNodeData = (nodeId: string, data: Record<string, unknown>) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      )
    );
    setHasChanges(true);
  };

  const deleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
    setHasChanges(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Delete existing nodes
      await supabase
        .from('email_workflow_nodes')
        .delete()
        .eq('workflow_id', id);

      // Insert new nodes
      const nodesToInsert = nodes.map((node, index) => {
        const parentEdge = edges.find(e => e.target === node.id);
        return {
          workflow_id: id,
          node_type: node.type!,
          node_data: node.data,
          position_x: node.position.x,
          position_y: node.position.y,
          parent_node_id: parentEdge?.source || null,
          branch_type: parentEdge?.label === 'Oui' ? 'yes' : parentEdge?.label === 'Non' ? 'no' : null,
          sort_order: index,
        };
      });

      // We need to insert nodes in order and update parent references
      // First, insert all nodes with null parent
      const nodeIdMap: Record<string, string> = {};
      
      for (const nodeData of nodesToInsert) {
        const originalId = nodes.find(n => 
          n.position.x === nodeData.position_x && 
          n.position.y === nodeData.position_y
        )?.id;

        const insertData = {
          ...nodeData,
          parent_node_id: nodeData.parent_node_id ? nodeIdMap[nodeData.parent_node_id] || null : null,
        };

        const { data, error } = await supabase
          .from('email_workflow_nodes')
          .insert([insertData])
          .select()
          .single();

        if (error) throw error;
        if (originalId) {
          nodeIdMap[originalId] = data.id;
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-nodes', id] });
      toast.success('Workflow sauvegardé');
      setHasChanges(false);
    },
    onError: () => {
      toast.error('Erreur lors de la sauvegarde');
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (is_active: boolean) => {
      const { error } = await supabase
        .from('email_workflows')
        .update({ is_active })
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow', id] });
      toast.success('Statut mis à jour');
    },
  });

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
    <AdminLayout title={workflow.name} description={workflow.description || 'Éditeur de workflow'}>
      <div className="h-[calc(100vh-180px)] flex gap-4">
        {/* Main Canvas */}
        <div className="flex-1 bg-[hsl(220,20%,8%)] rounded-xl border border-[hsl(220,20%,18%)] overflow-hidden">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={(changes) => {
              onNodesChange(changes);
              if (changes.some(c => c.type === 'position' && 'dragging' in c && !c.dragging)) {
                setHasChanges(true);
              }
            }}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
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

            <Panel position="bottom-left" className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => addNode('action')}
                className="border-[hsl(220,20%,25%)] bg-[hsl(220,20%,12%)]"
              >
                <Mail className="h-4 w-4 mr-2 text-blue-400" />
                Action
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addNode('condition')}
                className="border-[hsl(220,20%,25%)] bg-[hsl(220,20%,12%)]"
              >
                <GitBranch className="h-4 w-4 mr-2 text-orange-400" />
                Condition
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addNode('delay')}
                className="border-[hsl(220,20%,25%)] bg-[hsl(220,20%,12%)]"
              >
                <Clock className="h-4 w-4 mr-2 text-gray-400" />
                Délai
              </Button>
            </Panel>
          </ReactFlow>
        </div>

        {/* Right Panel - Node Editor */}
        <div className="w-80 shrink-0">
          <NodeEditor
            node={selectedNode ? (nodes.find((n) => n.id === selectedNode.id) ?? null) : null}
            onUpdate={updateNodeData}
            onDelete={deleteNode}
            onClose={() => setSelectedNode(null)}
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
    </AdminLayout>
  );
};

export default AdminWorkflowEditor;
