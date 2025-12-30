import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Search, Mail, Phone, Users, GraduationCap, BookOpen, CalendarCheck,
  Eye, LayoutGrid, List, DoorOpen, History, CalendarIcon, X
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import ContactProfileSheet from '@/components/admin/ContactProfileSheet';
import CRMKanbanView from '@/components/admin/CRMKanbanView';
import BrochureLeadsTable from '@/components/admin/BrochureLeadsTable';
import JPOConfirmationTable from '@/components/admin/JPOConfirmationTable';
import CandidatureSourceView from '@/components/admin/CandidatureSourceView';
import { toast } from 'sonner';
import { 
  STATUS_CONFIG, 
  getStatusConfig, 
  isValidStatus, 
  normalizeStatus,
  type ContactStatus 
} from '@/lib/contactStatus';

// Helper to get the school year start date (September 1st)
const getSchoolYearStartDate = (): Date => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const septemberFirst = new Date(currentYear, 8, 1); // September is month 8 (0-indexed)
  
  // If we're before September, the school year started last year
  if (now < septemberFirst) {
    return new Date(currentYear - 1, 8, 1);
  }
  return septemberFirst;
};

const schoolYearStart = getSchoolYearStartDate();

// Upcoming JPO dates - based on actual event dates
const upcomingJPODates = [
  { value: '2025-11-29', label: '29 novembre 2025', keywords: ['29 novembre', 'novembre 2025'] },
  { value: '2026-01-10', label: '10 janvier 2026', keywords: ['10 janvier', 'janvier 2026'] },
  { value: '2026-03-14', label: '14 mars 2026', keywords: ['14 mars', 'mars 2026'] },
  { value: '2026-05-30', label: '30 mai 2026', keywords: ['30 mai', 'mai 2026'] },
];

const AdminCRM = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [filterJpoDate, setFilterJpoDate] = useState<string>('all');
  
  const queryClient = useQueryClient();

  // Fetch all contacts with related data
  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ['crm-contacts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch candidatures
  const { data: candidatures } = useQuery({
    queryKey: ['crm-candidatures'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          *,
          contact:contacts(*)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch stage enrollments
  const { data: stageEnrollments } = useQuery({
    queryKey: ['crm-stage-enrollments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`
          *,
          contact:contacts(*),
          stage:stages(id, title, slug)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch JPO registrations - only from current school year
  const { data: jpoRegistrations } = useQuery({
    queryKey: ['crm-jpo-registrations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          *,
          contact:contacts(*)
        `)
        .or('interaction_type.eq.jpo,event_type.ilike.%journée portes ouvertes%,event_type.ilike.%jpo%')
        .gte('created_at', schoolYearStart.toISOString())
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Group JPO registrations by date based on event_date field (ISO format)
  const jpoByDate = useMemo(() => {
    if (!jpoRegistrations) return { all: [], byDate: {} as Record<string, any[]> };
    
    const byDate: Record<string, any[]> = {};
    upcomingJPODates.forEach(d => { byDate[d.value] = []; });
    
    jpoRegistrations.forEach(reg => {
      // First, check event_date field (ISO format: 2026-01-10)
      if (reg.event_date) {
        const eventDateStr = reg.event_date.split('T')[0]; // Get YYYY-MM-DD part
        if (byDate[eventDateStr]) {
          byDate[eventDateStr].push(reg);
          return;
        }
      }
      
      // Fallback: check needs_expressed field for legacy data
      const needsLower = (reg.needs_expressed || '').toLowerCase();
      for (const jpoDate of upcomingJPODates) {
        const matches = jpoDate.keywords.some(kw => needsLower.includes(kw.toLowerCase()));
        if (matches) {
          byDate[jpoDate.value].push(reg);
          return;
        }
      }
      // If no specific date is found, it won't be counted in any specific date
    });
    
    return { all: jpoRegistrations, byDate };
  }, [jpoRegistrations]);

  // Filtered JPO registrations based on selected date filter
  const filteredJpoRegistrations = useMemo(() => {
    if (filterJpoDate === 'all') return jpoByDate.all;
    return jpoByDate.byDate[filterJpoDate] || [];
  }, [jpoByDate, filterJpoDate]);

  

  // Split contacts between current school year and previous years
  const { currentYearContacts, previousYearContacts } = useMemo(() => {
    const current: typeof contacts = [];
    const previous: typeof contacts = [];
    
    if (!contacts) return { currentYearContacts: current, previousYearContacts: previous };
    
    contacts.forEach(contact => {
      // Use first_interaction_at if available, otherwise use created_at
      const contactDate = contact.first_interaction_at 
        ? new Date(contact.first_interaction_at)
        : new Date(contact.created_at);
      
      if (contactDate >= schoolYearStart) {
        current.push(contact);
      } else {
        previous.push(contact);
      }
    });
    
    return { currentYearContacts: current, previousYearContacts: previous };
  }, [contacts]);

  // Filter contacts (current year only by default)
  const filteredContacts = useMemo(() => {
    return currentYearContacts.filter(contact => {
      const matchesSearch = 
        contact.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchTerm.toLowerCase());
      // Normalize status for filtering
      const normalizedContactStatus = normalizeStatus(contact.status);
      const matchesStatus = filterStatus === 'all' || normalizedContactStatus === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [currentYearContacts, searchTerm, filterStatus]);

  // Filter previous year contacts with date range
  const filteredPreviousYearContacts = useMemo(() => {
    return previousYearContacts.filter(contact => {
      const matchesSearch = 
        contact.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchTerm.toLowerCase());
      // Normalize status for filtering
      const normalizedContactStatus = normalizeStatus(contact.status);
      const matchesStatus = filterStatus === 'all' || normalizedContactStatus === filterStatus;
      
      // Date range filter
      const contactDate = contact.first_interaction_at 
        ? new Date(contact.first_interaction_at)
        : new Date(contact.created_at);
      
      const matchesDateFrom = !dateFrom || contactDate >= dateFrom;
      const matchesDateTo = !dateTo || contactDate <= new Date(dateTo.getTime() + 24 * 60 * 60 * 1000 - 1); // End of day
      
      return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
    });
  }, [previousYearContacts, searchTerm, filterStatus, dateFrom, dateTo]);


  // Update contact status mutation with activity logging
  const updateStatusMutation = useMutation({
    mutationFn: async ({ contactId, newStatus, oldStatus }: { contactId: string; newStatus: ContactStatus; oldStatus?: string }) => {
      // Validate status before sending to DB
      if (!isValidStatus(newStatus)) {
        throw new Error(`Statut invalide: ${newStatus}`);
      }
      
      const { data, error } = await supabase
        .from('contacts')
        .update({ status: newStatus })
        .eq('id', contactId)
        .select('id')
        .limit(1);

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Mise à jour refusée (droits) ou contact introuvable");
      }
      
      // Log the status change in activity log
      const { error: logError } = await supabase
        .from('contact_activity_logs')
        .insert({
          contact_id: contactId,
          action_type: 'status_change',
          old_value: oldStatus || null,
          new_value: newStatus,
        });
      
      if (logError) {
        console.error('[CRM] Failed to log activity:', logError);
        // Don't throw - the main update succeeded
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['contact-activity-logs'] });
      toast.success('Statut mis à jour');
    },
    onError: (error) => {
      // Affiche la vraie cause (RLS / auth / etc.)
      console.error('[CRM] update contact status failed', error);
      const message =
        typeof error === 'object' && error && 'message' in error
          ? String((error as any).message)
          : 'Erreur inconnue';
      toast.error(`Erreur lors de la mise à jour : ${message}`);
    },
  });

  const handleStatusChange = (contactId: string, newStatus: ContactStatus, oldStatus?: string) => {
    updateStatusMutation.mutate({ contactId, newStatus, oldStatus });
  };

  const getStatusColor = (status: string) => getStatusConfig(status).badgeClass;

  const getStatusLabel = (status: string) => getStatusConfig(status).label;

  const handleOpenProfile = (contact: any) => {
    setSelectedContact(contact);
    setProfileOpen(true);
  };

  // Stats (current year only)
  const stats = {
    total: currentYearContacts?.length || 0,
    previousYear: previousYearContacts?.length || 0,
    candidatures: candidatures?.length || 0,
    stageEnrollments: stageEnrollments?.length || 0,
    jpo: jpoByDate.all?.length || 0,
    jpoByDate: upcomingJPODates.reduce((acc, d) => {
      acc[d.value] = jpoByDate.byDate[d.value]?.length || 0;
      return acc;
    }, {} as Record<string, number>),
  };

  const ContactRow = ({ contact }: { contact: any }) => (
    <div 
      className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
      onClick={() => handleOpenProfile(contact)}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <h3 className="font-medium text-foreground">{contact.first_name} {contact.last_name}</h3>
          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(contact.status)}`}>
            {getStatusLabel(contact.status)}
          </span>
        </div>
        <div className="flex items-center gap-4 mt-1">
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Mail className="h-3 w-3" /> {contact.email}
          </span>
          {contact.phone && (
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Phone className="h-3 w-3" /> {contact.phone}
            </span>
          )}
        </div>
        
        {/* Programs interested & Stage interests */}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          {contact.programs_interested && contact.programs_interested.length > 0 && (
            <div className="flex items-center gap-1">
              <GraduationCap className="h-3 w-3 text-purple-400" />
              {contact.programs_interested.map((program: string, idx: number) => (
                <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0 border-purple-500/30 text-purple-400">
                  {program}
                </Badge>
              ))}
            </div>
          )}
          
          
          {contact.classe && (
            <span className="text-xs text-muted-foreground">{contact.classe}</span>
          )}
        </div>
      </div>
      <Button size="icon" variant="ghost">
        <Eye className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <AdminLayout title="CRM" description="Gestion centralisée des contacts">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Contacts</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.candidatures}</p>
              <p className="text-xs text-muted-foreground">Candidatures</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <CalendarCheck className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.stageEnrollments}</p>
              <p className="text-xs text-muted-foreground">Inscrits stages</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <DoorOpen className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.jpo}</p>
              <p className="text-xs text-muted-foreground">JPO</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="brochures" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <TabsList className="bg-[hsl(220,20%,14%)] p-1 flex-wrap">
            <TabsTrigger value="brochures" className="data-[state=active]:bg-primary">
              <BookOpen className="h-4 w-4 mr-2" />
              Brochures
            </TabsTrigger>
            <TabsTrigger value="jpo" className="data-[state=active]:bg-primary">
              <DoorOpen className="h-4 w-4 mr-2" />
              JPO
            </TabsTrigger>
            <TabsTrigger value="candidatures" className="data-[state=active]:bg-primary">
              <GraduationCap className="h-4 w-4 mr-2" />
              Candidatures
            </TabsTrigger>
            <TabsTrigger value="tous" className="data-[state=active]:bg-primary">
              <Users className="h-4 w-4 mr-2" />
              Tous ({stats.total})
            </TabsTrigger>
            <TabsTrigger value="inscriptions" className="data-[state=active]:bg-primary">
              <CalendarCheck className="h-4 w-4 mr-2" />
              Stages ({stats.stageEnrollments})
            </TabsTrigger>
            <TabsTrigger value="annee_precedente" className="data-[state=active]:bg-gray-600">
              <History className="h-4 w-4 mr-2" />
              Année préc. ({stats.previousYear})
            </TabsTrigger>
          </TabsList>

          {/* View mode toggle */}
          <div className="flex items-center gap-1 bg-[hsl(220,20%,14%)] p-1 rounded-lg">
            <Button
              size="sm"
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              onClick={() => setViewMode('list')}
              className="h-8 px-3"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'kanban' ? 'default' : 'ghost'}
              onClick={() => setViewMode('kanban')}
              className="h-8 px-3"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Brochures - Priority Sales Tab */}
        <TabsContent value="brochures">
          <BrochureLeadsTable onContactClick={handleOpenProfile} />
        </TabsContent>

        {/* JPO with Call Confirmation */}
        <TabsContent value="jpo">
          <JPOConfirmationTable onContactClick={handleOpenProfile} />
        </TabsContent>

        {/* Candidatures with Source Attribution */}
        <TabsContent value="candidatures">
          <CandidatureSourceView onContactClick={handleOpenProfile} />
        </TabsContent>

        {/* Tous les contacts */}
        <TabsContent value="tous">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {STATUS_CONFIG.map(status => (
                  <SelectItem key={status.id} value={status.id}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {viewMode === 'kanban' ? (
            <CRMKanbanView 
              contacts={filteredContacts}
              onContactClick={handleOpenProfile}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
              <CardContent className="p-0">
                {contactsLoading ? (
                  <div className="p-8 text-center text-muted-foreground">Chargement...</div>
                ) : filteredContacts.length > 0 ? (
                  <div className="divide-y divide-[hsl(220,20%,20%)]">
                    {filteredContacts.map((contact: any) => (
                      <ContactRow key={contact.id} contact={contact} />
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">Aucun contact</div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* JPO */}
        <TabsContent value="jpo">
          {/* JPO Date Filter */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Button
              size="sm"
              variant={filterJpoDate === 'all' ? 'default' : 'outline'}
              onClick={() => setFilterJpoDate('all')}
              className="h-8"
            >
              Toutes ({stats.jpo})
            </Button>
            {upcomingJPODates.map(date => (
              <Button
                key={date.value}
                size="sm"
                variant={filterJpoDate === date.value ? 'default' : 'outline'}
                onClick={() => setFilterJpoDate(date.value)}
                className="h-8"
              >
                {date.label} ({stats.jpoByDate[date.value as keyof typeof stats.jpoByDate] || 0})
              </Button>
            ))}
          </div>

          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {filteredJpoRegistrations && filteredJpoRegistrations.length > 0 ? (
                <div className="divide-y divide-[hsl(220,20%,20%)]">
                  {filteredJpoRegistrations.map((registration: any) => (
                    <div 
                      key={registration.id} 
                      className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                      onClick={() => registration.contact && handleOpenProfile(registration.contact)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-foreground">
                            {registration.contact?.first_name} {registration.contact?.last_name}
                          </h3>
                          {registration.contact?.status && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(registration.contact.status)}`}>
                              {getStatusLabel(registration.contact.status)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {registration.contact?.email}
                          </span>
                          {registration.contact?.phone && (
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3 w-3" /> {registration.contact?.phone}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          {registration.event_date && (
                            <Badge variant="outline" className="text-xs">
                              {format(new Date(registration.event_date), "d MMM yyyy", { locale: fr })}
                            </Badge>
                          )}
                          {registration.program && (
                            <Badge variant="secondary" className="text-xs">
                              {registration.program}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  {filterJpoDate === 'all' 
                    ? "Aucune inscription JPO cette année" 
                    : `Aucune inscription pour la JPO du ${upcomingJPODates.find(d => d.value === filterJpoDate)?.label}`
                  }
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Candidatures */}
        <TabsContent value="candidatures">
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {candidatures && candidatures.length > 0 ? (
                <div className="divide-y divide-[hsl(220,20%,20%)]">
                  {candidatures.map((candidature: any) => (
                    <div 
                      key={candidature.id} 
                      className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                      onClick={() => candidature.contact && handleOpenProfile(candidature.contact)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-foreground">
                            {candidature.contact?.first_name} {candidature.contact?.last_name}
                          </h3>
                          {candidature.contact?.status && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(candidature.contact.status)}`}>
                              {getStatusLabel(candidature.contact.status)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-muted-foreground">
                            {candidature.program}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(candidature.created_at), "d MMM yyyy", { locale: fr })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline">{candidature.status}</Badge>
                          {candidature.niveau && (
                            <span className="text-xs text-muted-foreground">{candidature.niveau}</span>
                          )}
                        </div>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">Aucune candidature</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inscriptions stages */}
        <TabsContent value="inscriptions">
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {stageEnrollments && stageEnrollments.length > 0 ? (
                <div className="divide-y divide-[hsl(220,20%,20%)]">
                  {stageEnrollments.map((enrollment: any) => (
                    <div 
                      key={enrollment.id} 
                      className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                      onClick={() => enrollment.contact && handleOpenProfile(enrollment.contact)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-foreground">
                            {enrollment.contact?.first_name} {enrollment.contact?.last_name}
                          </h3>
                          {enrollment.contact?.status && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(enrollment.contact.status)}`}>
                              {getStatusLabel(enrollment.contact.status)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-muted-foreground">
                            {enrollment.stage?.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(enrollment.created_at), "d MMM yyyy", { locale: fr })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge 
                            variant="outline" 
                            className={enrollment.payment_status === 'paid' 
                              ? 'bg-green-500/10 text-green-400 border-green-500/30' 
                              : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                            }
                          >
                            {enrollment.payment_status === 'paid' ? 'Payé' : 'En attente'}
                          </Badge>
                          {enrollment.amount_paid_cents && (
                            <span className="text-sm text-foreground">
                              {(enrollment.amount_paid_cents / 100).toFixed(0)}€
                            </span>
                          )}
                        </div>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">Aucune inscription</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Année Précédente */}
        <TabsContent value="annee_precedente">
          <div className="mb-4">
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-4">
              <p className="text-sm text-amber-400">
                Ces contacts ont été enregistrés avant le 1er septembre {schoolYearStart.getFullYear()} et ne sont pas comptabilisés dans les statistiques principales.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 flex-wrap">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full sm:w-40 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  {STATUS_CONFIG.map(status => (
                    <SelectItem key={status.id} value={status.id}>{status.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {/* Date range filter */}
              <div className="flex items-center gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-[140px] justify-start text-left font-normal bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]",
                        !dateFrom && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateFrom ? format(dateFrom, "dd/MM/yyyy") : "Du"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateFrom}
                      onSelect={setDateFrom}
                      initialFocus
                      locale={fr}
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-[140px] justify-start text-left font-normal bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]",
                        !dateTo && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateTo ? format(dateTo, "dd/MM/yyyy") : "Au"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateTo}
                      onSelect={setDateTo}
                      initialFocus
                      locale={fr}
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
                
                {(dateFrom || dateTo) && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setDateFrom(undefined);
                      setDateTo(undefined);
                    }}
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {contactsLoading ? (
                <div className="p-8 text-center text-muted-foreground">Chargement...</div>
              ) : filteredPreviousYearContacts.length > 0 ? (
                <div className="divide-y divide-[hsl(220,20%,20%)]">
                  {filteredPreviousYearContacts.map((contact: any) => (
                    <ContactRow key={contact.id} contact={contact} />
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">Aucun contact de l'année précédente</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ContactProfileSheet 
        contact={selectedContact} 
        open={profileOpen} 
        onOpenChange={setProfileOpen} 
      />
    </AdminLayout>
  );
};

export default AdminCRM;
