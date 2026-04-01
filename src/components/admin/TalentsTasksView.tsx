import { useState, useMemo } from 'react';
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
import { Plus, Clock, AlertTriangle, Trash2, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface TalentsTasksViewProps {
  contactIds: string[];
  contacts: Array<{ id: string; first_name: string; last_name: string; email: string }>;
}

const TalentsTasksView = ({ contactIds, contacts }: TalentsTasksViewProps) => {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [newTask, setNewTask] = useState({ title: '', description: '', due_date: '', priority: 'medium', contact_id: '' });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['talents-tasks', contactIds],
    queryFn: async () => {
      if (contactIds.length === 0) return [];
      const { data, error } = await supabase
        .from('contact_tasks')
        .select('*')
        .in('contact_id', contactIds)
        .order('due_date', { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data;
    },
    enabled: contactIds.length > 0,
  });

  const contactMap = useMemo(() => {
    const map: Record<string, { first_name: string; last_name: string }> = {};
    contacts.forEach(c => { map[c.id] = c; });
    return map;
  }, [contacts]);

  const createMutation = useMutation({
    mutationFn: async (task: typeof newTask) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('contact_tasks').insert({
        contact_id: task.contact_id,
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
      queryClient.invalidateQueries({ queryKey: ['talents-tasks'] });
      setAddDialogOpen(false);
      setNewTask({ title: '', description: '', due_date: '', priority: 'medium', contact_id: '' });
      toast({ title: 'Tâche créée' });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('contact_tasks')
        .update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['talents-tasks'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('contact_tasks').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['talents-tasks'] });
      toast({ title: 'Tâche supprimée' });
    },
  });

  const filteredTasks = useMemo(() => {
    if (filterStatus === 'all') return tasks;
    if (filterStatus === 'pending') return tasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled');
    return tasks.filter(t => t.status === filterStatus);
  }, [tasks, filterStatus]);

  const pendingCount = tasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const overdueCount = tasks.filter(t => t.status !== 'completed' && t.due_date && new Date(t.due_date) < new Date()).length;

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return <Badge className="bg-red-500/10 text-red-400 border-red-500/20"><AlertTriangle className="h-3 w-3 mr-1" />Haute</Badge>;
      case 'medium': return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">Moyenne</Badge>;
      case 'low': return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">Basse</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-3">
          <p className="text-xs text-muted-foreground">En cours</p>
          <p className="text-xl font-bold text-foreground">{pendingCount}</p>
        </div>
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-3">
          <p className="text-xs text-muted-foreground">Terminées</p>
          <p className="text-xl font-bold text-foreground">{completedCount}</p>
        </div>
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-3">
          <p className="text-xs text-muted-foreground">En retard</p>
          <p className="text-xl font-bold text-red-400">{overdueCount}</p>
        </div>
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-3">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-xl font-bold text-foreground">{tasks.length}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 items-center">
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="border-[hsl(220,20%,20%)]">
              <Plus className="h-4 w-4 mr-2" /> Nouvelle tâche
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouvelle tâche</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Contact</Label>
                <Select value={newTask.contact_id} onValueChange={(v) => setNewTask({ ...newTask, contact_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner un contact" /></SelectTrigger>
                  <SelectContent className="max-h-60">
                    {contacts.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.first_name} {c.last_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Titre</Label>
                <Input value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="Titre de la tâche" />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} placeholder="Description..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Échéance</Label>
                  <Input type="datetime-local" value={newTask.due_date} onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })} />
                </div>
                <div>
                  <Label>Priorité</Label>
                  <Select value={newTask.priority} onValueChange={(v) => setNewTask({ ...newTask, priority: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Basse</SelectItem>
                      <SelectItem value="medium">Moyenne</SelectItem>
                      <SelectItem value="high">Haute</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={() => createMutation.mutate(newTask)} className="w-full" disabled={!newTask.title || !newTask.contact_id || createMutation.isPending}>
                Créer la tâche
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[160px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">En cours</SelectItem>
            <SelectItem value="completed">Terminées</SelectItem>
            <SelectItem value="all">Toutes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tasks list */}
      {isLoading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Chargement...</p>
      ) : filteredTasks.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">Aucune tâche</p>
      ) : (
        <div className="space-y-2">
          {filteredTasks.map(task => {
            const contact = contactMap[task.contact_id];
            const isOverdue = task.status !== 'completed' && task.due_date && new Date(task.due_date) < new Date();
            return (
              <div
                key={task.id}
                className={cn(
                  "p-3 rounded-lg border transition-colors",
                  task.status === 'completed'
                    ? "bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] opacity-60"
                    : isOverdue
                    ? "bg-red-500/5 border-red-500/20"
                    : "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)]"
                )}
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
                      <span className={cn("font-medium text-sm", task.status === 'completed' && "line-through text-muted-foreground")}>
                        {task.title}
                      </span>
                      {getPriorityBadge(task.priority || 'medium')}
                      {isOverdue && <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-[10px]">En retard</Badge>}
                    </div>
                    {task.description && <p className="text-xs text-muted-foreground mt-1">{task.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {contact && (
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {contact.first_name} {contact.last_name}
                        </span>
                      )}
                      {task.due_date && (
                        <span className={cn("flex items-center gap-1", isOverdue && "text-red-400")}>
                          <Clock className="h-3 w-3" />
                          {format(new Date(task.due_date), "d MMM à HH:mm", { locale: fr })}
                        </span>
                      )}
                      {task.status === 'completed' && task.completed_at && (
                        <span>Terminé le {format(new Date(task.completed_at), "d MMM", { locale: fr })}</span>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(task.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TalentsTasksView;
