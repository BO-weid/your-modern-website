import { useState, useMemo, type ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Mail, 
  Eye, 
  MousePointer, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Send, 
  RefreshCw,
  Search,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  XCircle
} from 'lucide-react';

// Email status config
const statusConfig: Record<string, { icon: any; label: string; color: string }> = {
  sent: { icon: Send, label: 'Envoyé', color: 'text-blue-400 bg-blue-500/10' },
  delivered: { icon: CheckCircle, label: 'Délivré', color: 'text-green-400 bg-green-500/10' },
  opened: { icon: Eye, label: 'Ouvert', color: 'text-purple-400 bg-purple-500/10' },
  clicked: { icon: MousePointer, label: 'Cliqué', color: 'text-indigo-400 bg-indigo-500/10' },
  bounced: { icon: AlertTriangle, label: 'Rebondi', color: 'text-red-400 bg-red-500/10' },
  complained: { icon: XCircle, label: 'Plainte', color: 'text-orange-400 bg-orange-500/10' },
};

const emailTypeLabels: Record<string, string> = {
  brochure: 'Brochure',
  jpo: 'JPO',
  stage: 'Stage',
  candidature: 'Candidature',
  brochure_reminder: 'Relance Brochure',
  jpo_reminder: 'Relance JPO',
  stage_reminder: 'Relance Stage',
};

// When embedded (rendered as a tab inside the Marketing hub), skip the AdminLayout
// wrapper so we don't nest two layouts.
const EmailsContainer = ({ embedded, children }: { embedded: boolean; children: ReactNode }) =>
  embedded ? <>{children}</> : (
    <AdminLayout title="Suivi des Emails" description="Tracking et relances des emails envoyés">{children}</AdminLayout>
  );

const AdminEmails = ({ embedded = false }: { embedded?: boolean } = {}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [selectedEmailForReminder, setSelectedEmailForReminder] = useState<any>(null);
  const [reminderSubject, setReminderSubject] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  
  const queryClient = useQueryClient();
  
  // Fetch email events with contacts
  const { data: emailEvents, isLoading: loadingEmails, refetch: refetchEmails } = useQuery({
    queryKey: ['admin-email-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select(`
          *,
          contacts (
            id,
            first_name,
            last_name,
            email
          )
        `)
        .order('created_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
  });
  
  // Fetch email reminders
  const { data: reminders, isLoading: loadingReminders } = useQuery({
    queryKey: ['admin-email-reminders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_reminders')
        .select(`
          *,
          contacts (
            id,
            first_name,
            last_name,
            email
          )
        `)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
  
  // Stats calculations
  const stats = useMemo(() => {
    if (!emailEvents) return { total: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, openRate: 0, clickRate: 0 };
    
    const total = emailEvents.length;
    const delivered = emailEvents.filter(e => ['delivered', 'opened', 'clicked'].includes(e.status || '')).length;
    const opened = emailEvents.filter(e => e.opened_at).length;
    const clicked = emailEvents.filter(e => e.clicked_at).length;
    const bounced = emailEvents.filter(e => e.status === 'bounced').length;
    
    const openRate = delivered > 0 ? Math.round((opened / delivered) * 100) : 0;
    const clickRate = opened > 0 ? Math.round((clicked / opened) * 100) : 0;
    
    return { total, delivered, opened, clicked, bounced, openRate, clickRate };
  }, [emailEvents]);
  
  // Filtered emails
  const filteredEmails = useMemo(() => {
    if (!emailEvents) return [];
    
    return emailEvents.filter(email => {
      const matchesSearch = searchQuery === '' || 
        email.recipient_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (email.contacts as any)?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (email.contacts as any)?.last_name?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || email.status === statusFilter;
      const matchesType = typeFilter === 'all' || email.email_type === typeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [emailEvents, searchQuery, statusFilter, typeFilter]);
  
  // Manual reminder mutation
  const sendReminderMutation = useMutation({
    mutationFn: async ({ emailEventId, customSubject, customMessage }: { emailEventId: string; customSubject?: string; customMessage?: string }) => {
      const { data, error } = await supabase.functions.invoke('send-manual-reminder', {
        body: { emailEventId, customSubject, customMessage },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Relance envoyée avec succès');
      setReminderDialogOpen(false);
      setSelectedEmailForReminder(null);
      setReminderSubject('');
      setReminderMessage('');
      queryClient.invalidateQueries({ queryKey: ['admin-email-events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-email-reminders'] });
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  // Process auto reminders mutation
  const processRemindersMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('process-email-reminders', {
        body: { dryRun: false },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Relances traitées: ${data.sent} envoyées, ${data.skipped} ignorées`);
      queryClient.invalidateQueries({ queryKey: ['admin-email-events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-email-reminders'] });
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const openReminderDialog = (email: any) => {
    setSelectedEmailForReminder(email);
    setReminderSubject(`Relance : ${email.subject || 'Information WeiD'}`);
    setReminderMessage('');
    setReminderDialogOpen(true);
  };
  
  const handleSendReminder = () => {
    if (!selectedEmailForReminder) return;
    sendReminderMutation.mutate({
      emailEventId: selectedEmailForReminder.id,
      customSubject: reminderSubject || undefined,
      customMessage: reminderMessage || undefined,
    });
  };
  
  const getStatusBadge = (status: string | null) => {
    const config = statusConfig[status || 'sent'] || statusConfig.sent;
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={`${config.color} gap-1`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };
  
  return (
    <EmailsContainer embedded={embedded}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-serif text-foreground">Suivi des Emails</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetchEmails()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualiser
            </Button>
            <Button 
              onClick={() => processRemindersMutation.mutate()}
              disabled={processRemindersMutation.isPending}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              {processRemindersMutation.isPending ? 'Traitement...' : 'Lancer relances auto'}
            </Button>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.delivered}</p>
                  <p className="text-xs text-muted-foreground">Délivrés</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-purple-400" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.opened}</p>
                  <p className="text-xs text-muted-foreground">Ouverts</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <MousePointer className="h-5 w-5 text-indigo-400" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.clicked}</p>
                  <p className="text-xs text-muted-foreground">Cliqués</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-400" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.bounced}</p>
                  <p className="text-xs text-muted-foreground">Rebondis</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-400" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.openRate}%</p>
                  <p className="text-xs text-muted-foreground">Taux ouverture</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-cyan-400" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.clickRate}%</p>
                  <p className="text-xs text-muted-foreground">Taux clic</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Tabs defaultValue="emails" className="space-y-4">
          <TabsList className="bg-[hsl(220,20%,14%)]">
            <TabsTrigger value="emails">Tous les emails</TabsTrigger>
            <TabsTrigger value="reminders">Relances</TabsTrigger>
          </TabsList>
          
          <TabsContent value="emails" className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par email, nom ou sujet..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="sent">Envoyé</SelectItem>
                  <SelectItem value="delivered">Délivré</SelectItem>
                  <SelectItem value="opened">Ouvert</SelectItem>
                  <SelectItem value="clicked">Cliqué</SelectItem>
                  <SelectItem value="bounced">Rebondi</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="brochure">Brochure</SelectItem>
                  <SelectItem value="jpo">JPO</SelectItem>
                  <SelectItem value="stage">Stage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Emails Table */}
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
                      <TableHead className="text-muted-foreground">Destinataire</TableHead>
                      <TableHead className="text-muted-foreground">Type</TableHead>
                      <TableHead className="text-muted-foreground">Sujet</TableHead>
                      <TableHead className="text-muted-foreground">Statut</TableHead>
                      <TableHead className="text-muted-foreground">Ouvertures</TableHead>
                      <TableHead className="text-muted-foreground">Date</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingEmails ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          Chargement...
                        </TableCell>
                      </TableRow>
                    ) : filteredEmails.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          Aucun email trouvé
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEmails.map((email) => {
                        const contact = email.contacts as any;
                        return (
                          <TableRow key={email.id} className="border-[hsl(220,20%,18%)]">
                            <TableCell>
                              <div>
                                <p className="font-medium text-foreground">
                                  {contact?.first_name} {contact?.last_name}
                                </p>
                                <p className="text-xs text-muted-foreground">{email.recipient_email}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="bg-primary/10 text-primary">
                                {emailTypeLabels[email.email_type] || email.email_type}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate text-muted-foreground">
                              {email.subject}
                            </TableCell>
                            <TableCell>{getStatusBadge(email.status)}</TableCell>
                            <TableCell>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <div className="flex items-center gap-1">
                                      <Eye className="h-3 w-3 text-muted-foreground" />
                                      <span className="text-foreground">{email.open_count || 0}</span>
                                      {email.click_count > 0 && (
                                        <>
                                          <MousePointer className="h-3 w-3 text-muted-foreground ml-2" />
                                          <span className="text-foreground">{email.click_count}</span>
                                        </>
                                      )}
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <div className="text-sm">
                                      {email.opened_at && (
                                        <p>1ère ouverture: {format(new Date(email.opened_at), "d MMM yyyy HH:mm", { locale: fr })}</p>
                                      )}
                                      {email.last_opened_at && email.open_count > 1 && (
                                        <p>Dernière: {format(new Date(email.last_opened_at), "d MMM yyyy HH:mm", { locale: fr })}</p>
                                      )}
                                      {email.clicked_at && (
                                        <p>1er clic: {format(new Date(email.clicked_at), "d MMM yyyy HH:mm", { locale: fr })}</p>
                                      )}
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(email.sent_at || email.created_at), "d MMM yyyy", { locale: fr })}
                            </TableCell>
                            <TableCell>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => openReminderDialog(email)}
                                disabled={email.status === 'bounced'}
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="reminders" className="space-y-4">
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
              <CardHeader>
                <CardTitle className="text-foreground">Historique des relances</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
                      <TableHead className="text-muted-foreground">Contact</TableHead>
                      <TableHead className="text-muted-foreground">Type</TableHead>
                      <TableHead className="text-muted-foreground">Raison</TableHead>
                      <TableHead className="text-muted-foreground">Mode</TableHead>
                      <TableHead className="text-muted-foreground">Statut</TableHead>
                      <TableHead className="text-muted-foreground">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingReminders ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Chargement...
                        </TableCell>
                      </TableRow>
                    ) : !reminders || reminders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Aucune relance
                        </TableCell>
                      </TableRow>
                    ) : (
                      reminders.map((reminder) => {
                        const contact = reminder.contacts as any;
                        return (
                          <TableRow key={reminder.id} className="border-[hsl(220,20%,18%)]">
                            <TableCell>
                              <div>
                                <p className="font-medium text-foreground">
                                  {contact?.first_name} {contact?.last_name}
                                </p>
                                <p className="text-xs text-muted-foreground">{contact?.email}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="bg-primary/10 text-primary">
                                {emailTypeLabels[reminder.email_type] || reminder.email_type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {reminder.trigger_reason === 'no_open_48h' ? 'Non ouvert (48h)' : 
                               reminder.trigger_reason === 'manual_trigger' ? 'Manuel' : 
                               reminder.trigger_reason}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={
                                reminder.reminder_type === 'auto' 
                                  ? 'bg-blue-500/10 text-blue-400' 
                                  : 'bg-amber-500/10 text-amber-400'
                              }>
                                {reminder.reminder_type === 'auto' ? 'Auto' : 'Manuel'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={
                                reminder.status === 'sent' ? 'bg-green-500/10 text-green-400' :
                                reminder.status === 'failed' ? 'bg-red-500/10 text-red-400' :
                                'bg-yellow-500/10 text-yellow-400'
                              }>
                                {reminder.status === 'sent' ? 'Envoyé' :
                                 reminder.status === 'failed' ? 'Échoué' :
                                 reminder.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(reminder.sent_at || reminder.created_at), "d MMM yyyy HH:mm", { locale: fr })}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Manual Reminder Dialog */}
        <Dialog open={reminderDialogOpen} onOpenChange={setReminderDialogOpen}>
          <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <DialogHeader>
              <DialogTitle className="text-foreground">Envoyer une relance</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {selectedEmailForReminder && (
                <div className="p-3 rounded bg-[hsl(220,20%,14%)]">
                  <p className="text-sm text-muted-foreground">
                    Destinataire: <span className="text-foreground">{selectedEmailForReminder.recipient_email}</span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Email original: <span className="text-foreground">{selectedEmailForReminder.subject}</span>
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label>Sujet (optionnel)</Label>
                <Input 
                  value={reminderSubject}
                  onChange={(e) => setReminderSubject(e.target.value)}
                  placeholder="Sujet personnalisé..."
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
              <div className="space-y-2">
                <Label>Message personnalisé (optionnel)</Label>
                <Textarea 
                  value={reminderMessage}
                  onChange={(e) => setReminderMessage(e.target.value)}
                  placeholder="Laissez vide pour utiliser le message par défaut..."
                  rows={4}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setReminderDialogOpen(false)}>
                Annuler
              </Button>
              <Button 
                onClick={handleSendReminder}
                disabled={sendReminderMutation.isPending}
              >
                {sendReminderMutation.isPending ? 'Envoi...' : 'Envoyer la relance'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </EmailsContainer>
  );
};

export default AdminEmails;
