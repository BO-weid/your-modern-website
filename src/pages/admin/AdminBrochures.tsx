import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Mail, Calendar, BookOpen, CheckCircle, XCircle, Clock, Megaphone, Trash2, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import PartialBrochuresTable from '@/components/admin/PartialBrochuresTable';
import CopyEmailsButton from '@/components/admin/CopyEmailsButton';

const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'school-talents': 'WeiD School Talents',
  'prepa-scientifique': 'Prépa Scientifique',
};

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  'sent': { label: 'Envoyé', color: 'bg-green-500/10 text-green-400', icon: CheckCircle },
  'failed': { label: 'Échec', color: 'bg-red-500/10 text-red-400', icon: XCircle },
  'pending': { label: 'En attente', color: 'bg-yellow-500/10 text-yellow-400', icon: Clock },
};

type FilterType = 'complete' | 'partial';

const AdminBrochures = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProgram, setFilterProgram] = useState<string>('all');
  const [filterSource, setFilterSource] = useState<string>('all');
  const [filterType, setFilterType] = useState<FilterType>('complete');
  const queryClient = useQueryClient();

  const deleteInteraction = useMutation({
    mutationFn: async (interactionId: string) => {
      const { error } = await supabase.from('interactions').delete().eq('id', interactionId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brochures'] });
      queryClient.invalidateQueries({ queryKey: ['admin-brochures-partial'] });
      toast.success('Demande de brochure supprimée');
    },
    onError: () => { toast.error('Erreur lors de la suppression'); },
  });

  // Fetch completed brochure interactions
  const { data: brochureRequests, isLoading } = useQuery({
    queryKey: ['admin-brochures'],
    queryFn: async () => {
      const { data: interactions, error: interactionsError } = await supabase
        .from('interactions')
        .select(`id, program, created_at, contact_id, form_source, contacts (id, first_name, last_name, email)`)
        .eq('interaction_type', 'brochure')
        .not('submitted_at', 'is', null)
        .order('created_at', { ascending: false });

      if (interactionsError) throw interactionsError;

      const contactIds = interactions?.map(i => i.contact_id).filter(Boolean) || [];
      const { data: emailEvents } = await supabase
        .from('email_events').select('*').in('contact_id', contactIds).eq('email_type', 'brochure');

      return interactions?.map(interaction => {
        const emailEvent = emailEvents?.find(e => e.contact_id === interaction.contact_id && e.program === interaction.program);
        return { ...interaction, emailStatus: emailEvent?.status || 'pending', emailSentAt: emailEvent?.sent_at, emailOpenedAt: emailEvent?.opened_at };
      }) || [];
    },
  });

  // Fetch partial brochure interactions
  const { data: partialBrochures } = useQuery({
    queryKey: ['admin-brochures-partial'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select(`id, program, created_at, form_source, contacts (id, first_name, last_name, email, phone)`)
        .eq('interaction_type', 'brochure')
        .is('submitted_at', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });

  const filteredRequests = brochureRequests?.filter(request => {
    const contact = request.contacts as any;
    const matchesSearch =
      contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProgram = filterProgram === 'all' || request.program === filterProgram;
    const isFromAd = (request as any).form_source?.startsWith('landing_page_');
    const matchesSource = filterSource === 'all' || (filterSource === 'pub' ? isFromAd : !isFromAd);
    return matchesSearch && matchesProgram && matchesSource;
  });

  const stats = {
    total: brochureRequests?.length || 0,
    sent: brochureRequests?.filter(r => r.emailStatus === 'sent').length || 0,
    failed: brochureRequests?.filter(r => r.emailStatus === 'failed').length || 0,
    partial: partialBrochures?.length || 0,
  };

  return (
    <AdminLayout title="Demandes de brochures" description="Suivez les demandes de brochures">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Complètes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.sent}</p>
                <p className="text-sm text-muted-foreground">Envoyées</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.failed}</p>
                <p className="text-sm text-muted-foreground">Échecs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] cursor-pointer hover:border-amber-500/30 transition-colors" onClick={() => setFilterType('partial')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.partial}</p>
                <p className="text-sm text-muted-foreground">Partielles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Type toggle */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={filterType === 'complete' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('complete')}
        >
          Complètes ({stats.total})
        </Button>
        <Button
          variant={filterType === 'partial' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('partial')}
          className={filterType === 'partial' ? '' : 'text-amber-400 border-amber-500/30 hover:bg-amber-500/10'}
        >
          <AlertCircle className="h-4 w-4 mr-1" />
          Partielles ({stats.partial})
        </Button>
      </div>

      {/* Partial view */}
      {filterType === 'partial' ? (
        <PartialBrochuresTable brochures={partialBrochures || []} programLabels={programLabels} />
      ) : (
        <>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-2 mb-6">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" />
            </div>
            <Select value={filterProgram} onValueChange={setFilterProgram}>
              <SelectTrigger className="w-full sm:w-48 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Programme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les programmes</SelectItem>
                {Object.entries(programLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterSource} onValueChange={setFilterSource}>
              <SelectTrigger className="w-full sm:w-48 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les sources</SelectItem>
                <SelectItem value="site">Site web</SelectItem>
                <SelectItem value="pub">Publicité</SelectItem>
              </SelectContent>
            </Select>
            <CopyEmailsButton emails={filteredRequests?.map((r: any) => r.contacts?.email).filter(Boolean) || []} />
          </div>

          {/* List */}
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Chargement...</div>
              ) : filteredRequests && filteredRequests.length > 0 ? (
                <div className="divide-y divide-[hsl(220,20%,20%)]">
                  {filteredRequests.map((request: any) => {
                    const contact = request.contacts;
                    const status = statusConfig[request.emailStatus] || statusConfig.pending;
                    const StatusIcon = status.icon;

                    return (
                      <div key={request.id} className="p-4 hover:bg-[hsl(220,20%,16%)]">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-foreground">{contact?.first_name} {contact?.last_name}</h3>
                            <div className="flex items-center gap-4 mt-1">
                              <span className="text-sm text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> {contact?.email}</span>
                              <span className="text-sm text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> {format(new Date(request.created_at), 'dd MMM yyyy à HH:mm', { locale: fr })}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{programLabels[request.program] || request.program}</span>
                              {request.form_source?.startsWith('landing_page_') && (
                                <Badge variant="outline" className="text-[10px] bg-orange-500/10 text-orange-400 border-orange-500/30">
                                  <Megaphone className="h-3 w-3 mr-1" /> Publicité
                                </Badge>
                              )}
                              <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${status.color}`}>
                                <StatusIcon className="h-3 w-3" /> {status.label}
                              </span>
                            </div>
                          </div>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-destructive" onClick={(e) => e.stopPropagation()}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer cette demande ?</AlertDialogTitle>
                                <AlertDialogDescription>La demande de brochure de {contact?.first_name} {contact?.last_name} sera supprimée définitivement.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteInteraction.mutate(request.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Supprimer</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">Aucune demande de brochure</div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminBrochures;
