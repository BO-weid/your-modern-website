import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Search, Calendar, Eye } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import ImageUpload from '@/components/admin/ImageUpload';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const TYPE_EVENEMENTS = [
  'Conférence',
  'JPO',
  'Remise de diplômes',
  'Séminaire',
  'Événement sportif',
  'Autre'
];

const AdminEvenements = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    titre: '',
    slug: '',
    type_evenement: '',
    resume: '',
    photo: '',
    date_evenement: '',
    status: 'draft',
  });

  useEffect(() => {
    if (editingEvent) {
      setFormData({
        titre: editingEvent.titre || '',
        slug: editingEvent.slug || '',
        type_evenement: editingEvent.type_evenement || '',
        resume: editingEvent.resume || '',
        photo: editingEvent.photo || '',
        date_evenement: editingEvent.date_evenement
          ? new Date(editingEvent.date_evenement).toISOString().slice(0, 16)
          : '',
        status: editingEvent.status || 'draft',
      });
    } else {
      setFormData({
        titre: '',
        slug: '',
        type_evenement: '',
        resume: '',
        photo: '',
        date_evenement: '',
        status: 'draft',
      });
    }
  }, [editingEvent, isDialogOpen]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const { data: evenements, isLoading } = useQuery({
    queryKey: ['admin-evenements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('evenements')
        .select('*')
        .order('date_evenement', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (event: typeof formData) => {
      const slug = event.slug || generateSlug(event.titre);
      const { error } = await supabase.from('evenements').insert({
        titre: event.titre,
        slug,
        type_evenement: event.type_evenement,
        resume: event.resume,
        photo: event.photo,
        date_evenement: event.date_evenement ? new Date(event.date_evenement).toISOString() : null,
        status: event.status,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-evenements'] });
      setIsDialogOpen(false);
      toast({ title: 'Événement créé avec succès' });
    },
    onError: (error: any) => {
      toast({ variant: 'destructive', title: 'Erreur lors de la création', description: error.message });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (event: typeof formData & { id: string }) => {
      const { error } = await supabase
        .from('evenements')
        .update({
          titre: event.titre,
          slug: event.slug,
          type_evenement: event.type_evenement,
          resume: event.resume,
          photo: event.photo,
          date_evenement: event.date_evenement ? new Date(event.date_evenement).toISOString() : null,
          status: event.status,
        })
        .eq('id', event.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-evenements'] });
      setIsDialogOpen(false);
      setEditingEvent(null);
      toast({ title: 'Événement mis à jour' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('evenements').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-evenements'] });
      toast({ title: 'Événement supprimé' });
    },
  });

  const filteredEvenements = evenements?.filter(event =>
    event.titre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEvent) {
      updateMutation.mutate({ ...formData, id: editingEvent.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleTitleChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      titre: value,
      slug: prev.slug || generateSlug(value),
    }));
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'published':
        return { label: 'Publié', className: 'bg-green-500/10 text-green-400' };
      case 'draft':
        return { label: 'Brouillon', className: 'bg-yellow-500/10 text-yellow-400' };
      case 'archived':
        return { label: 'Archivé', className: 'bg-gray-500/10 text-gray-400' };
      default:
        return { label: status, className: 'bg-gray-500/10 text-gray-400' };
    }
  };

  return (
    <AdminLayout title="Événements" description="Gérez vos événements et actualités">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setEditingEvent(null); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvel événement
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground font-serif">
                {editingEvent ? "Modifier l'événement" : 'Nouvel événement'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {/* Titre */}
              <div className="space-y-2">
                <Label htmlFor="titre">Titre *</Label>
                <Input
                  id="titre"
                  value={formData.titre}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  required
                  className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
                />
              </div>

              {/* Slug */}
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL)</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))}
                  placeholder="mon-evenement"
                  className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
                />
              </div>

              {/* Type d'événement */}
              <div className="space-y-2">
                <Label>Type d'événement *</Label>
                <Select
                  value={formData.type_evenement}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, type_evenement: value }))}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_EVENEMENTS.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date de l'événement */}
              <div className="space-y-2">
                <Label htmlFor="date_evenement">Date de l'événement *</Label>
                <Input
                  id="date_evenement"
                  type="datetime-local"
                  value={formData.date_evenement}
                  onChange={(e) => setFormData(prev => ({ ...prev, date_evenement: e.target.value }))}
                  required
                  className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
                />
              </div>

              {/* Photo */}
              <div className="space-y-2">
                <Label>Photo</Label>
                <ImageUpload
                  value={formData.photo}
                  onChange={(url) => setFormData(prev => ({ ...prev, photo: url }))}
                />
              </div>

              {/* Résumé */}
              <div className="space-y-2">
                <Label htmlFor="resume">Résumé</Label>
                <Textarea
                  id="resume"
                  value={formData.resume}
                  onChange={(e) => setFormData(prev => ({ ...prev, resume: e.target.value }))}
                  rows={4}
                  placeholder="Décrivez brièvement l'événement..."
                  className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
                />
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label>Statut</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Brouillon</SelectItem>
                    <SelectItem value="published">Publié</SelectItem>
                    <SelectItem value="archived">Archivé</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingEvent ? 'Mettre à jour' : 'Créer'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingEvent(null); }}>
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Events list */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Chargement...</div>
          ) : filteredEvenements && filteredEvenements.length > 0 ? (
            <div className="divide-y divide-[hsl(220,20%,20%)]">
              {filteredEvenements.map((event) => {
                const statusDisplay = getStatusDisplay(event.status);
                return (
                  <div key={event.id} className="flex items-center gap-4 p-4 hover:bg-[hsl(220,20%,16%)] transition-colors">
                    {/* Image */}
                    <div className="w-20 h-14 rounded-lg overflow-hidden bg-[hsl(220,20%,18%)] flex-shrink-0">
                      {event.photo ? (
                        <img src={event.photo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <Calendar className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-foreground truncate">{event.titre}</h3>
                        <Badge className={statusDisplay.className}>{statusDisplay.label}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {event.date_evenement ? format(new Date(event.date_evenement), 'd MMM yyyy', { locale: fr }) : 'Date non définie'}
                        </span>
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded">
                          {event.type_evenement}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { setEditingEvent(event); setIsDialogOpen(true); }}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
                            deleteMutation.mutate(event.id);
                          }
                        }}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              {searchTerm ? `Aucun événement trouvé pour "${searchTerm}"` : "Aucun événement créé"}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminEvenements;