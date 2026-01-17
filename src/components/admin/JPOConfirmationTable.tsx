import { useState } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Phone, Mail, Search, PhoneCall, CheckCircle2, XCircle, 
  MessageSquare, UserCheck, UserX, Clock
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useContactProfile } from '@/hooks/useContactProfile';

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

// JPO dates
const upcomingJPODates = [
  { value: '2025-11-29', label: '29 novembre 2025' },
  { value: '2026-01-10', label: '10 janvier 2026' },
  { value: '2026-03-14', label: '14 mars 2026' },
  { value: '2026-05-30', label: '30 mai 2026' },
];

interface JPOConfirmationTableProps {
  onContactClick?: (contact: any) => void;
}

const JPOConfirmationTable = ({ onContactClick }: JPOConfirmationTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState<string>('all');
  const [filterConfirmation, setFilterConfirmation] = useState<'all' | 'confirmed' | 'pending' | 'attended'>('all');
  const queryClient = useQueryClient();
  const { openContactProfile } = useContactProfile();

  const handleContactClick = (contact: any) => {
    openContactProfile(contact);
    onContactClick?.(contact);
  };

  // Fetch JPO registrations
  const { data: jpoRegistrations, isLoading } = useQuery({
    queryKey: ['jpo-confirmations'],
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

  // Update confirmation mutation
  const updateConfirmationMutation = useMutation({
    mutationFn: async ({ 
      interactionId, 
      callConfirmed,
      callNotes,
      attended
    }: { 
      interactionId: string; 
      callConfirmed?: boolean;
      callNotes?: string;
      attended?: boolean;
    }) => {
      const updateData: any = {};
      if (callConfirmed !== undefined) {
        updateData.call_confirmed = callConfirmed;
        if (callConfirmed) {
          updateData.call_confirmed_at = new Date().toISOString();
        }
      }
      if (callNotes !== undefined) updateData.call_notes = callNotes;
      if (attended !== undefined) updateData.attended = attended;

      const { error } = await supabase
        .from('interactions')
        .update(updateData)
        .eq('id', interactionId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jpo-confirmations'] });
      toast.success('Mise à jour effectuée');
    },
    onError: (error) => {
      console.error('Error updating confirmation:', error);
      toast.error('Erreur lors de la mise à jour');
    },
  });

  // Group by date
  const registrationsByDate = jpoRegistrations?.reduce((acc, reg) => {
    const eventDate = reg.event_date?.split('T')[0];
    if (eventDate) {
      if (!acc[eventDate]) acc[eventDate] = [];
      acc[eventDate].push(reg);
    }
    return acc;
  }, {} as Record<string, any[]>) || {};

  // Filter registrations
  const filteredRegistrations = jpoRegistrations?.filter(reg => {
    const contact = reg.contact as any;
    const matchesSearch = 
      contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const eventDate = reg.event_date?.split('T')[0];
    const matchesDate = filterDate === 'all' || eventDate === filterDate;
    
    let matchesConfirmation = true;
    if (filterConfirmation === 'confirmed') matchesConfirmation = reg.call_confirmed === true;
    if (filterConfirmation === 'pending') matchesConfirmation = !reg.call_confirmed;
    if (filterConfirmation === 'attended') matchesConfirmation = reg.attended === true;
    
    return matchesSearch && matchesDate && matchesConfirmation;
  });

  // Stats
  const stats = {
    total: jpoRegistrations?.length || 0,
    confirmed: jpoRegistrations?.filter(r => r.call_confirmed).length || 0,
    pending: jpoRegistrations?.filter(r => !r.call_confirmed).length || 0,
    attended: jpoRegistrations?.filter(r => r.attended).length || 0,
  };

  // Stats by date
  const statsByDate = upcomingJPODates.reduce((acc, date) => {
    const regs = registrationsByDate[date.value] || [];
    acc[date.value] = {
      total: regs.length,
      confirmed: regs.filter(r => r.call_confirmed).length,
      attended: regs.filter(r => r.attended).length,
    };
    return acc;
  }, {} as Record<string, { total: number; confirmed: number; attended: number }>);

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total inscrits</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-500/10 border-amber-500/30">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-amber-400">{stats.pending}</p>
            <p className="text-xs text-amber-400/70">À appeler</p>
          </CardContent>
        </Card>
        <Card className="bg-green-500/10 border-green-500/30">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-green-400">{stats.confirmed}</p>
            <p className="text-xs text-green-400/70">Confirmés par appel</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-blue-400">{stats.attended}</p>
            <p className="text-xs text-blue-400/70">Ont assisté</p>
          </CardContent>
        </Card>
      </div>

      {/* JPO Date Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={filterDate === 'all' ? 'default' : 'outline'}
          onClick={() => setFilterDate('all')}
          className="h-8"
        >
          Toutes ({stats.total})
        </Button>
        {upcomingJPODates.map(date => {
          const dateStats = statsByDate[date.value];
          return (
            <Button
              key={date.value}
              size="sm"
              variant={filterDate === date.value ? 'default' : 'outline'}
              onClick={() => setFilterDate(date.value)}
              className="h-8"
            >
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
            variant={filterConfirmation === 'pending' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('pending')}
            className="h-7 text-xs"
          >
            <Clock className="h-3 w-3 mr-1" />
            À appeler
          </Button>
          <Button
            size="sm"
            variant={filterConfirmation === 'confirmed' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('confirmed')}
            className="h-7 text-xs"
          >
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Confirmés
          </Button>
          <Button
            size="sm"
            variant={filterConfirmation === 'attended' ? 'default' : 'ghost'}
            onClick={() => setFilterConfirmation('attended')}
            className="h-7 text-xs"
          >
            <UserCheck className="h-3 w-3 mr-1" />
            Présents
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                <TableHead className="text-muted-foreground">Contact</TableHead>
                <TableHead className="text-muted-foreground">Date JPO</TableHead>
                <TableHead className="text-muted-foreground">Programme</TableHead>
                <TableHead className="text-muted-foreground text-center">Confirmé par appel</TableHead>
                <TableHead className="text-muted-foreground text-center">A assisté</TableHead>
                <TableHead className="text-muted-foreground">Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredRegistrations && filteredRegistrations.length > 0 ? (
                filteredRegistrations.map((reg: any) => {
                  const contact = reg.contact;
                  const eventDate = reg.event_date?.split('T')[0];
                  const jpoDateInfo = upcomingJPODates.find(d => d.value === eventDate);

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
                        <Badge variant="outline" className="text-xs">
                          {jpoDateInfo?.label || eventDate || '—'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {reg.program && (
                          <Badge variant="secondary" className="text-xs">
                            {reg.program}
                          </Badge>
                        )}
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
                        {reg.call_confirmed && reg.call_confirmed_at && (
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {format(new Date(reg.call_confirmed_at), 'dd/MM HH:mm')}
                          </p>
                        )}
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
                            "data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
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
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Aucune inscription JPO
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
