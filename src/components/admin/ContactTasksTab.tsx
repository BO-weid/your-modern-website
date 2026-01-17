import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, CheckSquare, Clock, AlertTriangle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ContactTasksTabProps {
  contactId: string;
}

const ContactTasksTab = ({ contactId }: ContactTasksTabProps) => {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', due_date: '', priority: 'medium' });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['contact-tasks', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_tasks')
        .select('*')
        .eq('contact_id', contactId)
        .order('due_date', { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });

  const createMutation = useMutation({
    mutationFn: async (task: typeof newTask) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('contact_tasks').insert({
        contact_id: contactId,
        title: task.title,
        description: task.description || null,
        due_date: task.due_date || null,
        priority: task.priority,
        created_by: user?.id,
        assigned_to: user?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-tasks', contactId] });
      setAddDialogOpen(false);
      setNewTask({ title: '', description: '', due_date: '', priority: 'medium' });
      toast({ title: 'Tâche créée' });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('contact_tasks')
        .update({ 
          status, 
          completed_at: status === 'completed' ? new Date().toISOString() : null 
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-tasks', contactId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('contact_tasks').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-tasks', contactId] });
      toast({ title: 'Tâche supprimée' });
    },
  });

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge className="bg-red-500/10 text-red-400 border-red-500/20"><AlertTriangle className="h-3 w-3 mr-1" />Haute</Badge>;
      case 'medium':
        return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">Moyenne</Badge>;
      case 'low':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">Basse</Badge>;
      default:
        return null;
    }
  };

  const pendingTasks = tasks?.filter(t => t.status !== 'completed' && t.status !== 'cancelled') || [];
  const completedTasks = tasks?.filter(t => t.status === 'completed') || [];

  return (
    <div className="space-y-4">
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une tâche
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle tâche</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Titre</Label>
              <Input
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Titre de la tâche"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Description..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Échéance</Label>
                <Input
                  type="datetime-local"
                  value={newTask.due_date}
                  onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Priorité</Label>
                <Select value={newTask.priority} onValueChange={(v) => setNewTask({ ...newTask, priority: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Basse</SelectItem>
                    <SelectItem value="medium">Moyenne</SelectItem>
                    <SelectItem value="high">Haute</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              onClick={() => createMutation.mutate(newTask)} 
              className="w-full"
              disabled={!newTask.title || createMutation.isPending}
            >
              Créer la tâche
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pending tasks */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase">À faire ({pendingTasks.length})</h4>
        {pendingTasks.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Aucune tâche en cours</p>
        ) : (
          pendingTasks.map(task => (
            <div 
              key={task.id} 
              className="p-3 rounded-lg bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)] transition-colors"
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={task.status === 'completed'}
                  onCheckedChange={(checked) => 
                    updateStatusMutation.mutate({ id: task.id, status: checked ? 'completed' : 'pending' })
                  }
                  className="mt-1"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-foreground text-sm">{task.title}</span>
                    {getPriorityBadge(task.priority)}
                  </div>
                  {task.description && (
                    <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    {task.due_date && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(task.due_date), "d MMM à HH:mm", { locale: fr })}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => deleteMutation.mutate(task.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Completed tasks */}
      {completedTasks.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-border">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase">Terminées ({completedTasks.length})</h4>
          {completedTasks.map(task => (
            <div 
              key={task.id} 
              className="p-3 rounded-lg bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,18%)] opacity-60"
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={true}
                  onCheckedChange={(checked) => 
                    updateStatusMutation.mutate({ id: task.id, status: checked ? 'completed' : 'pending' })
                  }
                  className="mt-1"
                />
                <div className="flex-1">
                  <span className="font-medium text-foreground text-sm line-through">{task.title}</span>
                  {task.completed_at && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Terminé le {format(new Date(task.completed_at), "d MMM à HH:mm", { locale: fr })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContactTasksTab;
