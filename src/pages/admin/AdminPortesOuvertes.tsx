import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar, Users, Download, Mail, Phone, Filter, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const jpoeDates = [
  { value: '2026-01-10', label: 'Samedi 10 janvier 2026' },
  { value: '2026-03-14', label: 'Samedi 14 mars 2026' },
  { value: '2026-05-30', label: 'Samedi 30 mai 2026' },
];

const AdminPortesOuvertes = () => {
  const [selectedDate, setSelectedDate] = useState<string>('all');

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

  // Filter by date
  const filteredRegistrations = useMemo(() => {
    if (!jpoRegistrations) return [];
    if (selectedDate === 'all') return jpoRegistrations;
    return jpoRegistrations.filter(r => r.event_date?.startsWith(selectedDate));
  }, [jpoRegistrations, selectedDate]);

  // Stats per date
  const statsByDate = useMemo(() => {
    if (!jpoRegistrations) return {};
    const stats: Record<string, number> = {};
    jpoeDates.forEach(d => {
      stats[d.value] = jpoRegistrations.filter(r => r.event_date?.startsWith(d.value)).length;
    });
    return stats;
  }, [jpoRegistrations]);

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
      'prepa-mpsi': 'Prépa MPSI',
      'school-talents': 'School Talents',
      'tous': 'Tous les programmes',
    };
    return program ? labels[program] || program : '-';
  };

  return (
    <AdminLayout title="Portes Ouvertes" description="Gérez les inscriptions aux JPO">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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
        {jpoeDates.map(date => (
          <Card key={date.value} className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary rounded-lg">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsByDate[date.value] || 0}</p>
                  <p className="text-sm text-muted-foreground">{format(new Date(date.value), 'dd MMM', { locale: fr })}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters and actions */}
      <Card className="bg-card border-border mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={selectedDate} onValueChange={setSelectedDate}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filtrer par date" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les dates</SelectItem>
                    {jpoeDates.map(date => (
                      <SelectItem key={date.value} value={date.value}>
                        {date.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser
              </Button>
            </div>
            <Button onClick={exportCSV} disabled={!filteredRegistrations.length}>
              <Download className="h-4 w-4 mr-2" />
              Exporter CSV
            </Button>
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
