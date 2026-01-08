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
  Calendar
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
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const triggerLabels: Record<string, string> = {
  brochure: 'Demande de brochure',
  jpo: 'Inscription JPO',
};

const triggerIcons: Record<string, typeof Mail> = {
  brochure: Mail,
  jpo: Calendar,
};

const AdminWorkflows = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger_type: 'brochure',
  });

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
        .insert([workflow])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });
      toast.success('Workflow créé');
      setCreateDialogOpen(false);
      setNewWorkflow({ name: '', description: '', trigger_type: 'brochure' });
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
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Créer un workflow
          </Button>
        </div>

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
        <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <DialogHeader>
            <DialogTitle>Créer un workflow</DialogTitle>
            <DialogDescription>
              Configurez les paramètres de base de votre workflow
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom du workflow</Label>
              <Input
                id="name"
                value={newWorkflow.name}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
                placeholder="Ex: Séquence brochure ECG"
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trigger">Point d'entrée</Label>
              <Select
                value={newWorkflow.trigger_type}
                onValueChange={(value) => setNewWorkflow({ ...newWorkflow, trigger_type: value })}
              >
                <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="brochure">Demande de brochure</SelectItem>
                  <SelectItem value="jpo">Inscription JPO</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optionnel)</Label>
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
