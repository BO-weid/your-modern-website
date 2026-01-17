import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, isPast, isToday, isTomorrow, addHours } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Phone, Users, Video, Calendar, Mail, MoreHorizontal, CheckCircle, X, Trash2, MapPin, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ContactScheduledTabProps {
  contactId: string;
}

const activityTypeConfig = {
  appel: { icon: Phone, label: 'Appel', color: 'bg-green-500' },
  reunion: { icon: Users, label: 'Réunion', color: 'bg-purple-500' },
  visio: { icon: Video, label: 'Visio', color: 'bg-indigo-500' },
  rdv: { icon: Calendar, label: 'Rendez-vous', color: 'bg-teal-500' },
  email: { icon: Mail, label: 'Email', color: 'bg-cyan-500' },
  autre: { icon: MoreHorizontal, label: 'Autre', color: 'bg-gray-500' },
};

const ContactScheduledTab = ({ contactId }: ContactScheduledTabProps) => {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newActivity, setNewActivity] = useState({ 
    activity_type: 'appel', 
    title: '', 
    description: '', 
    scheduled_at: '', 
    duration_minutes: 30,
    location: '' 
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activities, isLoading } = useQuery({
    queryKey: ['contact-scheduled', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_scheduled_activities')
        .select('*')
        .eq('contact_id', contactId)
        .order('scheduled_at', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });

  const createMutation = useMutation({
    mutationFn: async (activity: typeof newActivity) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('contact_scheduled_activities').insert({
        contact_id: contactId,
        activity_type: activity.activity_type,
        title: activity.title,
        description: activity.description || null,
        scheduled_at: activity.scheduled_at,
        duration_minutes: activity.duration_minutes,
        location: activity.location || null,
        created_by: user?.id,
        assigned_to: user?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-scheduled', contactId] });
      setAddDialogOpen(false);
      setNewActivity({ activity_type: 'appel', title: '', description: '', scheduled_at: '', duration_minutes: 30, location: '' });
      toast({ title: 'Activité planifiée' });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('contact_scheduled_activities')
        .update({ 
          status, 
          completed_at: status === 'completed' ? new Date().toISOString() : null 
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-scheduled', contactId] });
      queryClient.invalidateQueries({ queryKey: ['timeline-interactions', contactId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('contact_scheduled_activities').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-scheduled', contactId] });
      toast({ title: 'Activité supprimée' });
    },
  });

  const getTimeBadge = (date: Date) => {
    if (isPast(date)) {
      return <Badge className="bg-red-500/10 text-red-400 border-red-500/20">Passé</Badge>;
    }
    if (isToday(date)) {
      return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">Aujourd'hui</Badge>;
    }
    if (isTomorrow(date)) {
      return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">Demain</Badge>;
    }
    return null;
  };

  const upcomingActivities = activities?.filter(a => a.status === 'scheduled') || [];
  const completedActivities = activities?.filter(a => a.status === 'completed') || [];

  return (
    <div className="space-y-4">
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Planifier une activité
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Planifier une activité</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Type d'activité</Label>
              <Select value={newActivity.activity_type} onValueChange={(v) => setNewActivity({ ...newActivity, activity_type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(activityTypeConfig).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Titre</Label>
              <Input
                value={newActivity.title}
                onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                placeholder="Titre de l'activité"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newActivity.description}
                onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                placeholder="Description..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date et heure</Label>
                <Input
                  type="datetime-local"
                  value={newActivity.scheduled_at}
                  onChange={(e) => setNewActivity({ ...newActivity, scheduled_at: e.target.value })}
                />
              </div>
              <div>
                <Label>Durée (min)</Label>
                <Select 
                  value={String(newActivity.duration_minutes)} 
                  onValueChange={(v) => setNewActivity({ ...newActivity, duration_minutes: parseInt(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 min</SelectItem>
                    <SelectItem value="30">30 min</SelectItem>
                    <SelectItem value="45">45 min</SelectItem>
                    <SelectItem value="60">1 heure</SelectItem>
                    <SelectItem value="90">1h30</SelectItem>
                    <SelectItem value="120">2 heures</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Lieu (optionnel)</Label>
              <Input
                value={newActivity.location}
                onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
                placeholder="Bureau, Zoom, etc."
              />
            </div>
            <Button 
              onClick={() => createMutation.mutate(newActivity)} 
              className="w-full"
              disabled={!newActivity.title || !newActivity.scheduled_at || createMutation.isPending}
            >
              Planifier
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Upcoming activities */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase">À venir ({upcomingActivities.length})</h4>
        {upcomingActivities.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Aucune activité planifiée</p>
        ) : (
          upcomingActivities.map(activity => {
            const scheduledDate = new Date(activity.scheduled_at);
            const config = activityTypeConfig[activity.activity_type as keyof typeof activityTypeConfig] || activityTypeConfig.autre;
            const Icon = config.icon;
            
            return (
              <div 
                key={activity.id} 
                className={cn(
                  "p-3 rounded-lg border transition-colors",
                  isPast(scheduledDate) 
                    ? "bg-red-500/5 border-red-500/20" 
                    : "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)]"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn("h-8 w-8 rounded-full flex items-center justify-center text-white", config.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground text-sm">{activity.title}</span>
                      <Badge variant="outline" className="text-[10px]">{config.label}</Badge>
                      {getTimeBadge(scheduledDate)}
                    </div>
                    {activity.description && (
                      <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(scheduledDate, "EEEE d MMM à HH:mm", { locale: fr })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {activity.duration_minutes} min
                      </span>
                      {activity.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {activity.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-green-400"
                      onClick={() => updateStatusMutation.mutate({ id: activity.id, status: 'completed' })}
                      title="Marquer comme terminé"
                    >
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-amber-400"
                      onClick={() => updateStatusMutation.mutate({ id: activity.id, status: 'cancelled' })}
                      title="Annuler"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteMutation.mutate(activity.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Completed activities */}
      {completedActivities.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-border">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase">Terminées ({completedActivities.length})</h4>
          {completedActivities.slice(0, 3).map(activity => {
            const config = activityTypeConfig[activity.activity_type as keyof typeof activityTypeConfig] || activityTypeConfig.autre;
            const Icon = config.icon;
            
            return (
              <div 
                key={activity.id} 
                className="p-3 rounded-lg bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,18%)] opacity-60"
              >
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="h-3 w-3 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm text-muted-foreground">{activity.title}</span>
                    {activity.completed_at && (
                      <p className="text-[10px] text-muted-foreground">
                        Terminé le {format(new Date(activity.completed_at), "d MMM à HH:mm", { locale: fr })}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContactScheduledTab;
