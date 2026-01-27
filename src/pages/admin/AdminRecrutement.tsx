import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Briefcase, FileText, Calendar, Search, ExternalLink, GripVertical, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AddHRApplicationDialog from '@/components/admin/AddHRApplicationDialog';

type HRStatus = 'nouveau' | 'en_review' | 'entretien_planifie' | 'entretien_passe' | 'accepte' | 'refuse' | 'archive';

const statusColumns: { id: HRStatus; label: string; color: string }[] = [
  { id: 'nouveau', label: 'Nouveau', color: 'bg-yellow-500/20 text-yellow-400' },
  { id: 'en_review', label: 'En review', color: 'bg-blue-500/20 text-blue-400' },
  { id: 'entretien_planifie', label: 'Entretien', color: 'bg-purple-500/20 text-purple-400' },
  { id: 'accepte', label: 'Embauché', color: 'bg-green-500/20 text-green-400' },
  { id: 'refuse', label: 'Refusé', color: 'bg-red-500/20 text-red-400' },
];

const positionLabels: Record<string, string> = {
  'professeur-maths': 'Prof. Maths',
  'professeur-esh': 'Prof. ESH',
  'professeur-hgg': 'Prof. HGG',
  'professeur-culture-generale': 'Prof. Culture G.',
  'professeur-langues': 'Prof. Langues',
  'administratif': 'Administratif',
  'professeur': 'Professeur',
  'caller': 'Caller',
  'admin': 'Membre Admin',
  'autre': 'Autre',
};

const AdminRecrutement = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);

  const { data: applications, isLoading } = useQuery({
    queryKey: ['admin-hr-applications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hr_applications')
        .select(`
          *,
          contacts (
            id,
            first_name,
            last_name,
            email,
            phone
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: HRStatus }) => {
      const { error } = await supabase
        .from('hr_applications')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hr-applications'] });
      toast({ title: 'Statut mis à jour' });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from('hr_applications')
        .update({ notes_admin: notes })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hr-applications'] });
      toast({ title: 'Notes enregistrées' });
      setSelectedApplication(null);
    },
  });

  const filteredApplications = applications?.filter(a => {
    const matchesSearch = searchTerm === '' || 
      a.contacts?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.contacts?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.contacts?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const getApplicationsByStatus = (status: HRStatus) => {
    return filteredApplications?.filter(a => a.status === status) || [];
  };

  const handleDragStart = (e: React.DragEvent, application: any) => {
    e.dataTransfer.setData('applicationId', application.id);
  };

  const handleDrop = (e: React.DragEvent, status: HRStatus) => {
    e.preventDefault();
    const applicationId = e.dataTransfer.getData('applicationId');
    updateStatusMutation.mutate({ id: applicationId, status });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const openApplicationDetail = (application: any) => {
    setSelectedApplication(application);
    setNotes(application.notes_admin || '');
  };

  const getDocumentUrl = async (path: string) => {
    const { data } = await supabase.storage
      .from('hr-documents')
      .createSignedUrl(path, 3600);
    return data?.signedUrl;
  };

  if (isLoading) {
    return (
      <AdminLayout title="Recrutement" description="Gestion des candidatures RH">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Recrutement" description="Gérez les candidatures de l'équipe">
      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Ajouter
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
        {statusColumns.map(column => (
          <div
            key={column.id}
            className="min-w-[250px]"
            onDrop={e => handleDrop(e, column.id)}
            onDragOver={handleDragOver}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">{column.label}</h3>
              <Badge className={column.color}>
                {getApplicationsByStatus(column.id).length}
              </Badge>
            </div>
            
            <div className="space-y-3 min-h-[400px] p-2 rounded-lg bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,18%)]">
              {getApplicationsByStatus(column.id).map(application => (
                <Card
                  key={application.id}
                  draggable
                  onDragStart={e => handleDragStart(e, application)}
                  onClick={() => openApplicationDetail(application)}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] cursor-pointer hover:border-primary/50 transition-colors"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2 mb-2">
                      <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab mt-1" />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">
                          {application.contacts?.first_name} {application.contacts?.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">
                          {application.contacts?.email}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-3">
                      <Badge variant="outline" className="text-xs">
                        <Briefcase className="w-3 h-3 mr-1" />
                        {positionLabels[application.position_type] || application.position_type}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(application.created_at), 'dd MMM yyyy', { locale: fr })}
                    </div>
                    
                    {application.cv_url && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-primary">
                        <FileText className="w-3 h-3" />
                        CV disponible
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
        <DialogContent className="max-w-2xl bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <DialogHeader>
            <DialogTitle className="text-foreground font-serif">
              Candidature de {selectedApplication?.contacts?.first_name} {selectedApplication?.contacts?.last_name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedApplication && (
            <div className="space-y-6">
              {/* Contact Info */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="text-foreground">{selectedApplication.contacts?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Téléphone</p>
                  <p className="text-foreground">{selectedApplication.contacts?.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Poste souhaité</p>
                  <p className="text-foreground">{positionLabels[selectedApplication.position_type] || selectedApplication.position_type}</p>
                </div>
              </div>

              {/* Qualifications */}
              {selectedApplication.qualifications && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Qualifications</p>
                  <p className="text-foreground bg-[hsl(220,20%,18%)] p-3 rounded-lg text-sm whitespace-pre-wrap">
                    {selectedApplication.qualifications}
                  </p>
                </div>
              )}

              {/* Motivation */}
              {selectedApplication.motivation && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Motivation</p>
                  <p className="text-foreground bg-[hsl(220,20%,18%)] p-3 rounded-lg text-sm whitespace-pre-wrap">
                    {selectedApplication.motivation}
                  </p>
                </div>
              )}

              {/* CV */}
              {selectedApplication.cv_url && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">CV</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      const signedUrl = await getDocumentUrl(selectedApplication.cv_url);
                      if (signedUrl) window.open(signedUrl, '_blank');
                    }}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Voir le CV
                    <ExternalLink className="w-3 h-3 ml-2" />
                  </Button>
                </div>
              )}

              {/* Status */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Statut</p>
                <Select 
                  value={selectedApplication.status} 
                  onValueChange={(v) => updateStatusMutation.mutate({ id: selectedApplication.id, status: v as HRStatus })}
                >
                  <SelectTrigger className="w-48 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusColumns.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Notes internes</p>
                <Textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Ajouter des notes..."
                  rows={3}
                  className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]"
                />
                <Button 
                  className="mt-2"
                  onClick={() => updateNotesMutation.mutate({ id: selectedApplication.id, notes })}
                >
                  Enregistrer les notes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Application Dialog */}
      <AddHRApplicationDialog 
        open={showAddDialog} 
        onOpenChange={setShowAddDialog} 
      />
    </AdminLayout>
  );
};

export default AdminRecrutement;
