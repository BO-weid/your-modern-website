import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { User, FileText, Calendar, Search, ExternalLink, GripVertical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

type CandidatureStatus = 
  | 'en_cours' | 'complete' | 'en_review' | 'entretien_planifie' | 'entretien_passe' 
  | 'accepte' | 'refuse' | 'liste_attente' | 'inscrit' | 'abandonne'
  | 'acompte_verse' | 'inscription_finalisee' | 'proposition_acceptee' | 'proposition_acceptation'
  | 'entretien_fixe' | 'test_maths_fixe' | 'contacte' | 'admissible' | 'en_attente'
  | 'attend_resultats_admission' | 'attend_post_ps' | 'recontacte_apres_ps' | 'a_ete_recontacte'
  | 'attend_resultats_parcoursup' | 'delai_depasse' | 'attend_resultats_bac' | 'proposition_declinee' | 'desinscription';

// All statuses with labels and colors for the Select dropdown
const allStatuses: { id: CandidatureStatus; label: string; color: string }[] = [
  // Positive outcomes (green tones)
  { id: 'acompte_verse', label: 'Acompte versé', color: 'bg-emerald-500/20 text-emerald-400' },
  { id: 'inscription_finalisee', label: 'Inscription finalisée', color: 'bg-green-600/20 text-green-400' },
  { id: 'proposition_acceptee', label: 'Proposition acceptée', color: 'bg-green-500/20 text-green-400' },
  { id: 'inscrit', label: 'Inscrit', color: 'bg-green-700/20 text-green-300' },
  
  // Waiting for decision (amber/yellow tones)
  { id: 'liste_attente', label: "Liste d'attente", color: 'bg-amber-500/20 text-amber-400' },
  { id: 'proposition_acceptation', label: "Proposition d'acceptation", color: 'bg-lime-500/20 text-lime-400' },
  { id: 'admissible', label: 'Admissible', color: 'bg-teal-500/20 text-teal-400' },
  
  // Process stages (purple/blue tones)
  { id: 'entretien_fixe', label: 'Entretien fixé', color: 'bg-violet-500/20 text-violet-400' },
  { id: 'entretien_planifie', label: 'Entretien planifié', color: 'bg-purple-500/20 text-purple-400' },
  { id: 'entretien_passe', label: 'Entretien passé', color: 'bg-purple-600/20 text-purple-300' },
  { id: 'test_maths_fixe', label: 'Test de maths fixé', color: 'bg-indigo-500/20 text-indigo-400' },
  
  // Contact status (blue tones)
  { id: 'contacte', label: 'Contacté', color: 'bg-sky-500/20 text-sky-400' },
  { id: 'a_ete_recontacte', label: 'A été recontacté(e)', color: 'bg-cyan-500/20 text-cyan-400' },
  { id: 'recontacte_apres_ps', label: 'Nous a recontacté après PS', color: 'bg-blue-400/20 text-blue-300' },
  
  // Waiting states (orange tones)
  { id: 'en_attente', label: 'En attente', color: 'bg-orange-400/20 text-orange-300' },
  { id: 'attend_resultats_admission', label: "Attend résultats d'admission", color: 'bg-orange-500/20 text-orange-400' },
  { id: 'attend_post_ps', label: 'Attend encore post PS', color: 'bg-orange-600/20 text-orange-300' },
  { id: 'attend_resultats_parcoursup', label: 'Attend résultats Parcoursup', color: 'bg-amber-600/20 text-amber-300' },
  { id: 'attend_resultats_bac', label: 'Attend résultats bac', color: 'bg-yellow-600/20 text-yellow-300' },
  
  // Initial/in progress (yellow/blue)
  { id: 'en_cours', label: 'En cours', color: 'bg-yellow-500/20 text-yellow-400' },
  { id: 'complete', label: 'Complète', color: 'bg-blue-500/20 text-blue-400' },
  { id: 'en_review', label: 'En review', color: 'bg-blue-600/20 text-blue-300' },
  
  // Negative/closed (red/gray tones)
  { id: 'delai_depasse', label: 'Délai dépassé sans réponse', color: 'bg-rose-500/20 text-rose-400' },
  { id: 'proposition_declinee', label: 'Proposition déclinée', color: 'bg-red-400/20 text-red-300' },
  { id: 'refuse', label: 'Refusée', color: 'bg-red-500/20 text-red-400' },
  { id: 'desinscription', label: 'Désinscription', color: 'bg-gray-500/20 text-gray-400' },
  { id: 'abandonne', label: 'Abandonné', color: 'bg-gray-600/20 text-gray-300' },
  { id: 'accepte', label: 'Acceptée', color: 'bg-green-500/20 text-green-400' },
];

// Columns for Kanban view (subset of most important statuses)
const statusColumns: { id: CandidatureStatus; label: string; color: string }[] = [
  { id: 'en_cours', label: 'En cours', color: 'bg-yellow-500/20 text-yellow-400' },
  { id: 'contacte', label: 'Contacté', color: 'bg-sky-500/20 text-sky-400' },
  { id: 'entretien_fixe', label: 'Entretien fixé', color: 'bg-violet-500/20 text-violet-400' },
  { id: 'admissible', label: 'Admissible', color: 'bg-teal-500/20 text-teal-400' },
  { id: 'proposition_acceptation', label: 'Proposition', color: 'bg-lime-500/20 text-lime-400' },
  { id: 'proposition_acceptee', label: 'Acceptée', color: 'bg-green-500/20 text-green-400' },
  { id: 'acompte_verse', label: 'Acompte versé', color: 'bg-emerald-500/20 text-emerald-400' },
  { id: 'inscription_finalisee', label: 'Inscrit', color: 'bg-green-600/20 text-green-400' },
];

const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa MPSI',
  'school-talents': 'School Talents',
};

const AdminCandidatures = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProgram, setFilterProgram] = useState<string>('all');
  const [selectedCandidature, setSelectedCandidature] = useState<any>(null);
  const [notes, setNotes] = useState('');

  const { data: candidatures, isLoading } = useQuery({
    queryKey: ['admin-candidatures'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          *,
          contacts (
            id,
            first_name,
            last_name,
            email,
            phone,
            lycee_origine,
            ville,
            classe
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: CandidatureStatus }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Statut mis à jour' });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from('candidatures')
        .update({ notes_admin: notes })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Notes enregistrées' });
      setSelectedCandidature(null);
    },
  });

  const filteredCandidatures = candidatures?.filter(c => {
    const matchesSearch = searchTerm === '' || 
      c.contacts?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contacts?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contacts?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesProgram = filterProgram === 'all' || c.program === filterProgram;
    
    return matchesSearch && matchesProgram;
  });

  const getCandidaturesByStatus = (status: CandidatureStatus) => {
    return filteredCandidatures?.filter(c => c.status === status) || [];
  };

  const handleDragStart = (e: React.DragEvent, candidature: any) => {
    e.dataTransfer.setData('candidatureId', candidature.id);
  };

  const handleDrop = (e: React.DragEvent, status: CandidatureStatus) => {
    e.preventDefault();
    const candidatureId = e.dataTransfer.getData('candidatureId');
    updateStatusMutation.mutate({ id: candidatureId, status });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const openCandidatureDetail = (candidature: any) => {
    setSelectedCandidature(candidature);
    setNotes(candidature.notes_admin || '');
  };

  const getDocumentUrl = async (path: string) => {
    const { data } = await supabase.storage
      .from('candidatures-documents')
      .createSignedUrl(path, 3600);
    return data?.signedUrl;
  };

  if (isLoading) {
    return (
      <AdminLayout title="Candidatures" description="Gestion des candidatures">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Candidatures" description="Gérez les candidatures aux formations">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>
        <Select value={filterProgram} onValueChange={setFilterProgram}>
          <SelectTrigger className="w-48 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Programme" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les programmes</SelectItem>
            <SelectItem value="prepa-ecg">Prépa ECG</SelectItem>
            <SelectItem value="prepa-mpsi">Prépa MPSI</SelectItem>
            <SelectItem value="school-talents">School Talents</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {statusColumns.map(column => (
          <div
            key={column.id}
            className="flex-shrink-0 w-[280px]"
            onDrop={e => handleDrop(e, column.id)}
            onDragOver={handleDragOver}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">{column.label}</h3>
              <Badge className={column.color}>
                {getCandidaturesByStatus(column.id).length}
              </Badge>
            </div>
            
            <div className="space-y-3 min-h-[400px] max-h-[calc(100vh-280px)] overflow-y-auto p-2 rounded-lg bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,18%)]">
              {getCandidaturesByStatus(column.id).map(candidature => (
                <Card
                  key={candidature.id}
                  draggable
                  onDragStart={e => handleDragStart(e, candidature)}
                  onClick={() => openCandidatureDetail(candidature)}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] cursor-pointer hover:border-primary/50 transition-colors"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2 mb-2">
                      <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab mt-1" />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">
                          {candidature.contacts?.first_name} {candidature.contacts?.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">
                          {candidature.contacts?.email}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-3">
                      <Badge variant="outline" className="text-xs">
                        {programLabels[candidature.program] || candidature.program}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(candidature.created_at), 'dd MMM yyyy', { locale: fr })}
                    </div>
                    
                    {(candidature.bulletins_urls?.length > 0 || candidature.copies_bac_urls?.length > 0) && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-primary">
                        <FileText className="w-3 h-3" />
                        {(candidature.bulletins_urls?.length || 0) + (candidature.copies_bac_urls?.length || 0)} document(s)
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
      <Dialog open={!!selectedCandidature} onOpenChange={() => setSelectedCandidature(null)}>
        <DialogContent className="max-w-2xl bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <DialogHeader>
            <DialogTitle className="text-foreground font-serif">
              Candidature de {selectedCandidature?.contacts?.first_name} {selectedCandidature?.contacts?.last_name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedCandidature && (
            <div className="space-y-6">
              {/* Contact Info */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="text-foreground">{selectedCandidature.contacts?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Téléphone</p>
                  <p className="text-foreground">{selectedCandidature.contacts?.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Lycée</p>
                  <p className="text-foreground">{selectedCandidature.contacts?.lycee_origine || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Classe</p>
                  <p className="text-foreground">{selectedCandidature.contacts?.classe || '-'}</p>
                </div>
              </div>

              {/* Programme & Niveau */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Programme</p>
                  <p className="text-foreground">{programLabels[selectedCandidature.program] || selectedCandidature.program}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Niveau</p>
                  <p className="text-foreground">{selectedCandidature.niveau || '-'}</p>
                </div>
              </div>

              {/* Motivation */}
              {selectedCandidature.motivation && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Motivation</p>
                  <p className="text-foreground bg-[hsl(220,20%,18%)] p-3 rounded-lg text-sm">
                    {selectedCandidature.motivation}
                  </p>
                </div>
              )}

              {/* Documents - Bulletins */}
              {selectedCandidature.bulletins_urls?.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Bulletins scolaires</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidature.bulletins_urls.map((url: string, i: number) => {
                      // Check if it's a full URL (Tally) or a storage path
                      const isFullUrl = url.startsWith('http');
                      return (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            if (isFullUrl) {
                              window.open(url, '_blank');
                            } else {
                              const signedUrl = await getDocumentUrl(url);
                              if (signedUrl) window.open(signedUrl, '_blank');
                            }
                          }}
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          Bulletin {i + 1}
                          <ExternalLink className="w-3 h-3 ml-2" />
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Documents - Copies Bac */}
              {selectedCandidature.copies_bac_urls?.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Copies du Baccalauréat</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidature.copies_bac_urls.map((url: string, i: number) => {
                      const isFullUrl = url.startsWith('http');
                      return (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            if (isFullUrl) {
                              window.open(url, '_blank');
                            } else {
                              const signedUrl = await getDocumentUrl(url);
                              if (signedUrl) window.open(signedUrl, '_blank');
                            }
                          }}
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          Copie {i + 1}
                          <ExternalLink className="w-3 h-3 ml-2" />
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Documents - CV & Lettre */}
              {(selectedCandidature.cv_url || selectedCandidature.lettre_motivation_url) && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Autres documents</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidature.cv_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          const url = selectedCandidature.cv_url;
                          if (url.startsWith('http')) {
                            window.open(url, '_blank');
                          } else {
                            const signedUrl = await getDocumentUrl(url);
                            if (signedUrl) window.open(signedUrl, '_blank');
                          }
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        CV
                        <ExternalLink className="w-3 h-3 ml-2" />
                      </Button>
                    )}
                    {selectedCandidature.lettre_motivation_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          const url = selectedCandidature.lettre_motivation_url;
                          if (url.startsWith('http')) {
                            window.open(url, '_blank');
                          } else {
                            const signedUrl = await getDocumentUrl(url);
                            if (signedUrl) window.open(signedUrl, '_blank');
                          }
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Lettre de motivation
                        <ExternalLink className="w-3 h-3 ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Status */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Statut</p>
                <Select 
                  value={selectedCandidature.status} 
                  onValueChange={(v) => updateStatusMutation.mutate({ id: selectedCandidature.id, status: v as CandidatureStatus })}
                >
                  <SelectTrigger className="w-64 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-80 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                    {allStatuses.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${s.color}`}>
                          {s.label}
                        </span>
                      </SelectItem>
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
                  onClick={() => updateNotesMutation.mutate({ id: selectedCandidature.id, notes })}
                >
                  Enregistrer les notes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminCandidatures;
