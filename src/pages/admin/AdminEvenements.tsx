import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Search, Calendar, Users, Link as LinkIcon, Copy, ExternalLink } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import ImageUpload from '@/components/admin/ImageUpload';
import { format, isFuture, isPast } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const TYPE_EVENEMENTS = [
  'Conférence',
  'Concert',
  'JPO',
  'Remise de diplômes',
  'Séminaire',
  'Événement sportif',
  'Autre'
];

// Dates JPO synchronisées avec AdminPortesOuvertes
const JPO_DATES = [
  { value: '2026-01-10', label: 'Journée Portes Ouvertes - 10 janvier 2026', type: 'jpo' },
  { value: '2026-03-14', label: 'Journée Portes Ouvertes - 14 mars 2026', type: 'jpo' },
  { value: '2026-05-30', label: 'Journée Portes Ouvertes - 30 mai 2026', type: 'jpo' },
];

// Dates Réunions d'information hybrides
const REUNION_DATES = [
  { value: '2026-02-18', label: 'Réunion d\'information - 18 février 2026 (18h30)', type: 'reunion_info' },
  { value: '2026-04-15', label: 'Réunion d\'information - 15 avril 2026 (18h30)', type: 'reunion_info' },
  { value: '2026-06-10', label: 'Réunion d\'information - 10 juin 2026 (18h30)', type: 'reunion_info' },
  { value: '2026-06-17', label: 'Réunion d\'information - 17 juin 2026 (18h30)', type: 'reunion_info' },
  { value: '2026-06-23', label: 'Réunion d\'information - 23 juin 2026 (18h30)', type: 'reunion_info' },
];

interface CombinedEvent {
  id: string;
  titre: string;
  slug: string;
  type_evenement: string;
  resume: string | null;
  photo: string | null;
  date_evenement: string;
  status: string;
  isJPO: boolean;
  registrations?: number;
  allow_registration?: boolean;
}

const AdminEvenements = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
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
    allow_registration: false,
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
        allow_registration: editingEvent.allow_registration || false,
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
        allow_registration: false,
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

  // Fetch custom events from evenements table
  const { data: evenements, isLoading: isLoadingEvenements } = useQuery({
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

  // Fetch JPO registrations count per date
  const { data: jpoStats } = useQuery({
    queryKey: ['jpo-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('event_date')
        .eq('interaction_type', 'jpo');
      if (error) throw error;
      
      // Count registrations per date
      const counts: Record<string, number> = {};
      data?.forEach(item => {
        if (item.event_date) {
          const dateKey = item.event_date.split('T')[0];
          counts[dateKey] = (counts[dateKey] || 0) + 1;
        }
      });
      return counts;
    },
  });

  // Combine events: custom events + JPO dates + Reunion dates
  const combinedEvents = useMemo(() => {
    const events: CombinedEvent[] = [];
    
    // Add JPO events
    JPO_DATES.forEach(jpo => {
      const jpoDate = new Date(jpo.value);
      events.push({
        id: `jpo-${jpo.value}`,
        titre: jpo.label,
        slug: `jpo-${jpo.value}`,
        type_evenement: 'JPO',
        resume: 'Découvrez notre campus et rencontrez nos équipes pédagogiques',
        photo: null,
        date_evenement: jpoDate.toISOString(),
        status: isFuture(jpoDate) ? 'published' : 'archived',
        isJPO: true,
        registrations: jpoStats?.[jpo.value] || 0,
      });
    });

    // Add Reunion d'information events
    REUNION_DATES.forEach(reunion => {
      const reunionDate = new Date(reunion.value);
      events.push({
        id: `reunion-${reunion.value}`,
        titre: reunion.label,
        slug: `reunion-${reunion.value}`,
        type_evenement: 'Réunion info',
        resume: 'Réunion d\'information hybride (présentiel + visioconférence) pour les Prépas ECG et MPSI',
        photo: null,
        date_evenement: reunionDate.toISOString(),
        status: isFuture(reunionDate) ? 'published' : 'archived',
        isJPO: true, // Using isJPO flag to indicate it's a managed event
        registrations: jpoStats?.[reunion.value] || 0,
      });
    });
    
    // Add custom events
    evenements?.forEach(event => {
      events.push({
        ...event,
        isJPO: false,
        allow_registration: event.allow_registration,
      });
    });
    
    // Sort by date descending
    return events.sort((a, b) => {
      const dateA = new Date(a.date_evenement || 0);
      const dateB = new Date(b.date_evenement || 0);
      return dateB.getTime() - dateA.getTime();
    });
  }, [evenements, jpoStats]);

  // Filter events
  const filteredEvents = useMemo(() => {
    let filtered = combinedEvents;
    
    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.titre.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by tab
    if (activeTab === 'jpo') {
      filtered = filtered.filter(e => e.isJPO);
    } else if (activeTab === 'custom') {
      filtered = filtered.filter(e => !e.isJPO);
    } else if (activeTab === 'upcoming') {
      filtered = filtered.filter(e => isFuture(new Date(e.date_evenement)));
    } else if (activeTab === 'past') {
      filtered = filtered.filter(e => isPast(new Date(e.date_evenement)));
    }
    
    return filtered;
  }, [combinedEvents, searchTerm, activeTab]);

  const createMutation = useMutation({
    mutationFn: async (event: typeof formData) => {
      const baseSlug = event.slug || generateSlug(event.titre);
      
      // Check for existing slugs to avoid unique constraint violation
      const { data: existing } = await supabase
        .from('evenements')
        .select('slug')
        .like('slug', `${baseSlug}%`);
      
      let finalSlug = baseSlug;
      if (existing && existing.length > 0) {
        // Check if exact slug exists
        const exactMatch = existing.some(e => e.slug === baseSlug);
        if (exactMatch) {
          finalSlug = `${baseSlug}-${existing.length + 1}`;
        }
      }

      const { error } = await supabase.from('evenements').insert({
        titre: event.titre,
        slug: finalSlug,
        type_evenement: event.type_evenement,
        resume: event.resume,
        photo: event.photo,
        date_evenement: event.date_evenement ? new Date(event.date_evenement).toISOString() : null,
        status: event.status,
        allow_registration: event.allow_registration,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-evenements'] });
      setIsDialogOpen(false);
      toast({ title: 'Événement créé avec succès' });
    },
    onError: (error: any) => {
      const msg = error.message?.includes('evenements_slug_key')
        ? 'Un événement avec ce slug existe déjà. Modifiez le slug manuellement.'
        : error.message;
      toast({ variant: 'destructive', title: 'Erreur lors de la création', description: msg });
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
          allow_registration: event.allow_registration,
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

  const getStatusDisplay = (status: string, isJPO: boolean, dateEvenement: string) => {
    if (isJPO) {
      const eventDate = new Date(dateEvenement);
      if (isFuture(eventDate)) {
        return { label: 'À venir', className: 'bg-green-500/10 text-green-400' };
      }
      return { label: 'Passé', className: 'bg-gray-500/10 text-gray-400' };
    }
    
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

  const isLoading = isLoadingEvenements;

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

              {/* Allow Registration Toggle */}
              <div className="flex items-center justify-between p-4 bg-[hsl(220,20%,18%)] rounded-lg border border-[hsl(220,20%,25%)]">
                <div>
                  <Label className="text-foreground">Inscription ouverte</Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Affiche un bouton "S'inscrire" sur l'événement côté public
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, allow_registration: !prev.allow_registration }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.allow_registration ? 'bg-primary' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.allow_registration ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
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

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="bg-[hsl(220,20%,14%)]">
          <TabsTrigger value="all">Tous ({combinedEvents.length})</TabsTrigger>
          <TabsTrigger value="upcoming">À venir ({combinedEvents.filter(e => isFuture(new Date(e.date_evenement))).length})</TabsTrigger>
          <TabsTrigger value="jpo">JPO ({combinedEvents.filter(e => e.isJPO).length})</TabsTrigger>
          <TabsTrigger value="custom">Personnalisés ({combinedEvents.filter(e => !e.isJPO).length})</TabsTrigger>
          <TabsTrigger value="past">Passés ({combinedEvents.filter(e => isPast(new Date(e.date_evenement))).length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Events list */}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Chargement...</div>
          ) : filteredEvents && filteredEvents.length > 0 ? (
            <div className="divide-y divide-[hsl(220,20%,20%)]">
              {filteredEvents.map((event) => {
                const statusDisplay = getStatusDisplay(event.status, event.isJPO, event.date_evenement);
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
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-medium text-foreground truncate">{event.titre}</h3>
                        <Badge className={statusDisplay.className}>{statusDisplay.label}</Badge>
                        {event.isJPO && (
                          <Badge variant="outline" className="border-primary/50 text-primary">
                            Synchronisé
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {event.date_evenement ? format(new Date(event.date_evenement), 'd MMM yyyy', { locale: fr }) : 'Date non définie'}
                        </span>
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded">
                          {event.type_evenement}
                        </span>
                        {event.isJPO && event.registrations !== undefined && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {event.registrations} inscription{event.registrations !== 1 ? 's' : ''}
                          </span>
                        )}
                        {!event.isJPO && event.allow_registration && ['Concert', 'Conférence'].includes(event.type_evenement) && (
                          <Badge variant="outline" className="border-orange-500/50 text-orange-400 text-xs">
                            Lien privé
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {/* Private registration link — only for Concert/Conférence */}
                      {!event.isJPO && event.allow_registration && ['Concert', 'Conférence'].includes(event.type_evenement) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const url = `${window.location.origin}/evenement/${event.slug}`;
                            navigator.clipboard.writeText(url);
                            toast({ title: 'Lien copié !', description: url });
                          }}
                          className="text-primary hover:text-primary/80"
                          title="Copier le lien d'inscription privé"
                        >
                          <Copy className="h-4 w-4 mr-1" />
                          <span className="hidden sm:inline text-xs">Lien privé</span>
                        </Button>
                      )}
                      {!event.isJPO && event.allow_registration && ['Concert', 'Conférence'].includes(event.type_evenement) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="text-muted-foreground hover:text-foreground"
                          title="Ouvrir la page d'inscription"
                        >
                          <a href={`/evenement/${event.slug}`} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      {event.isJPO ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Link to="/admin/portes-ouvertes">
                            <LinkIcon className="h-4 w-4 mr-1" />
                            Gérer
                          </Link>
                        </Button>
                      ) : (
                        <>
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
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              {searchTerm ? `Aucun événement trouvé pour "${searchTerm}"` : "Aucun événement dans cette catégorie"}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminEvenements;
