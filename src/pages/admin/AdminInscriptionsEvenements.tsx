import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import {
  Users, CalendarDays, GraduationCap, Mail, Phone,
  Search, Download, Eye, Video, CheckCircle2, Clock, Music, Trash2,
} from 'lucide-react';
import CopyEmailsButton from '@/components/admin/CopyEmailsButton';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useContactProfile } from '@/hooks/useContactProfile';
import { cn } from '@/lib/utils';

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

const AdminInscriptionsEvenementsContent = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'jpo' | 'reunion' | 'webinaire' | 'evenement_prive'>('all');
  const { openContactProfile } = useContactProfile();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('interactions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Inscription supprimée');
      queryClient.invalidateQueries({ queryKey: ['admin-event-registrations'] });
    },
    onError: (e: any) => toast.error(`Erreur : ${e?.message || 'inconnue'}`),
  });

  // Fetch all event registrations
  const { data: registrations, isLoading } = useQuery({
    queryKey: ['admin-event-registrations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          *,
          contact:contacts(*)
        `)
        .or('interaction_type.eq.jpo,interaction_type.eq.reunion_info,interaction_type.eq.evenement_prive,event_type.ilike.%jpo%,event_type.ilike.%réunion%,event_type.ilike.%webinaire%')
        .gte('created_at', schoolYearStart.toISOString())
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Categorize registrations
  const categorizedRegistrations = useMemo(() => {
    if (!registrations) return { all: [], jpo: [], reunion: [], webinaire: [], evenement_prive: [] };
    
    const categorized = registrations.map(reg => {
      let category = 'jpo';
      
      if (reg.interaction_type === 'evenement_prive') {
        category = 'evenement_prive';
      } else if (reg.event_type?.toLowerCase().includes('webinaire')) {
        category = 'webinaire';
      } else if (
        reg.interaction_type === 'reunion_info' || 
        reg.event_type?.toLowerCase().includes('réunion') ||
        reg.event_type?.toLowerCase().includes('reunion')
      ) {
        category = 'reunion';
      }
      
      return { ...reg, category };
    });

    return {
      all: categorized,
      jpo: categorized.filter(r => r.category === 'jpo'),
      reunion: categorized.filter(r => r.category === 'reunion'),
      webinaire: categorized.filter(r => r.category === 'webinaire'),
      evenement_prive: categorized.filter(r => r.category === 'evenement_prive'),
    };
  }, [registrations]);

  // Get filtered registrations
  const filteredRegistrations = useMemo(() => {
    const list = eventTypeFilter === 'all' 
      ? categorizedRegistrations.all 
      : categorizedRegistrations[eventTypeFilter];
    
    if (!searchTerm) return list;
    
    return list.filter(reg => {
      const contact = reg.contact as any;
      return (
        contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [categorizedRegistrations, eventTypeFilter, searchTerm]);

  // Stats
  const stats = {
    total: categorizedRegistrations.all.length,
    jpo: categorizedRegistrations.jpo.length,
    reunion: categorizedRegistrations.reunion.length,
    webinaire: categorizedRegistrations.webinaire.length,
    evenement_prive: categorizedRegistrations.evenement_prive.length,
    confirmed: categorizedRegistrations.all.filter(r => r.call_confirmed).length,
    attended: categorizedRegistrations.all.filter(r => r.attended).length,
  };

  // Export CSV
  const exportCSV = () => {
    if (!filteredRegistrations.length) return;

    const headers = ['Type', 'Civilité', 'Prénom', 'Nom', 'Email', 'Téléphone', 'Date', 'Programme', 'Confirmé', 'Inscrit le'];
    const rows = filteredRegistrations.map(r => {
      const contact = r.contact as any;
      return [
        r.category === 'jpo' ? 'JPO' : r.category === 'reunion' ? 'Réunion' : r.category === 'evenement_prive' ? 'Concert/Conférence' : 'Webinaire',
        contact?.civilite || '',
        contact?.first_name || '',
        contact?.last_name || '',
        contact?.email || '',
        contact?.phone || '',
        r.event_date ? format(new Date(r.event_date), 'dd/MM/yyyy') : '',
        r.program || '',
        r.call_confirmed ? 'Oui' : 'Non',
        format(new Date(r.created_at), 'dd/MM/yyyy HH:mm'),
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `inscriptions-evenements-${eventTypeFilter}.csv`;
    link.click();
  };

  const getEventTypeBadge = (category: string) => {
    switch (category) {
      case 'jpo':
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">JPO</Badge>;
      case 'reunion':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Réunion info</Badge>;
      case 'webinaire':
        return <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">Webinaire</Badge>;
      case 'evenement_prive':
        return <Badge className="bg-rose-500/20 text-rose-400 border-rose-500/30">Concert / Conférence</Badge>;
      default:
        return <Badge variant="outline">Événement</Badge>;
    }
  };

  const getProgramLabel = (program: string | null) => {
    const labels: Record<string, string> = {
      'prepa-ecg': 'Prépa ECG',
      'prepa-mpsi': 'Prépa MPSI',
      'school-talents': 'School Talents',
      'tous': 'Tous les programmes',
    };
    return program ? labels[program] || program : '-';
  };

  return (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4 mb-6">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-orange-500/10 border-orange-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <CalendarDays className="h-5 w-5 text-orange-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-400">{stats.jpo}</p>
                <p className="text-xs text-orange-400/70">JPO</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Users className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-400">{stats.reunion}</p>
                <p className="text-xs text-blue-400/70">Réunions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-purple-500/10 border-purple-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Video className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-400">{stats.webinaire}</p>
                <p className="text-xs text-purple-400/70">Webinaires</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-rose-500/10 border-rose-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-500/20 rounded-lg">
                <Music className="h-5 w-5 text-rose-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-rose-400">{stats.evenement_prive}</p>
                <p className="text-xs text-rose-400/70">Concerts / Conf.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/10 border-green-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-400">{stats.confirmed}</p>
                <p className="text-xs text-green-400/70">Confirmés</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-500/10 border-amber-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <Clock className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-400">{stats.total - stats.confirmed}</p>
                <p className="text-xs text-amber-400/70">À appeler</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={eventTypeFilter} onValueChange={(v) => setEventTypeFilter(v as any)} className="mb-6">
        <TabsList className="bg-[hsl(220,20%,14%)]">
          <TabsTrigger value="all" className="data-[state=active]:bg-primary">
            <Users className="h-4 w-4 mr-2" />
            Tous ({stats.total})
          </TabsTrigger>
          <TabsTrigger value="jpo" className="data-[state=active]:bg-orange-500">
            <CalendarDays className="h-4 w-4 mr-2" />
            JPO ({stats.jpo})
          </TabsTrigger>
          <TabsTrigger value="reunion" className="data-[state=active]:bg-blue-500">
            <Users className="h-4 w-4 mr-2" />
            Réunions info ({stats.reunion})
          </TabsTrigger>
          <TabsTrigger value="webinaire" className="data-[state=active]:bg-purple-500">
            <Video className="h-4 w-4 mr-2" />
            Webinaires ({stats.webinaire})
          </TabsTrigger>
          <TabsTrigger value="evenement_prive" className="data-[state=active]:bg-rose-500">
            <Music className="h-4 w-4 mr-2" />
            Concerts / Conf. ({stats.evenement_prive})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Search & Export */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
              />
            </div>
            <div className="flex items-center gap-2">
              <CopyEmailsButton emails={filteredRegistrations.map((r: any) => r.contact?.email)} />
              <Button onClick={exportCSV} disabled={!filteredRegistrations.length}>
                <Download className="h-4 w-4 mr-2" />
                Exporter CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader>
          <CardTitle className="text-lg">
            Liste des inscrits ({filteredRegistrations.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucune inscription pour le moment
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-[hsl(220,20%,20%)]">
                    <TableHead>Type</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Date événement</TableHead>
                    <TableHead>Programme</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Inscrit le</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((reg: any) => {
                    const contact = reg.contact;
                    
                    return (
                      <TableRow 
                        key={reg.id} 
                        className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,16%)]"
                      >
                        <TableCell>
                          {getEventTypeBadge(reg.category)}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              {contact?.civilite} {contact?.first_name} {contact?.last_name}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <Mail className="h-3 w-3" />
                              {contact?.email}
                            </div>
                            {contact?.phone && (
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Phone className="h-3 w-3" />
                                {contact.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {reg.event_date ? (
                            <Badge variant="outline">
                              {format(new Date(reg.event_date), 'EEEE d MMMM yyyy', { locale: fr })}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {getProgramLabel(reg.program)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {reg.call_confirmed ? (
                              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Confirmé
                              </Badge>
                            ) : (
                              <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                                <Clock className="h-3 w-3 mr-1" />
                                À appeler
                              </Badge>
                            )}
                            {reg.attended && (
                              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                                Présent
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {format(new Date(reg.created_at), 'dd/MM/yyyy HH:mm')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => contact && openContactProfile(contact)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                  disabled={deleteMutation.isPending}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Supprimer l'inscription ?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    L'inscription de {contact?.first_name} {contact?.last_name}
                                    {reg.event_date ? ` du ${format(new Date(reg.event_date), 'd MMMM yyyy', { locale: fr })}` : ''} sera supprimée.
                                    Le contact ne sera pas supprimé.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-red-500 hover:bg-red-600"
                                    onClick={() => deleteMutation.mutate(reg.id)}
                                  >
                                    Supprimer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
};

const AdminInscriptionsEvenements = () => {
  return (
    <AdminLayout 
      title="Inscriptions Événements" 
      description="Suivi des inscriptions aux JPO, réunions d'information et webinaires"
    >
      <AdminInscriptionsEvenementsContent />
    </AdminLayout>
  );
};

export default AdminInscriptionsEvenements;
