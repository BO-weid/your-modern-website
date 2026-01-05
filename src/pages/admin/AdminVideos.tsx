import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, GripVertical, Play, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface Video {
  id: string;
  youtube_id: string;
  title: string;
  description: string | null;
  category: string;
  start_time: number | null;
  sort_order: number;
  status: string;
  created_at: string;
}

const AdminVideos = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [formData, setFormData] = useState({
    youtube_id: '',
    title: '',
    description: '',
    category: '',
    start_time: '',
    status: 'active',
  });

  const { data: videos, isLoading } = useQuery({
    queryKey: ['admin-videos'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return data as Video[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData & { id?: string }) => {
      const payload = {
        youtube_id: data.youtube_id,
        title: data.title,
        description: data.description || null,
        category: data.category,
        start_time: data.start_time ? parseInt(data.start_time) : null,
        status: data.status,
      };

      if (data.id) {
        const { error } = await supabase
          .from('videos')
          .update(payload)
          .eq('id', data.id);
        if (error) throw error;
      } else {
        const maxOrder = videos?.length ? Math.max(...videos.map(v => v.sort_order)) + 1 : 1;
        const { error } = await supabase
          .from('videos')
          .insert({ ...payload, sort_order: maxOrder });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      toast.success(editingVideo ? 'Vidéo mise à jour' : 'Vidéo ajoutée');
      resetForm();
    },
    onError: () => {
      toast.error('Erreur lors de l\'enregistrement');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('videos').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      toast.success('Vidéo supprimée');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });

  const resetForm = () => {
    setFormData({
      youtube_id: '',
      title: '',
      description: '',
      category: '',
      start_time: '',
      status: 'active',
    });
    setEditingVideo(null);
    setIsDialogOpen(false);
  };

  const openEditDialog = (video: Video) => {
    setEditingVideo(video);
    setFormData({
      youtube_id: video.youtube_id,
      title: video.title,
      description: video.description || '',
      category: video.category,
      start_time: video.start_time?.toString() || '',
      status: video.status,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ ...formData, id: editingVideo?.id });
  };

  const extractYouTubeId = (url: string) => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return url;
  };

  const handleYouTubeInput = (value: string) => {
    const id = extractYouTubeId(value);
    setFormData({ ...formData, youtube_id: id });
  };

  return (
    <AdminLayout title="Vidéos Actualités" description="Gérez les vidéos de la page d'accueil">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            if (!open) resetForm();
            setIsDialogOpen(open);
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une vidéo
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingVideo ? 'Modifier la vidéo' : 'Ajouter une vidéo'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="youtube_id">Lien YouTube ou ID</Label>
                  <Input
                    id="youtube_id"
                    value={formData.youtube_id}
                    onChange={(e) => handleYouTubeInput(e.target.value)}
                    placeholder="https://youtube.com/watch?v=... ou ID de la vidéo"
                    required
                  />
                  {formData.youtube_id && (
                    <div className="mt-2 aspect-video rounded-lg overflow-hidden bg-muted">
                      <img
                        src={`https://img.youtube.com/vi/${formData.youtube_id}/maxresdefault.jpg`}
                        alt="Aperçu"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = `https://img.youtube.com/vi/${formData.youtube_id}/hqdefault.jpg`;
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Titre</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Catégorie</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="Vie étudiante, Séminaires..."
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="start_time">Démarrer à (secondes)</Label>
                    <Input
                      id="start_time"
                      type="number"
                      value={formData.start_time}
                      onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="status"
                    checked={formData.status === 'active'}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, status: checked ? 'active' : 'inactive' })
                    }
                  />
                  <Label htmlFor="status">Vidéo active</Label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="h-24" />
              </Card>
            ))}
          </div>
        ) : videos && videos.length > 0 ? (
          <div className="space-y-3">
            {videos.map((video) => (
              <Card key={video.id} className={video.status !== 'active' ? 'opacity-60' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                    
                    <div className="w-32 aspect-video rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <img
                        src={`https://img.youtube.com/vi/${video.youtube_id}/mqdefault.jpg`}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium truncate">{video.title}</h3>
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                          {video.category}
                        </span>
                        {video.status !== 'active' && (
                          <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded">
                            Inactif
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate mt-1">
                        {video.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                      >
                        <a
                          href={`https://youtube.com/watch?v=${video.youtube_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(video)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm('Supprimer cette vidéo ?')) {
                            deleteMutation.mutate(video.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucune vidéo pour le moment</p>
              <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter votre première vidéo
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminVideos;
