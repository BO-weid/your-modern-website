import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Mail, Phone, Users, GraduationCap, CalendarDays, BookOpen, Flame, Thermometer, Snowflake, Eye } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import ContactProfileSheet from '@/components/admin/ContactProfileSheet';
import { InterestLevelBadge } from '@/components/admin/ContactStageInterestManager';
import { useAllStageInterests, InterestLevel } from '@/hooks/useContactStageInterests';
import { useStages } from '@/hooks/useStages';

const statusOptions = [
  { value: 'nouveau', label: 'Nouveau', color: 'bg-green-500/10 text-green-400' },
  { value: 'a_contacter', label: 'À contacter', color: 'bg-blue-500/10 text-blue-400' },
  { value: 'contacte', label: 'Contacté', color: 'bg-purple-500/10 text-purple-400' },
  { value: 'froid', label: 'Froid', color: 'bg-gray-500/10 text-gray-400' },
  { value: 'tiede', label: 'Tiède', color: 'bg-yellow-500/10 text-yellow-400' },
  { value: 'candidature', label: 'Candidature', color: 'bg-orange-500/10 text-orange-400' },
  { value: 'inscription', label: 'Inscrit', color: 'bg-emerald-500/10 text-emerald-400' },
];

const AdminCRM = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterStage, setFilterStage] = useState<string>('all');
  const [filterInterestLevel, setFilterInterestLevel] = useState<string>('all');
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [profileOpen, setProfileOpen] = useState(false);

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

  // Fetch brochure requests (interactions with type brochure)
  const { data: brochureRequests } = useQuery({
    queryKey: ['crm-brochure-requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          *,
          contact:contacts(*)
        `)
        .eq('interaction_type', 'brochure')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: stageInterests } = useAllStageInterests();
  const { data: stages } = useStages();

  // Filter contacts
  const filteredContacts = useMemo(() => {
    return contacts?.filter(contact => {
      const matchesSearch = 
        contact.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || contact.status === filterStatus;
      return matchesSearch && matchesStatus;
    }) || [];
  }, [contacts, searchTerm, filterStatus]);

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

  const getStatusColor = (status: string) => 
    statusOptions.find(s => s.value === status)?.color || 'bg-gray-500/10 text-gray-400';

  const getStatusLabel = (status: string) => 
    statusOptions.find(s => s.value === status)?.label || status;

  const handleOpenProfile = (contact: any) => {
    setSelectedContact(contact);
    setProfileOpen(true);
  };

  // Stats
  const stats = {
    total: contacts?.length || 0,
    candidatures: candidatures?.length || 0,
    stageEnrollments: stageEnrollments?.length || 0,
    stageInterests: stageInterests?.length || 0,
  };

  const ContactRow = ({ contact }: { contact: any }) => (
    <div 
      className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
      onClick={() => handleOpenProfile(contact)}
    >
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-foreground">{contact.first_name} {contact.last_name}</h3>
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
        <div className="flex items-center gap-2 mt-2">
          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(contact.status)}`}>
            {getStatusLabel(contact.status)}
          </span>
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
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
        <TabsList className="bg-[hsl(220,20%,14%)] p-1">
          <TabsTrigger value="tous" className="data-[state=active]:bg-primary">
            <Users className="h-4 w-4 mr-2" />
            Tous ({stats.total})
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
        </TabsList>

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
                        <h3 className="font-medium text-foreground">
                          {interest.contact?.first_name} {interest.contact?.last_name}
                        </h3>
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
                        <h3 className="font-medium text-foreground">
                          {candidature.contact?.first_name} {candidature.contact?.last_name}
                        </h3>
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
                        <h3 className="font-medium text-foreground">
                          {enrollment.contact?.first_name} {enrollment.contact?.last_name}
                        </h3>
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
