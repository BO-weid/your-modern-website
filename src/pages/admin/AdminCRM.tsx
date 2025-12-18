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
  Search, Mail, Phone, Users, GraduationCap, CalendarDays, BookOpen, 
  Flame, Thermometer, Snowflake, Eye, LayoutGrid, List, DoorOpen, History, CalendarIcon, X
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import ContactProfileSheet from '@/components/admin/ContactProfileSheet';
import { InterestLevelBadge } from '@/components/admin/ContactStageInterestManager';
import { useAllStageInterests, InterestLevel } from '@/hooks/useContactStageInterests';
import { useStages } from '@/hooks/useStages';
import CRMKanbanView from '@/components/admin/CRMKanbanView';
import { toast } from 'sonner';

const statusOptions = [
  { value: 'nouveau', label: 'Nouveau', color: 'bg-green-500/10 text-green-400' },
  { value: 'new', label: 'Nouveau', color: 'bg-green-500/10 text-green-400' },
  { value: 'a_contacter', label: 'À contacter', color: 'bg-blue-500/10 text-blue-400' },
  { value: 'contacte', label: 'Contacté', color: 'bg-purple-500/10 text-purple-400' },
  { value: 'froid', label: 'Froid', color: 'bg-gray-500/10 text-gray-400' },
  { value: 'tiede', label: 'Tiède', color: 'bg-yellow-500/10 text-yellow-400' },
  { value: 'candidature', label: 'Candidature', color: 'bg-orange-500/10 text-orange-400' },
  { value: 'inscription', label: 'Inscrit', color: 'bg-emerald-500/10 text-emerald-400' },
];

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

// Upcoming JPO dates for 2026
const upcomingJPODates = [
  { value: '2026-01-10', label: '10 janvier 2026' },
  { value: '2026-03-14', label: '14 mars 2026' },
  { value: '2026-05-30', label: '30 mai 2026' },
];

const AdminCRM = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterStage, setFilterStage] = useState<string>('all');
  const [filterInterestLevel, setFilterInterestLevel] = useState<string>('all');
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

  // Group JPO registrations by date
  const jpoByDate = useMemo(() => {
    if (!jpoRegistrations) return { all: [], byDate: {} as Record<string, any[]> };
    
    const byDate: Record<string, any[]> = {};
    upcomingJPODates.forEach(d => { byDate[d.value] = []; });
    
    jpoRegistrations.forEach(reg => {
      // Check if event_date matches one of the upcoming dates
      if (reg.event_date) {
        const eventDateStr = reg.event_date.split('T')[0];
        if (byDate[eventDateStr]) {
          byDate[eventDateStr].push(reg);
          return;
        }
      }
      // For imported data, try to infer from needs_expressed or comments
      const needsLower = (reg.needs_expressed || '').toLowerCase();
      const commentsLower = (reg.comments || '').toLowerCase();
      
      if (needsLower.includes('janvier') || needsLower.includes('10 janvier') || 
          commentsLower.includes('janvier') || commentsLower.includes('10 janvier')) {
        byDate['2026-01-10'].push(reg);
      } else if (needsLower.includes('mars') || needsLower.includes('14 mars') ||
                 commentsLower.includes('mars') || commentsLower.includes('14 mars')) {
        byDate['2026-03-14'].push(reg);
      } else if (needsLower.includes('mai') || needsLower.includes('30 mai') ||
                 commentsLower.includes('mai') || commentsLower.includes('30 mai')) {
        byDate['2026-05-30'].push(reg);
      }
      // If no specific date is found, registration is counted in "all" but not in specific dates
    });
    
    return { all: jpoRegistrations, byDate };
  }, [jpoRegistrations]);

  // Filtered JPO registrations based on selected date filter
  const filteredJpoRegistrations = useMemo(() => {
    if (filterJpoDate === 'all') return jpoByDate.all;
    return jpoByDate.byDate[filterJpoDate] || [];
  }, [jpoByDate, filterJpoDate]);

  const { data: stageInterests } = useAllStageInterests();
  const { data: stages } = useStages();

  // Create a map of stage interests by contact_id
  const stageInterestsByContact = useMemo(() => {
    const map = new Map<string, Array<{ stage_title: string; interest_level: string }>>();
    stageInterests?.forEach(interest => {
      if (!map.has(interest.contact_id)) {
        map.set(interest.contact_id, []);
      }
      map.get(interest.contact_id)?.push({
        stage_title: interest.stage?.title || '',
        interest_level: interest.interest_level,
      });
    });
    return map;
  }, [stageInterests]);

  // Enrich contacts with stage interests
  const enrichedContacts = useMemo(() => {
    return contacts?.map(contact => ({
      ...contact,
      stageInterests: stageInterestsByContact.get(contact.id) || [],
    })) || [];
  }, [contacts, stageInterestsByContact]);

  // Split contacts between current school year and previous years
  const { currentYearContacts, previousYearContacts } = useMemo(() => {
    const current: typeof enrichedContacts = [];
    const previous: typeof enrichedContacts = [];
    
    enrichedContacts.forEach(contact => {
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
  }, [enrichedContacts]);

  // Filter contacts (current year only by default)
  const filteredContacts = useMemo(() => {
    return currentYearContacts.filter(contact => {
      const matchesSearch = 
        contact.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || contact.status === filterStatus;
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
      const matchesStatus = filterStatus === 'all' || contact.status === filterStatus;
      
      // Date range filter
      const contactDate = contact.first_interaction_at 
        ? new Date(contact.first_interaction_at)
        : new Date(contact.created_at);
      
      const matchesDateFrom = !dateFrom || contactDate >= dateFrom;
      const matchesDateTo = !dateTo || contactDate <= new Date(dateTo.getTime() + 24 * 60 * 60 * 1000 - 1); // End of day
      
      return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
    });
  }, [previousYearContacts, searchTerm, filterStatus, dateFrom, dateTo]);

  // Filter stage interests
  const filteredStageInterests = useMemo(() => {
    return stageInterests?.filter(interest => {
      const matchesSearch = 
        interest.contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interest.contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interest.contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStage = filterStage === 'all' || interest.stage_id === filterStage;
      const matchesLevel = filterInterestLevel === 'all' || interest.interest_level === filterInterestLevel;
      return matchesSearch && matchesStage && matchesLevel;
    }) || [];
  }, [stageInterests, searchTerm, filterStage, filterInterestLevel]);

  // Update contact status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ contactId, newStatus }: { contactId: string; newStatus: string }) => {
      const { error } = await supabase
        .from('contacts')
        .update({ status: newStatus })
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Statut mis à jour');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const handleStatusChange = (contactId: string, newStatus: string) => {
    updateStatusMutation.mutate({ contactId, newStatus });
  };

  const getStatusColor = (status: string) => 
    statusOptions.find(s => s.value === status)?.color || 'bg-gray-500/10 text-gray-400';

  const getStatusLabel = (status: string) => 
    statusOptions.find(s => s.value === status)?.label || status;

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
    stageInterests: stageInterests?.length || 0,
    jpo: jpoByDate.all?.length || 0,
    jpoByDate: {
      '2026-01-10': jpoByDate.byDate['2026-01-10']?.length || 0,
      '2026-03-14': jpoByDate.byDate['2026-03-14']?.length || 0,
      '2026-05-30': jpoByDate.byDate['2026-05-30']?.length || 0,
    },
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
          
          {contact.stageInterests && contact.stageInterests.length > 0 && (
            <div className="flex items-center gap-1">
              {contact.stageInterests.map((interest: any, idx: number) => (
                <div key={idx} className="flex items-center gap-0.5">
                  {interest.interest_level === 'chaud' && <Flame className="h-3 w-3 text-red-400" />}
                  {interest.interest_level === 'tiede' && <Thermometer className="h-3 w-3 text-yellow-400" />}
                  {interest.interest_level === 'froid' && <Snowflake className="h-3 w-3 text-blue-400" />}
                  <span className="text-[10px] text-muted-foreground">{interest.stage_title}</span>
                </div>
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
              <CalendarDays className="h-5 w-5 text-green-400" />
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
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Flame className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.stageInterests}</p>
              <p className="text-xs text-muted-foreground">Intérêts stages</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tous" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <TabsList className="bg-[hsl(220,20%,14%)] p-1 flex-wrap">
            <TabsTrigger value="tous" className="data-[state=active]:bg-primary">
              <Users className="h-4 w-4 mr-2" />
              Tous ({stats.total})
            </TabsTrigger>
            <TabsTrigger value="jpo" className="data-[state=active]:bg-primary">
              <DoorOpen className="h-4 w-4 mr-2" />
              JPO ({stats.jpo})
            </TabsTrigger>
            <TabsTrigger value="stages" className="data-[state=active]:bg-primary">
              <CalendarDays className="h-4 w-4 mr-2" />
              Intérêts stages ({stats.stageInterests})
            </TabsTrigger>
            <TabsTrigger value="candidatures" className="data-[state=active]:bg-primary">
              <GraduationCap className="h-4 w-4 mr-2" />
              Candidatures ({stats.candidatures})
            </TabsTrigger>
            <TabsTrigger value="inscriptions" className="data-[state=active]:bg-primary">
              <BookOpen className="h-4 w-4 mr-2" />
              Inscrits ({stats.stageEnrollments})
            </TabsTrigger>
            <TabsTrigger value="annee_precedente" className="data-[state=active]:bg-gray-600">
              <History className="h-4 w-4 mr-2" />
              Année précédente ({stats.previousYear})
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
                {statusOptions.map(status => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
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

        {/* Intérêts stages */}
        <TabsContent value="stages">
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
            <Select value={filterStage} onValueChange={setFilterStage}>
              <SelectTrigger className="w-full sm:w-48 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les stages</SelectItem>
                {stages?.map(stage => (
                  <SelectItem key={stage.id} value={stage.id}>{stage.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterInterestLevel} onValueChange={setFilterInterestLevel}>
              <SelectTrigger className="w-full sm:w-36 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Niveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous niveaux</SelectItem>
                <SelectItem value="chaud">
                  <div className="flex items-center gap-2"><Flame className="h-3 w-3" /> Chaud</div>
                </SelectItem>
                <SelectItem value="tiede">
                  <div className="flex items-center gap-2"><Thermometer className="h-3 w-3" /> Tiède</div>
                </SelectItem>
                <SelectItem value="froid">
                  <div className="flex items-center gap-2"><Snowflake className="h-3 w-3" /> Froid</div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {filteredStageInterests.length > 0 ? (
                <div className="divide-y divide-[hsl(220,20%,20%)]">
                  {filteredStageInterests.map((interest: any) => (
                    <div 
                      key={interest.id} 
                      className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                      onClick={() => interest.contact && handleOpenProfile(interest.contact)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-foreground">
                            {interest.contact?.first_name} {interest.contact?.last_name}
                          </h3>
                          {interest.contact?.status && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(interest.contact.status)}`}>
                              {getStatusLabel(interest.contact.status)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {interest.contact?.email}
                          </span>
                          {interest.contact?.phone && (
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3 w-3" /> {interest.contact?.phone}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline">{interest.stage?.title}</Badge>
                          <InterestLevelBadge level={interest.interest_level as InterestLevel} />
                        </div>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">Aucun intérêt stage enregistré</div>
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
                  {statusOptions.map(status => (
                    <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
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
