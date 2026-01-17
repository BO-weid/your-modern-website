import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, isPast, isToday, isTomorrow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Bell, BellOff, Trash2, PhoneCall, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ContactRemindersTabProps {
  contactId: string;
}

const ContactRemindersTab = ({ contactId }: ContactRemindersTabProps) => {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newReminder, setNewReminder] = useState({ title: '', description: '', remind_at: '', reminder_type: 'manual' });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reminders, isLoading } = useQuery({
    queryKey: ['contact-reminders', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_reminders')
        .select('*')
        .eq('contact_id', contactId)
        .order('remind_at', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!contactId,
  });

  const createMutation = useMutation({
    mutationFn: async (reminder: typeof newReminder) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('contact_reminders').insert({
        contact_id: contactId,
        title: reminder.title,
        description: reminder.description || null,
        remind_at: reminder.remind_at,
        reminder_type: reminder.reminder_type,
        created_by: user?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-reminders', contactId] });
      setAddDialogOpen(false);
      setNewReminder({ title: '', description: '', remind_at: '', reminder_type: 'manual' });
      toast({ title: 'Rappel créé' });
    },
  });

  const dismissMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('contact_reminders')
        .update({ status: 'dismissed' })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-reminders', contactId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('contact_reminders').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-reminders', contactId] });
      toast({ title: 'Rappel supprimé' });
    },
  });

  const getReminderTypeIcon = (type: string) => {
    switch (type) {
      case 'callback':
        return <PhoneCall className="h-4 w-4" />;
      case 'follow_up':
        return <Calendar className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getTimeBadge = (date: Date) => {
    if (isPast(date)) {
      return <Badge className="bg-red-500/10 text-red-400 border-red-500/20">En retard</Badge>;
    }
    if (isToday(date)) {
      return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">Aujourd'hui</Badge>;
    }
    if (isTomorrow(date)) {
      return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">Demain</Badge>;
    }
    return null;
  };

  const pendingReminders = reminders?.filter(r => r.status === 'pending') || [];
  const dismissedReminders = reminders?.filter(r => r.status === 'dismissed') || [];

  return (
    <div className="space-y-4">
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un rappel
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau rappel</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Titre</Label>
              <Input
                value={newReminder.title}
                onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                placeholder="Rappeler pour..."
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newReminder.description}
                onChange={(e) => setNewReminder({ ...newReminder, description: e.target.value })}
                placeholder="Détails..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date et heure</Label>
                <Input
                  type="datetime-local"
                  value={newReminder.remind_at}
                  onChange={(e) => setNewReminder({ ...newReminder, remind_at: e.target.value })}
                />
              </div>
              <div>
                <Label>Type</Label>
                <Select value={newReminder.reminder_type} onValueChange={(v) => setNewReminder({ ...newReminder, reminder_type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manuel</SelectItem>
                    <SelectItem value="follow_up">Suivi</SelectItem>
                    <SelectItem value="callback">Rappeler</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              onClick={() => createMutation.mutate(newReminder)} 
              className="w-full"
              disabled={!newReminder.title || !newReminder.remind_at || createMutation.isPending}
            >
              Créer le rappel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pending reminders */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase">Rappels actifs ({pendingReminders.length})</h4>
        {pendingReminders.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Aucun rappel</p>
        ) : (
          pendingReminders.map(reminder => {
            const remindDate = new Date(reminder.remind_at);
            return (
              <div 
                key={reminder.id} 
                className={cn(
                  "p-3 rounded-lg border transition-colors",
                  isPast(remindDate) 
                    ? "bg-red-500/5 border-red-500/20" 
                    : "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)]"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center",
                    isPast(remindDate) ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"
                  )}>
                    {getReminderTypeIcon(reminder.reminder_type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground text-sm">{reminder.title}</span>
                      {getTimeBadge(remindDate)}
                    </div>
                    {reminder.description && (
                      <p className="text-xs text-muted-foreground mt-1">{reminder.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <span>{format(remindDate, "EEEE d MMM à HH:mm", { locale: fr })}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => dismissMutation.mutate(reminder.id)}
                      title="Ignorer"
                    >
                      <BellOff className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteMutation.mutate(reminder.id)}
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

      {/* Dismissed reminders */}
      {dismissedReminders.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-border">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase">Ignorés ({dismissedReminders.length})</h4>
          {dismissedReminders.slice(0, 3).map(reminder => (
            <div 
              key={reminder.id} 
              className="p-3 rounded-lg bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,18%)] opacity-60"
            >
              <div className="flex items-center gap-3">
                <BellOff className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground line-through">{reminder.title}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContactRemindersTab;
