import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar, Users, Download, Mail, Phone, Filter, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react';
import CopyEmailsButton from '@/components/admin/CopyEmailsButton';
import AddJPORegistrationDialog from '@/components/admin/AddJPORegistrationDialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';

const AdminPortesOuvertes = () => {
  const [selectedDate, setSelectedDate] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all JPO dates from database
  const { data: jpoDates } = useQuery({
    queryKey: ['admin-jpo-dates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jpo_dates')
        .select('*')
        .order('date_evenement', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Fetch JPO interactions with contact info
  const { data: jpoRegistrations, isLoading, refetch } = useQuery({
    queryKey: ['jpo-registrations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`
          id,
          event_date,
          program,
          comments,
          needs_expressed,
          created_at,
          contact_id,
          call_confirmed,
          attended,
          no_response,
          contacts (
            id,
            first_name,
            last_name,
            email,
            phone,
            civilite
          )
        `)
        .eq('interaction_type', 'jpo')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // Toggle allow_registration mutation
  const toggleRegistrationMutation = useMutation({
    mutationFn: async ({ id, allow_registration }: { id: string; allow_registration: boolean }) => {
      const { error } = await supabase
        .from('jpo_dates')
        .update({ allow_registration })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jpo-dates'] });
      toast({ title: 'Paramètre mis à jour' });
    },
    onError: (error: any) => {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    },
  });

  // Get unique dates for filter dropdown
  const uniqueDates = useMemo(() => {
    if (!jpoDates) return [];
    return jpoDates.map(jpo => ({
      value: jpo.date_evenement,
      label: format(new Date(jpo.date_evenement), 'EEEE d MMMM yyyy', { locale: fr }),
      event_type: jpo.event_type,
    }));
  }, [jpoDates]);

  // Filter registrations by date
  const filteredRegistrations = useMemo(() => {
    if (!jpoRegistrations) return [];
    let filtered = jpoRegistrations;
    if (selectedDate !== 'all') {
      filtered = filtered.filter(r => r.event_date?.startsWith(selectedDate));
    }
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(r => {
        if (selectedStatus === 'participe') return r.call_confirmed === true;
        if (selectedStatus === 'ne_participe_pas') return r.attended === true;
        if (selectedStatus === 'pas_de_reponse') return r.no_response === true;
        if (selectedStatus === 'non_defini') return !r.call_confirmed && !r.attended && !r.no_response;
        return true;
      });
    }
    return filtered;
  }, [jpoRegistrations, selectedDate, selectedStatus]);

  // Stats per date
  const statsByDate = useMemo(() => {
    if (!jpoRegistrations || !jpoDates) return {};
    const stats: Record<string, number> = {};
    jpoDates.forEach(jpo => {
      const dateStr = jpo.date_evenement;
      stats[dateStr] = jpoRegistrations.filter(r => r.event_date?.startsWith(dateStr)).length;
    });
    return stats;
  }, [jpoRegistrations, jpoDates]);

  // Export CSV
  const exportCSV = () => {
    if (!filteredRegistrations.length) return;

    const headers = ['Civilité', 'Prénom', 'Nom', 'Email', 'Téléphone', 'Date JPO', 'Programme', 'Nb personnes', 'Inscrit le'];
    const rows = filteredRegistrations.map(r => {
      const contact = r.contacts as any;
      const nbPersonnes = r.comments?.match(/Nombre de personnes: (\d+)/)?.[1] || '1';
      return [
        contact?.civilite || '',
        contact?.first_name || '',
        contact?.last_name || '',
        contact?.email || '',
        contact?.phone || '',
        r.event_date ? format(new Date(r.event_date), 'dd/MM/yyyy') : '',
        r.program || '',
        nbPersonnes,
        format(new Date(r.created_at), 'dd/MM/yyyy HH:mm'),
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `jpo-${selectedDate === 'all' ? 'toutes-dates' : selectedDate}.csv`;
    link.click();
  };

  const getProgramLabel = (program: string | null) => {
    const labels: Record<string, string> = {
      'prepa-ecg': 'Prépa ECG',
      'prepa-mpsi': 'Prépa Scientifique',
      'school-talents': 'School Talents',
      'tous': 'Tous les programmes',
    };
    return program ? labels[program] || program : '-';
  };

  const getEventTypeLabel = (eventType: string) => {
    switch (eventType) {
      case 'jpo': return 'JPO';
      case 'reunion_info': return 'Réunion info';
      default: return eventType;
    }
  };

  return (
    <AdminLayout title="Portes Ouvertes" description="Gérez les inscriptions aux JPO et réunions d'information">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{jpoRegistrations?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Total inscrits</p>
              </div>
            </div>
          </CardContent>
        </Card>
        {jpoDates?.slice(0, 3).map(jpo => (
          <Card key={jpo.id} className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary rounded-lg">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsByDate[jpo.date_evenement] || 0}</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(jpo.date_evenement), 'dd MMM', { locale: fr })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* JPO Dates Management */}
      <Card className="bg-card border-border mb-6">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Gestion des dates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {jpoDates?.map(jpo => (
              <div 
                key={jpo.id} 
                className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
              >
                <div className="flex items-center gap-4">
                  <Badge variant={jpo.event_type === 'jpo' ? 'default' : 'secondary'}>
                    {getEventTypeLabel(jpo.event_type)}
                  </Badge>
                  <div>
                    <p className="font-medium">
                      {format(new Date(jpo.date_evenement), 'EEEE d MMMM yyyy', { locale: fr })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {jpo.heure_debut} - {jpo.heure_fin} • {statsByDate[jpo.date_evenement] || 0} inscription(s)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Inscription ouverte</span>
                    <button
                      onClick={() => toggleRegistrationMutation.mutate({ 
                        id: jpo.id, 
                        allow_registration: !jpo.allow_registration 
                      })}
                      className="text-primary hover:opacity-80 transition-opacity"
                      disabled={toggleRegistrationMutation.isPending}
                    >
                      {jpo.allow_registration ? (
                        <ToggleRight className="h-8 w-8" />
                      ) : (
                        <ToggleLeft className="h-8 w-8 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters and actions */}
      <Card className="bg-card border-border mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={selectedDate} onValueChange={setSelectedDate}>
                  <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Filtrer par date" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les dates</SelectItem>
                    {uniqueDates.map(date => (
                      <SelectItem key={date.value} value={date.value}>
                        {date.label} ({getEventTypeLabel(date.event_type)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="participe">Participe</SelectItem>
                  <SelectItem value="ne_participe_pas">Ne participe pas</SelectItem>
                  <SelectItem value="pas_de_reponse">Pas de réponse</SelectItem>
                  <SelectItem value="non_defini">Non défini</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <AddJPORegistrationDialog />
              <CopyEmailsButton emails={filteredRegistrations.map((r: any) => (r.contacts as any)?.email)} />
              <Button onClick={exportCSV} disabled={!filteredRegistrations.length}>
                <Download className="h-4 w-4 mr-2" />
                Exporter CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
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
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Date JPO</TableHead>
                    <TableHead>Programme</TableHead>
                    <TableHead>Personnes</TableHead>
                    <TableHead>Inscrit le</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((registration) => {
                    const contact = registration.contacts as any;
                    const nbPersonnes = registration.comments?.match(/Nombre de personnes: (\d+)/)?.[1] || '1';
                    
                    return (
                      <TableRow key={registration.id}>
                        <TableCell>
                          <div className="font-medium">
                            {contact?.civilite} {contact?.first_name} {contact?.last_name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-3 w-3 text-muted-foreground" />
                              <a href={`mailto:${contact?.email}`} className="hover:text-primary">
                                {contact?.email}
                              </a>
                            </div>
                            {contact?.phone && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Phone className="h-3 w-3" />
                                {contact.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {registration.event_date && (
                            <Badge variant="outline">
                              {format(new Date(registration.event_date), 'dd MMM yyyy', { locale: fr })}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {getProgramLabel(registration.program)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            {nbPersonnes}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {format(new Date(registration.created_at), 'dd/MM/yyyy HH:mm')}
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
    </AdminLayout>
  );
};

export default AdminPortesOuvertes;
