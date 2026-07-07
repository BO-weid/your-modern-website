import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { 
  Phone, Mail, Search, PhoneCall, CheckCircle2, XCircle, Trash2,
  MessageSquare, UserCheck, Clock, CalendarDays, Users, GraduationCap, BookOpen, Send, Megaphone
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useContactProfile } from '@/hooks/useContactProfile';
import { useAuth } from '@/hooks/useAuth';
import CopyEmailsButton from '@/components/admin/CopyEmailsButton';
import { useEventDates } from '@/hooks/useEventDates';
import { format as formatDate } from 'date-fns';

// Helper to get the school year start date
const getSchoolYearStartDate = (): Date => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const septemberFirst = new Date(currentYear, 8, 1);
  if (now < septemberFirst) {
    return new Date(currentYear - 1, 8, 1);
  }
  return septemberFirst;
};

const schoolYearStart = getSchoolYearStartDate();

interface JPOConfirmationTableProps {
  onContactClick?: (contact: any) => void;
}

const JPOConfirmationTable = ({ onContactClick }: JPOConfirmationTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState<string>('all');
  const [filterConfirmation, setFilterConfirmation] = useState<'all' | 'participe' | 'ne_participe_pas' | 'pas_de_reponse' | 'non_defini'>('all');
  const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'jpo' | 'reunion' | 'assister_cours'>('all');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [confirmSendAll, setConfirmSendAll] = useState(false);
  const queryClient = useQueryClient();
  const { openContactProfile } = useContactProfile();
  const { user } = useAuth();
  
  // Dynamic event dates from database
  const { data: eventDates } = useEventDates();

  const handleContactClick = (contact: any) => {
    openContactProfile(contact);
    onContactClick?.(contact);
  };

  // Fetch ALL event registrations (JPO + Réunions d'information + Assister à un cours)
  const { data: allRegistrations, isLoading } = useQuery({
    queryKey: ['event-confirmations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          *,
          contact:contacts(*)
        `)
        .or('interaction_type.eq.jpo,interaction_type.eq.reunion_info,interaction_type.eq.assister_cours,event_type.ilike.%journée portes ouvertes%,event_type.ilike.%jpo%,event_type.ilike.%réunion%')
        .gte('created_at', schoolYearStart.toISOString())
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Determine event type for each registration
  const registrationsWithType = useMemo(() => {
    if (!allRegistrations) return [];
    
    return allRegistrations.map(reg => {
      const isAssisterCours = reg.interaction_type === 'assister_cours';
      const isReunion = 
        reg.interaction_type === 'reunion_info' || 
        (reg.event_type && reg.event_type.toLowerCase().includes('réunion'));
      
      let eventCategory = 'jpo';
      if (isAssisterCours) eventCategory = 'assister_cours';
      else if (isReunion) eventCategory = 'reunion';
      
      return {
        ...reg,
        eventCategory,
      };
    });
  }, [allRegistrations]);

  // Filter by event type (JPO vs Réunion vs Assister à un cours)
  const filteredByEventType = useMemo(() => {
    if (eventTypeFilter === 'all') return registrationsWithType;
    return registrationsWithType.filter(reg => reg.eventCategory === eventTypeFilter);
  }, [registrationsWithType, eventTypeFilter]);

  // Update confirmation mutation
  const updateConfirmationMutation = useMutation({
    mutationFn: async ({ 
      interactionId, 
      callConfirmed,
      callNotes,
      attended,
      noResponse
    }: { 
      interactionId: string; 
      callConfirmed?: boolean;
      callNotes?: string;
      attended?: boolean;
      noResponse?: boolean;
    }) => {
      const updateData: any = {};
      if (callConfirmed !== undefined) {
        updateData.call_confirmed = callConfirmed;
        if (callConfirmed) {
          updateData.call_confirmed_at = new Date().toISOString();
          updateData.attended = false;
          updateData.no_response = false;
        }
      }
      if (attended !== undefined) {
        updateData.attended = attended;
        if (attended) {
          updateData.call_confirmed = false;
          updateData.no_response = false;
        }
      }
      if (noResponse !== undefined) {
        updateData.no_response = noResponse;
        if (noResponse) {
          updateData.call_confirmed = false;
          updateData.attended = false;
        }
      }
      if (callNotes !== undefined) updateData.call_notes = callNotes;

      const { error } = await supabase
        .from('interactions')
        .update(updateData)
        .eq('id', interactionId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-confirmations'] });
      toast.success('Mise à jour effectuée');
    },
    onError: (error) => {
      console.error('Error updating confirmation:', error);
      toast.error('Erreur lors de la mise à jour');
    },
  });

  // Delete interaction mutation
  const deleteInteractionMutation = useMutation({
    mutationFn: async (interactionId: string) => {
      const { error } = await supabase
        .from('interactions')
        .delete()
        .eq('id', interactionId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-confirmations'] });
      toast.success('Inscription supprimée');
    },
    onError: (error) => {
      console.error('Error deleting interaction:', error);
      toast.error('Erreur lors de la suppression');
    },
  });

  // Send JPO reminder mutation
  const sendReminderMutation = useMutation({
    mutationFn: async (interactionId: string) => {
      const { data, error } = await supabase.functions.invoke('send-jpo-reminder', {
        body: { interactionId },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-confirmations'] });
      toast.success('Email de relance envoyé');
    },
    onError: (error: any) => {
      console.error('Error sending reminder:', error);
      toast.error(`Erreur : ${error?.message || 'envoi impossible'}`);
    },
  });

  // Send a grouped reminder (adaptive JPO/réunion email) to the registrations of a date that haven't responded yet
  const sendBulkReminderMutation = useMutation({
    mutationFn: async ({ eventDate, testEmail }: { eventDate: string; testEmail?: string }) => {
      const { data, error } = await supabase.functions.invoke('send-jpo-reminder-bulk', {
        body: testEmail ? { eventDate, testEmail } : { eventDate },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      if (data?.test) {
        toast.success(`Email test envoyé à ${data.testEmail}`);
      } else {
        queryClient.invalidateQueries({ queryKey: ['event-confirmations'] });
        toast.success(`Relance envoyée à ${data?.sent ?? 0} inscription(s)`);
        if (data?.failed?.length) toast.error(`${data.failed.length} échec(s) d'envoi`);
        setBulkOpen(false);
        setConfirmSendAll(false);
      }
    },
    onError: (error: any) => {
      console.error('Error sending bulk reminder:', error);
      toast.error(`Erreur : ${error?.message || 'envoi impossible'}`);
    },
  });

  const registrationsByDate = useMemo(() => {
    return filteredByEventType.reduce((acc, reg) => {
      const eventDate = reg.event_date?.split('T')[0];
      if (eventDate) {
        if (!acc[eventDate]) acc[eventDate] = [];
        acc[eventDate].push(reg);
      }
      return acc;
    }, {} as Record<string, any[]>);
  }, [filteredByEventType]);

  // Filter registrations
  const filteredRegistrations = useMemo(() => {
    return filteredByEventType.filter(reg => {
      const contact = reg.contact as any;
      const matchesSearch = 
        contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const eventDate = reg.event_date?.split('T')[0];
      const matchesDate = filterDate === 'all' || eventDate === filterDate;
      
      let matchesConfirmation = true;
      if (filterConfirmation === 'participe') matchesConfirmation = reg.call_confirmed === true;
      if (filterConfirmation === 'ne_participe_pas') matchesConfirmation = reg.attended === true;
      if (filterConfirmation === 'pas_de_reponse') matchesConfirmation = reg.no_response === true;
      if (filterConfirmation === 'non_defini') matchesConfirmation = !reg.call_confirmed && !reg.attended && !reg.no_response;
      
      return matchesSearch && matchesDate && matchesConfirmation;
    });
  }, [filteredByEventType, searchTerm, filterDate, filterConfirmation]);

  // Stats for current event type filter
  // Helper to extract nb participants from comments
  const getNbParticipants = (reg: any) => {
    const match = reg.comments?.match(/Nombre de personnes:\s*(\d+)/);
    return match ? parseInt(match[1]) : 1;
  };

  // Apply date filter to stats as well
  const filteredByEventTypeAndDate = useMemo(() => {
    if (filterDate === 'all') return filteredByEventType;
    return filteredByEventType.filter(r => r.event_date?.split('T')[0] === filterDate);
  }, [filteredByEventType, filterDate]);

  const stats = useMemo(() => ({
    total: filteredByEventTypeAndDate.reduce((sum, r) => sum + getNbParticipants(r), 0),
    participe: filteredByEventTypeAndDate.filter(r => r.call_confirmed).reduce((sum, r) => sum + getNbParticipants(r), 0),
    neParticipePas: filteredByEventTypeAndDate.filter(r => r.attended).reduce((sum, r) => sum + getNbParticipants(r), 0),
    pasDeReponse: filteredByEventTypeAndDate.filter(r => r.no_response).reduce((sum, r) => sum + getNbParticipants(r), 0),
    nonDefini: filteredByEventTypeAndDate.filter(r => !r.call_confirmed && !r.attended && !r.no_response).reduce((sum, r) => sum + getNbParticipants(r), 0),
    totalInscrits: filteredByEventTypeAndDate.length,
    jpoCount: registrationsWithType.filter(r => r.eventCategory === 'jpo').reduce((sum, r) => sum + getNbParticipants(r), 0),
    reunionCount: registrationsWithType.filter(r => r.eventCategory === 'reunion').reduce((sum, r) => sum + getNbParticipants(r), 0),
    assisterCoursCount: registrationsWithType.filter(r => r.eventCategory === 'assister_cours').reduce((sum, r) => sum + getNbParticipants(r), 0),
  }), [filteredByEventTypeAndDate, registrationsWithType]);

  // Dynamically compute stats by date
  const allEventDates = useMemo(() => {
    return eventDates?.all || [];
  }, [eventDates]);

  const statsByDate = useMemo(() => {
    return allEventDates.reduce((acc, date) => {
      const regs = registrationsByDate[date.date_evenement] || [];
      const totalParticipants = regs.reduce((sum, r) => sum + getNbParticipants(r), 0);
      const confirmedParticipants = regs.filter(r => r.call_confirmed).reduce((sum, r) => sum + getNbParticipants(r), 0);
      acc[date.date_evenement] = {
        total: totalParticipants,
        confirmed: confirmedParticipants,
        attended: regs.filter(r => r.attended).reduce((sum, r) => sum + getNbParticipants(r), 0),
        eventType: date.event_type,
        label: date.label,
      };
      return acc;
    }, {} as Record<string, { total: number; confirmed: number; attended: number; eventType: string; label: string }>);
  }, [allEventDates, registrationsByDate]);

  // Selected-date helpers for the grouped reminder send
  const selectedDateRegs = useMemo(
    () => (filterDate === 'all' ? [] : (registrationsByDate[filterDate] || [])),
    [filterDate, registrationsByDate]
  );
  // Non-répondants = ni confirmé (call_confirmed) ni décliné (attended)
  const nonResponderCount = useMemo(
    () => new Set(
      selectedDateRegs
        .filter((r: any) => r.contact?.email && !r.call_confirmed && !r.attended)
        .map((r: any) => r.contact.email.toLowerCase())
    ).size,
    [selectedDateRegs]
  );
  const selectedDateLabel = useMemo(
    () => allEventDates.find((d) => d.date_evenement === filterDate)?.label || filterDate,
    [allEventDates, filterDate]
  );

  return (
    <div className="space-y-4">
      {/* Event Type Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs value={eventTypeFilter} onValueChange={(v) => setEventTypeFilter(v as 'all' | 'jpo' | 'reunion' | 'assister_cours')}>
          <TabsList className="bg-[hsl(220,20%,14%)]">
            <TabsTrigger value="all" className="data-[state=active]:bg-primary">
              <CalendarDays className="h-4 w-4 mr-2" />
              Tous ({registrationsWithType.reduce((sum, r) => sum + getNbParticipants(r), 0)})
            </TabsTrigger>
            <TabsTrigger value="jpo" className="data-[state=active]:bg-orange-500">
              <Users className="h-4 w-4 mr-2" />
              JPO ({stats.jpoCount})
            </TabsTrigger>
            <TabsTrigger value="reunion" className="data-[state=active]:bg-blue-500">
              <CalendarDays className="h-4 w-4 mr-2" />
              Réunions info ({stats.reunionCount})
            </TabsTrigger>
            <TabsTrigger value="assister_cours" className="data-[state=active]:bg-purple-500">
              <GraduationCap className="h-4 w-4 mr-2" />
              Assister cours ({stats.assisterCoursCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          {filterDate !== 'all' && (
            <Dialog
              open={bulkOpen}
              onOpenChange={(o) => {
                setBulkOpen(o);
                if (o) setTestEmail((prev) => prev || user?.email || '');
                if (!o) setConfirmSendAll(false);
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 gap-2 border-orange-400/50 text-orange-300 hover:bg-orange-500/10">
                  <Megaphone className="h-4 w-4" />
                  Relance groupée
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Relance groupée</DialogTitle>
                  <DialogDescription>
                    Envoie l'email de relance (horaire et programme à jour, lus dans la base) aux inscriptions du <strong>{selectedDateLabel}</strong> qui <strong>n'ont pas encore répondu</strong>. Chaque destinataire reçoit ses propres boutons confirmer / décliner.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">1. Envoyer un test à toi d'abord</p>
                    <div className="flex gap-2">
                      <Input
                        type="email"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="ton.email@weid.education"
                        className="h-9"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!testEmail || sendBulkReminderMutation.isPending}
                        onClick={() => sendBulkReminderMutation.mutate({ eventDate: filterDate, testEmail })}
                      >
                        Tester
                      </Button>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">2. Relancer les non-répondants ({nonResponderCount})</p>
                    <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                      <Checkbox checked={confirmSendAll} onCheckedChange={(c) => setConfirmSendAll(c as boolean)} />
                      Je confirme la relance de {nonResponderCount} personne(s)
                    </label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setBulkOpen(false)}>Annuler</Button>
                  <Button
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                    disabled={!confirmSendAll || nonResponderCount === 0 || sendBulkReminderMutation.isPending}
                    onClick={() => sendBulkReminderMutation.mutate({ eventDate: filterDate })}
                  >
                    {sendBulkReminderMutation.isPending ? 'Envoi…' : `Relancer (${nonResponderCount})`}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
          <CopyEmailsButton emails={filteredRegistrations.map((r: any) => r.contact?.email)} />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total participants ({stats.totalInscrits} inscrits)</p>
          </CardContent>
        </Card>
        <Card className="bg-green-500/10 border-green-500/30">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-green-400">{stats.participe}</p>
            <p className="text-xs text-green-400/70">Participent</p>
          </CardContent>
        </Card>
        <Card className="bg-red-500/10 border-red-500/30">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-red-400">{stats.neParticipePas}</p>
            <p className="text-xs text-red-400/70">Ne participent pas</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-500/10 border-gray-500/30">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-gray-400">{stats.pasDeReponse}</p>
            <p className="text-xs text-gray-400/70">Pas de réponse</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-500/10 border-amber-500/30">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-amber-400">{stats.nonDefini}</p>
            <p className="text-xs text-amber-400/70">Non défini</p>
          </CardContent>
        </Card>
      </div>

      {/* Event Date Pills - now dynamic */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={filterDate === 'all' ? 'default' : 'outline'}
          onClick={() => setFilterDate('all')}
          className="h-8"
        >
          Toutes ({stats.total})
        </Button>
        {allEventDates
          .filter(date => eventTypeFilter === 'all' || date.event_type === (eventTypeFilter === 'reunion' ? 'reunion_info' : 'jpo'))
          .map(date => {
          const dateStats = statsByDate[date.date_evenement];
          const isJPO = date.event_type === 'jpo';
          return (
            <Button
              key={date.date_evenement}
              size="sm"
              variant={filterDate === date.date_evenement ? 'default' : 'outline'}
              onClick={() => setFilterDate(date.date_evenement)}
              className={cn("h-8", filterDate === date.date_evenement && (isJPO ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-500 hover:bg-blue-600'))}
            >
              <Badge variant="outline" className={cn("mr-2 text-[10px] px-1 py-0", isJPO ? "border-orange-400 text-orange-400" : "border-blue-400 text-blue-400")}>
                {isJPO ? 'JPO' : 'Réunion'}
              </Badge>
              {date.label} ({dateStats?.total || 0})
              {dateStats && dateStats.confirmed > 0 && (
                <Badge className="ml-2 bg-green-500/20 text-green-400 text-[10px]">
                  {dateStats.confirmed} ✓
                </Badge>
              )}
            </Button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>
        <div className="flex items-center gap-1 bg-[hsl(220,20%,14%)] p-1 rounded-lg">
          <Button
            size="sm"
            variant={filterConfirmation === 'all' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('all')}
            className="h-7 text-xs"
          >
            Tous
          </Button>
          <Button
            size="sm"
            variant={filterConfirmation === 'participe' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('participe')}
            className="h-7 text-xs"
          >
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Participe
          </Button>
          <Button
            size="sm"
            variant={filterConfirmation === 'ne_participe_pas' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('ne_participe_pas')}
            className="h-7 text-xs"
          >
            <XCircle className="h-3 w-3 mr-1" />
            Ne participe pas
          </Button>
          <Button
            size="sm"
            variant={filterConfirmation === 'pas_de_reponse' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('pas_de_reponse')}
            className="h-7 text-xs"
          >
            <Phone className="h-3 w-3 mr-1" />
            Pas de réponse
          </Button>
          <Button
            size="sm"
            variant={filterConfirmation === 'non_defini' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('non_defini')}
            className="h-7 text-xs"
          >
            <Clock className="h-3 w-3 mr-1" />
            Non défini
          </Button>
        </div>
        <div className="sm:ml-auto">
          <CopyEmailsButton emails={filteredRegistrations.map((r: any) => r.contact?.email)} />
        </div>
      </div>

      {/* Table */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                <TableHead className="text-muted-foreground">Contact</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Programme</TableHead>
                <TableHead className="text-muted-foreground text-center">Nb participants</TableHead>
                <TableHead className="text-muted-foreground text-center">Participe</TableHead>
                <TableHead className="text-muted-foreground text-center">Ne participe pas</TableHead>
                <TableHead className="text-muted-foreground text-center">Pas de réponse</TableHead>
                <TableHead className="text-muted-foreground">Notes</TableHead>
                <TableHead className="text-muted-foreground w-10">Relance</TableHead>
                <TableHead className="text-muted-foreground w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                   <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredRegistrations && filteredRegistrations.length > 0 ? (
                filteredRegistrations.map((reg: any) => {
                  const contact = reg.contact;
                  const eventDate = reg.event_date?.split('T')[0];
                  const dateInfo = allEventDates.find(d => d.date_evenement === eventDate);
                  const isJPO = reg.eventCategory === 'jpo';
                  
                  // Extract nombre_personnes from comments
                  const nbPersonnesMatch = reg.comments?.match(/Nombre de personnes:\s*(\d+)/);
                  const nbPersonnes = nbPersonnesMatch ? parseInt(nbPersonnesMatch[1]) : 1;

                  return (
                    <TableRow 
                      key={reg.id} 
                      className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,16%)]"
                    >
                      <TableCell 
                        className="cursor-pointer"
                        onClick={() => contact && handleContactClick(contact)}
                      >
                        <div>
                          <p className="font-medium text-foreground">
                            {contact?.first_name} {contact?.last_name}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <Mail className="h-3 w-3" />
                            <span className="truncate max-w-[200px]">{contact?.email}</span>
                          </div>
                          {contact?.phone && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Phone className="h-3 w-3" />
                              <a 
                                href={`tel:${contact.phone}`} 
                                className="hover:text-primary flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {contact.phone}
                                <PhoneCall className="h-3 w-3 text-green-400" />
                              </a>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-[10px]",
                            reg.eventCategory === 'jpo' 
                              ? "border-orange-400 text-orange-400 bg-orange-500/10" 
                              : reg.eventCategory === 'assister_cours'
                              ? "border-purple-400 text-purple-400 bg-purple-500/10"
                              : "border-blue-400 text-blue-400 bg-blue-500/10"
                          )}
                        >
                          {reg.eventCategory === 'jpo' ? 'JPO' : reg.eventCategory === 'assister_cours' ? 'Assister cours' : 'Réunion info'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {dateInfo?.label || eventDate || '—'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 text-xs bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] w-auto min-w-[100px] justify-start font-normal">
                              {reg.program ? reg.program.split(',').map((p: string) => {
                                const labels: Record<string, string> = { 'prepa-ecg': 'ECG', 'prepa-mpsi': 'MPSI', 'school-talents': 'ST' };
                                return labels[p.trim()] || p.trim();
                              }).join(', ') : '—'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-48 p-2" align="start">
                            {[
                              { value: 'prepa-ecg', label: 'Prépa ECG' },
                              { value: 'prepa-mpsi', label: 'Prépa MPSI' },
                              { value: 'school-talents', label: 'School Talents' },
                            ].map(opt => {
                              const currentPrograms = reg.program ? reg.program.split(',').map((s: string) => s.trim()) : [];
                              const isChecked = currentPrograms.includes(opt.value);
                              return (
                                <label key={opt.value} className="flex items-center gap-2 p-1.5 rounded hover:bg-accent cursor-pointer">
                                  <Checkbox
                                    checked={isChecked}
                                    onCheckedChange={async (checked) => {
                                      let newPrograms = [...currentPrograms];
                                      if (checked) {
                                        newPrograms.push(opt.value);
                                      } else {
                                        newPrograms = newPrograms.filter(p => p !== opt.value);
                                      }
                                      const newValue = newPrograms.length > 0 ? newPrograms.join(',') : null;
                                      const { error } = await supabase
                                        .from('interactions')
                                        .update({ program: newValue })
                                        .eq('id', reg.id);
                                      if (error) {
                                        toast.error('Erreur lors de la mise à jour');
                                      } else {
                                        queryClient.invalidateQueries({ queryKey: ['event-confirmations'] });
                                        toast.success('Programme mis à jour');
                                      }
                                    }}
                                  />
                                  <span className="text-sm">{opt.label}</span>
                                </label>
                              );
                            })}
                          </PopoverContent>
                        </Popover>
                      </TableCell>
                      <TableCell className="text-center">
                        <Input
                          type="number"
                          min={1}
                          defaultValue={nbPersonnes}
                          className="w-16 h-8 text-center bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] mx-auto"
                          onBlur={async (e) => {
                            const newTotal = Math.max(1, parseInt(e.target.value) || 1);
                            const newComments = `Nombre de personnes: ${newTotal}`;
                            if (reg.comments !== newComments) {
                              const { error } = await supabase
                                .from('interactions')
                                .update({ comments: newComments })
                                .eq('id', reg.id);
                              if (error) {
                                toast.error('Erreur lors de la mise à jour');
                              } else {
                                queryClient.invalidateQueries({ queryKey: ['event-confirmations'] });
                                toast.success('Nombre de participants mis à jour');
                              }
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={reg.call_confirmed || false}
                          onCheckedChange={(checked) => {
                            updateConfirmationMutation.mutate({
                              interactionId: reg.id,
                              callConfirmed: checked as boolean,
                            });
                          }}
                          className={cn(
                            "data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                          )}
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={reg.attended || false}
                          onCheckedChange={(checked) => {
                            updateConfirmationMutation.mutate({
                              interactionId: reg.id,
                              attended: checked as boolean,
                            });
                          }}
                          className={cn(
                            "data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500"
                          )}
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={reg.no_response || false}
                          onCheckedChange={(checked) => {
                            updateConfirmationMutation.mutate({
                              interactionId: reg.id,
                              noResponse: checked as boolean,
                            });
                          }}
                          className={cn(
                            "data-[state=checked]:bg-gray-500 data-[state=checked]:border-gray-500"
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className={cn(
                                "h-8 w-8",
                                reg.call_notes && "text-blue-400"
                              )}
                            >
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-80" align="end">
                            <div className="space-y-2">
                              <p className="text-sm font-medium">Notes d'appel</p>
                              <Textarea
                                placeholder="Ajouter des notes..."
                                defaultValue={reg.call_notes || ''}
                                className="min-h-[100px]"
                                onBlur={(e) => {
                                  if (e.target.value !== (reg.call_notes || '')) {
                                    updateConfirmationMutation.mutate({
                                      interactionId: reg.id,
                                      callNotes: e.target.value,
                                    });
                                  }
                                }}
                              />
                            </div>
                          </PopoverContent>
                        </Popover>
                      </TableCell>
                      <TableCell>
                        {(() => {
                          const eventDay = reg.event_date ? new Date(reg.event_date) : null;
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          if (eventDay) eventDay.setHours(0, 0, 0, 0);
                          const days = eventDay
                            ? Math.round((eventDay.getTime() - today.getTime()) / 86400000)
                            : null;
                          const isPast = days !== null && days < 0;
                          const hasEmail = !!contact?.email;
                          const disabled = !hasEmail || isPast || sendReminderMutation.isPending || !reg.event_date;
                          const tooltip = !hasEmail
                            ? 'Pas d\'email'
                            : isPast
                            ? 'Date passée'
                            : days === 0
                            ? 'Envoyer la relance (JPO aujourd\'hui)'
                            : days === 1
                            ? 'Envoyer la relance (J-1)'
                            : `Envoyer la relance (J-${days})`;
                          const alreadySent = !!reg.reminder_sent_at;
                          return (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  disabled={disabled}
                                  className={cn(
                                    'h-8 w-8',
                                    alreadySent ? 'text-amber-400 hover:text-amber-300' : 'text-muted-foreground hover:text-primary'
                                  )}
                                  title={tooltip}
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Envoyer la relance JPO ?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Un email sera envoyé à <strong>{contact?.first_name} {contact?.last_name}</strong> ({contact?.email})
                                    pour la JPO du {reg.event_date ? formatDate(new Date(reg.event_date), 'dd MMM yyyy', { locale: fr }) : '—'}.
                                    L'email contiendra deux boutons (confirmer / décliner) qui mettront à jour cette ligne automatiquement.
                                    {alreadySent && (
                                      <span className="block mt-2 text-amber-500">
                                        ⚠️ Une relance a déjà été envoyée le {formatDate(new Date(reg.reminder_sent_at), 'dd MMM yyyy à HH:mm', { locale: fr })}.
                                      </span>
                                    )}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => sendReminderMutation.mutate(reg.id)}
                                  >
                                    Envoyer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          );
                        })()}
                      </TableCell>
                      <TableCell>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-red-400">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Supprimer cette inscription ?</AlertDialogTitle>
                              <AlertDialogDescription>
                                L'inscription de {contact?.first_name} {contact?.last_name} sera définitivement supprimée.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteInteractionMutation.mutate(reg.id)}
                                className="bg-red-500 hover:bg-red-600"
                              >
                                Supprimer
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                    Aucune inscription aux événements
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default JPOConfirmationTable;
