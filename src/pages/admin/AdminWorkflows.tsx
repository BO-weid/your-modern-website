import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  GitBranch, 
  Play, 
  Pause, 
  Edit, 
  Trash2, 
  Users,
  Mail,
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  trigger_type: string;
  trigger_program: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface WorkflowExecution {
  id: string;
  workflow_id: string;
  contact_id: string;
  status: string;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
  current_node_id: string | null;
  contact?: {
    first_name: string;
    last_name: string;
    email: string;
  };
  workflow?: {
    name: string;
  };
}

const triggerLabels: Record<string, string> = {
  brochure: 'Demande de brochure',
  jpo: 'Inscription JPO',
  contact: 'Prise de contact',
};

const triggerIcons: Record<string, typeof Mail> = {
  brochure: Mail,
  jpo: Calendar,
  contact: Users,
};

const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa MPSI',
  'school-talents': 'School Talents',
  'prepa-scientifique': 'Prépa Scientifique',
  'programme-officiel-mpsi': 'Programme MPSI',
  'programme-officiel-ecg': 'Programme ECG',
};

const AdminWorkflows = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [showExecutions, setShowExecutions] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger_type: 'brochure',
    trigger_program: '',
  });
  
  // Execution filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [workflowFilter, setWorkflowFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  const { data: workflows, isLoading } = useQuery({
    queryKey: ['email-workflows'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflows')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Workflow[];
    },
  });

  const { data: executionCounts } = useQuery({
    queryKey: ['workflow-execution-counts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflow_executions')
        .select('workflow_id, status')
        .in('status', ['running', 'waiting']);
      
      if (error) throw error;
      
      const counts: Record<string, number> = {};
      data.forEach(exec => {
        counts[exec.workflow_id] = (counts[exec.workflow_id] || 0) + 1;
      });
      return counts;
    },
  });

  const { data: executions, isLoading: executionsLoading } = useQuery({
    queryKey: ['workflow-executions', statusFilter, workflowFilter, dateFilter],
    enabled: showExecutions,
    queryFn: async () => {
      let query = supabase
        .from('email_workflow_executions')
        .select(`
          *,
          contact:contacts(first_name, last_name, email),
          workflow:email_workflows(name)
        `)
        .order('started_at', { ascending: false })
        .limit(100);
      
      // Status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }
      
      // Workflow filter
      if (workflowFilter !== 'all') {
        query = query.eq('workflow_id', workflowFilter);
      }
      
      // Date filter
      if (dateFilter !== 'all') {
        const now = new Date();
        let fromDate: Date;
        
        switch (dateFilter) {
          case 'today':
            fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case 'week':
            fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
            fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
          default:
            fromDate = new Date(0);
        }
        query = query.gte('started_at', fromDate.toISOString());
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as WorkflowExecution[];
    },
  });

  const { data: errorCount } = useQuery({
    queryKey: ['workflow-error-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('email_workflow_executions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'error');
      
      if (error) throw error;
      return count || 0;
    },
  });

  // Statistics query
  const { data: stats } = useQuery({
    queryKey: ['workflow-execution-stats'],
    enabled: showExecutions,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflow_executions')
        .select('status, started_at, completed_at');
      
      if (error) throw error;
      
      const total = data.length;
      const completed = data.filter(e => e.status === 'completed').length;
      const errors = data.filter(e => e.status === 'error').length;
      const running = data.filter(e => e.status === 'running').length;
      const waiting = data.filter(e => e.status === 'waiting').length;
      
      // Calculate average completion time
      const completedWithTime = data.filter(e => e.completed_at && e.started_at);
      let avgTimeMs = 0;
      if (completedWithTime.length > 0) {
        const totalTime = completedWithTime.reduce((acc, e) => {
          return acc + (new Date(e.completed_at!).getTime() - new Date(e.started_at).getTime());
        }, 0);
        avgTimeMs = totalTime / completedWithTime.length;
      }
      
      // Format average time
      let avgTimeStr = '-';
      if (avgTimeMs > 0) {
        const hours = Math.floor(avgTimeMs / (1000 * 60 * 60));
        const minutes = Math.floor((avgTimeMs % (1000 * 60 * 60)) / (1000 * 60));
        if (hours > 0) {
          avgTimeStr = `${hours}h ${minutes}min`;
        } else if (minutes > 0) {
          avgTimeStr = `${minutes}min`;
        } else {
          avgTimeStr = '< 1min';
        }
      }
      
      const successRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      const errorRate = total > 0 ? Math.round((errors / total) * 100) : 0;
      
      return {
        total,
        completed,
        errors,
        running,
        waiting,
        successRate,
        errorRate,
        avgTimeStr,
      };
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('email_workflows')
        .update({ is_active })
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });
      toast.success('Workflow mis à jour');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const createMutation = useMutation({
    mutationFn: async (workflow: typeof newWorkflow) => {
      const { data, error } = await supabase
        .from('email_workflows')
        .insert([{
          name: workflow.name,
          description: workflow.description || null,
          trigger_type: workflow.trigger_type,
          trigger_program: workflow.trigger_program && workflow.trigger_program !== 'all' ? workflow.trigger_program : null,
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });
      toast.success('Workflow créé');
      setCreateDialogOpen(false);
      setNewWorkflow({ name: '', description: '', trigger_type: 'brochure', trigger_program: '' });
      navigate(`/admin/workflows/${data.id}`);
    },
    onError: () => {
      toast.error('Erreur lors de la création');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('email_workflows')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });
      toast.success('Workflow supprimé');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });

  const retryExecutionMutation = useMutation({
    mutationFn: async (executionId: string) => {
      // Reset the execution status to running
      const { data: execution, error: fetchError } = await supabase
        .from('email_workflow_executions')
        .select('workflow_id, contact_id, current_node_id')
        .eq('id', executionId)
        .single();
      
      if (fetchError) throw fetchError;

      // Get the first node of the workflow to restart from beginning
      const { data: firstNode, error: nodeError } = await supabase
        .from('email_workflow_nodes')
        .select('id')
        .eq('workflow_id', execution.workflow_id)
        .is('parent_node_id', null)
        .order('sort_order', { ascending: true })
        .limit(1)
        .single();

      if (nodeError) throw nodeError;

      // Update execution to restart
      const { error: updateError } = await supabase
        .from('email_workflow_executions')
        .update({
          status: 'running',
          error_message: null,
          current_node_id: firstNode.id,
          next_execution_at: new Date().toISOString(),
        })
        .eq('id', executionId);

      if (updateError) throw updateError;

      // Call the edge function to process immediately
      await supabase.functions.invoke('execute-workflow-step', {
        body: { executionId },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-executions'] });
      queryClient.invalidateQueries({ queryKey: ['workflow-execution-stats'] });
      toast.success('Exécution relancée');
    },
    onError: (error) => {
      console.error('Retry error:', error);
      toast.error('Erreur lors de la relance');
    },
  });

  const retryAllErrorsMutation = useMutation({
    mutationFn: async () => {
      // Get all executions in error state
      const { data: errorExecutions, error: fetchError } = await supabase
        .from('email_workflow_executions')
        .select('id, workflow_id')
        .eq('status', 'error');

      if (fetchError) throw fetchError;
      if (!errorExecutions || errorExecutions.length === 0) {
        throw new Error('Aucune exécution en erreur');
      }

      let successCount = 0;
      let failCount = 0;

      for (const exec of errorExecutions) {
        try {
          // Get the first node of the workflow
          const { data: firstNode, error: nodeError } = await supabase
            .from('email_workflow_nodes')
            .select('id')
            .eq('workflow_id', exec.workflow_id)
            .is('parent_node_id', null)
            .order('sort_order', { ascending: true })
            .limit(1)
            .single();

          if (nodeError) {
            failCount++;
            continue;
          }

          // Update execution to restart
          const { error: updateError } = await supabase
            .from('email_workflow_executions')
            .update({
              status: 'running',
              error_message: null,
              current_node_id: firstNode.id,
              next_execution_at: new Date().toISOString(),
            })
            .eq('id', exec.id);

          if (updateError) {
            failCount++;
            continue;
          }

          // Call the edge function
          await supabase.functions.invoke('execute-workflow-step', {
            body: { executionId: exec.id },
          });

          successCount++;
        } catch {
          failCount++;
        }
      }

      return { successCount, failCount, total: errorExecutions.length };
    },
    onSuccess: ({ successCount, failCount }) => {
      queryClient.invalidateQueries({ queryKey: ['workflow-executions'] });
      queryClient.invalidateQueries({ queryKey: ['workflow-execution-stats'] });
      if (failCount === 0) {
        toast.success(`${successCount} exécution${successCount > 1 ? 's' : ''} relancée${successCount > 1 ? 's' : ''}`);
      } else {
        toast.warning(`${successCount} relancée${successCount > 1 ? 's' : ''}, ${failCount} échouée${failCount > 1 ? 's' : ''}`);
      }
    },
    onError: (error: Error) => {
      console.error('Retry all error:', error);
      toast.error(error.message || 'Erreur lors de la relance');
    },
  });

  const handleCreate = () => {
    if (!newWorkflow.name.trim()) {
      toast.error('Le nom est requis');
      return;
    }
    createMutation.mutate(newWorkflow);
  };

  return (
    <AdminLayout title="Workflows Email" description="Automatisez vos séquences d'emails">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/admin/email-templates">
              <Button variant="outline" className="border-[hsl(220,20%,25%)]">
                <Mail className="h-4 w-4 mr-2" />
                Templates
              </Button>
            </Link>
            <Button 
              variant={showExecutions ? 'default' : 'outline'} 
              onClick={() => setShowExecutions(!showExecutions)}
              className={!showExecutions ? 'border-[hsl(220,20%,25%)]' : ''}
            >
              <Play className="h-4 w-4 mr-2" />
              Exécutions
              {(errorCount ?? 0) > 0 && (
                <Badge variant="destructive" className="ml-2">{errorCount}</Badge>
              )}
            </Button>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Créer un workflow
          </Button>
        </div>

        {/* Executions Panel */}
        {showExecutions && (
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Play className="h-5 w-5" />
                  Suivi des exécutions
                </CardTitle>
                <CardDescription>
                  {executions?.length || 0} exécution{(executions?.length || 0) > 1 ? 's' : ''} trouvée{(executions?.length || 0) > 1 ? 's' : ''}
                </CardDescription>
              </div>
              {stats && stats.errors > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="border-destructive/50 text-destructive hover:bg-destructive/10"
                  onClick={() => retryAllErrorsMutation.mutate()}
                  disabled={retryAllErrorsMutation.isPending}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${retryAllErrorsMutation.isPending ? 'animate-spin' : ''}`} />
                  {retryAllErrorsMutation.isPending ? 'Relance en cours...' : `Relancer les ${stats.errors} erreur${stats.errors > 1 ? 's' : ''}`}
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Stats */}
              {stats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="p-3 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)]">
                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Total
                    </div>
                    <div className="text-xl font-semibold">{stats.total}</div>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <div className="flex items-center gap-2 text-green-400 text-xs mb-1">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Taux de réussite
                    </div>
                    <div className="text-xl font-semibold text-green-400">{stats.successRate}%</div>
                    <div className="text-xs text-muted-foreground">{stats.completed} terminé{stats.completed > 1 ? 's' : ''}</div>
                  </div>
                  <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/30">
                    <div className="flex items-center gap-2 text-destructive text-xs mb-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Taux d'erreur
                    </div>
                    <div className="text-xl font-semibold text-destructive">{stats.errorRate}%</div>
                    <div className="text-xs text-muted-foreground">{stats.errors} erreur{stats.errors > 1 ? 's' : ''}</div>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg border border-primary/30">
                    <div className="flex items-center gap-2 text-primary text-xs mb-1">
                      <Play className="h-3.5 w-3.5" />
                      En cours
                    </div>
                    <div className="text-xl font-semibold text-primary">{stats.running + stats.waiting}</div>
                    <div className="text-xs text-muted-foreground">{stats.running} actif, {stats.waiting} en attente</div>
                  </div>
                  <div className="p-3 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)]">
                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                      <Clock className="h-3.5 w-3.5" />
                      Temps moyen
                    </div>
                    <div className="text-xl font-semibold">{stats.avgTimeStr}</div>
                  </div>
                </div>
              )}

              {/* Filters */}
              <div className="flex flex-wrap gap-3 p-3 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)]">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">Statut</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[130px] h-8 text-sm bg-[hsl(220,20%,12%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="running">En cours</SelectItem>
                      <SelectItem value="waiting">En attente</SelectItem>
                      <SelectItem value="completed">Terminé</SelectItem>
                      <SelectItem value="error">Erreur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">Workflow</Label>
                  <Select value={workflowFilter} onValueChange={setWorkflowFilter}>
                    <SelectTrigger className="w-[180px] h-8 text-sm bg-[hsl(220,20%,12%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les workflows</SelectItem>
                      {workflows?.map((w) => (
                        <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">Période</Label>
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger className="w-[130px] h-8 text-sm bg-[hsl(220,20%,12%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes</SelectItem>
                      <SelectItem value="today">Aujourd'hui</SelectItem>
                      <SelectItem value="week">7 derniers jours</SelectItem>
                      <SelectItem value="month">Ce mois</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {(statusFilter !== 'all' || workflowFilter !== 'all' || dateFilter !== 'all') && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => {
                      setStatusFilter('all');
                      setWorkflowFilter('all');
                      setDateFilter('all');
                    }}
                  >
                    Réinitialiser
                  </Button>
                )}
              </div>

              {executionsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : executions?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Aucune exécution trouvée</p>
              ) : (
                <div className="space-y-2">
                  {executions?.map((exec) => (
                    <div 
                      key={exec.id} 
                      className={`p-4 rounded-lg border ${
                        exec.status === 'error' 
                          ? 'bg-destructive/10 border-destructive/30' 
                          : exec.status === 'completed'
                          ? 'bg-green-500/10 border-green-500/30'
                          : 'bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge variant={
                            exec.status === 'error' ? 'destructive' :
                            exec.status === 'completed' ? 'default' :
                            exec.status === 'running' ? 'secondary' : 'outline'
                          }>
                            {exec.status === 'running' ? 'En cours' :
                             exec.status === 'waiting' ? 'En attente' :
                             exec.status === 'completed' ? 'Terminé' :
                             exec.status === 'error' ? 'Erreur' : exec.status}
                          </Badge>
                          <span className="font-medium text-foreground">
                            {exec.workflow?.name || 'Workflow supprimé'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          {exec.status === 'error' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-destructive/50 text-destructive hover:bg-destructive/10"
                              onClick={() => retryExecutionMutation.mutate(exec.id)}
                              disabled={retryExecutionMutation.isPending}
                            >
                              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${retryExecutionMutation.isPending ? 'animate-spin' : ''}`} />
                              Relancer
                            </Button>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {new Date(exec.started_at).toLocaleString('fr-FR')}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">
                          {exec.contact?.first_name} {exec.contact?.last_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {exec.contact?.email}
                        </span>
                      </div>
                      {exec.error_message && (
                        <div className="mt-2 p-2 bg-destructive/20 rounded text-sm text-destructive">
                          {exec.error_message}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Workflows list */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : workflows?.length === 0 ? (
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">Aucun workflow</h3>
              <p className="text-muted-foreground text-center mb-4">
                Créez votre premier workflow pour automatiser vos emails
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Créer un workflow
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {workflows?.map((workflow) => {
              const TriggerIcon = triggerIcons[workflow.trigger_type] || Mail;
              const activeContacts = executionCounts?.[workflow.id] || 0;
              
              return (
                <Card 
                  key={workflow.id} 
                  className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] hover:border-[hsl(220,20%,25%)] transition-colors"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                          workflow.is_active 
                            ? 'bg-primary/20 text-primary' 
                            : 'bg-muted/20 text-muted-foreground'
                        }`}>
                          <GitBranch className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="text-lg font-semibold text-foreground">
                              {workflow.name}
                            </h3>
                            <Badge variant={workflow.is_active ? 'default' : 'secondary'}>
                              {workflow.is_active ? 'Actif' : 'Inactif'}
                            </Badge>
                          </div>
                          {workflow.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {workflow.description}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <TriggerIcon className="h-3.5 w-3.5" />
                              {triggerLabels[workflow.trigger_type] || workflow.trigger_type}
                              {workflow.trigger_program && (
                                <span className="text-primary ml-1">
                                  ({programLabels[workflow.trigger_program] || workflow.trigger_program})
                                </span>
                              )}
                            </div>
                            {activeContacts > 0 && (
                              <div className="flex items-center gap-1.5 text-xs text-primary">
                                <Users className="h-3.5 w-3.5" />
                                {activeContacts} contact{activeContacts > 1 ? 's' : ''} en cours
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={workflow.is_active}
                          onCheckedChange={(checked) => 
                            toggleActiveMutation.mutate({ id: workflow.id, is_active: checked })
                          }
                        />
                        <Link to={`/admin/workflows/${workflow.id}`}>
                          <Button variant="outline" size="sm" className="border-[hsl(220,20%,25%)]">
                            <Edit className="h-4 w-4 mr-2" />
                            Éditer
                          </Button>
                        </Link>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            if (confirm('Supprimer ce workflow ?')) {
                              deleteMutation.mutate(workflow.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] text-foreground">
          <DialogHeader>
            <DialogTitle className="text-foreground">Créer un workflow</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Configurez les paramètres de base de votre workflow
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Nom du workflow</Label>
              <Input
                id="name"
                value={newWorkflow.name}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
                placeholder="Ex: Séquence brochure ECG"
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trigger" className="text-foreground">Point d'entrée</Label>
              <Select
                value={newWorkflow.trigger_type}
                onValueChange={(value) => setNewWorkflow({ ...newWorkflow, trigger_type: value, trigger_program: '' })}
              >
                <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="brochure">Demande de brochure</SelectItem>
                  <SelectItem value="jpo">Inscription JPO</SelectItem>
                  <SelectItem value="contact">Prise de contact</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(newWorkflow.trigger_type === 'brochure' || newWorkflow.trigger_type === 'contact') && (
              <div className="space-y-2">
                <Label htmlFor="trigger_program" className="text-foreground">Programme spécifique (optionnel)</Label>
                <Select
                  value={newWorkflow.trigger_program}
                  onValueChange={(value) => setNewWorkflow({ ...newWorkflow, trigger_program: value })}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue placeholder="Tous les programmes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les programmes</SelectItem>
                    <SelectItem value="prepa-ecg">Prépa ECG</SelectItem>
                    <SelectItem value="prepa-mpsi">Prépa MPSI</SelectItem>
                    <SelectItem value="school-talents">School Talents</SelectItem>
                    <SelectItem value="prepa-scientifique">Prépa Scientifique</SelectItem>
                    <SelectItem value="programme-officiel-mpsi">Programme MPSI</SelectItem>
                    <SelectItem value="programme-officiel-ecg">Programme ECG</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Laissez vide pour déclencher sur toutes les demandes de ce type
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground">Description (optionnel)</Label>
              <Textarea
                id="description"
                value={newWorkflow.description}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
                placeholder="Décrivez l'objectif de ce workflow..."
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)} className="border-[hsl(220,20%,25%)]">
              Annuler
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Création...' : 'Créer et éditer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminWorkflows;
