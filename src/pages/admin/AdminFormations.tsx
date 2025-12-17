import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Search, Calendar, Users, Euro } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const typeOptions = [
  { value: 'prepa', label: 'Prépa' },
  { value: 'stage', label: 'Stage' },
  { value: 'school', label: 'École' },
];

const statusOptions = [
  { value: 'active', label: 'Active', color: 'bg-green-500/10 text-green-400' },
  { value: 'inactive', label: 'Inactive', color: 'bg-gray-500/10 text-gray-400' },
  { value: 'full', label: 'Complet', color: 'bg-red-500/10 text-red-400' },
];

const AdminFormations = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFormation, setEditingFormation] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: formations, isLoading } = useQuery({
    queryKey: ['admin-formations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('formations')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (formation: any) => {
      const slug = formation.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const { error } = await supabase.from('formations').insert({ ...formation, slug });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-formations'] });
      setIsDialogOpen(false);
      toast({ title: 'Formation créée avec succès' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (formation: any) => {
      const { error } = await supabase
        .from('formations')
        .update({
          name: formation.name,
          description: formation.description,
          type: formation.type,
          duration: formation.duration,
          price: formation.price,
          max_students: formation.max_students,
          start_date: formation.start_date,
          end_date: formation.end_date,
          status: formation.status,
        })
        .eq('id', formation.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-formations'] });
      setIsDialogOpen(false);
      setEditingFormation(null);
      toast({ title: 'Formation mise à jour' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('formations').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-formations'] });
      toast({ title: 'Formation supprimée' });
    },
  });

  const filteredFormations = formations?.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const formation = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      type: formData.get('type') as string,
      duration: formData.get('duration') as string,
      price: formData.get('price') ? parseFloat(formData.get('price') as string) : null,
      max_students: formData.get('max_students') ? parseInt(formData.get('max_students') as string) : null,
      start_date: formData.get('start_date') || null,
      end_date: formData.get('end_date') || null,
      status: formData.get('status') as string,
    };

    if (editingFormation) {
      updateMutation.mutate({ ...formation, id: editingFormation.id });
    } else {
      createMutation.mutate(formation);
    }
  };

  const getStatusColor = (status: string) => {
    return statusOptions.find(s => s.value === status)?.color || 'bg-gray-500/10 text-gray-400';
  };

  const getStatusLabel = (status: string) => {
    return statusOptions.find(s => s.value === status)?.label || status;
  };

  const getTypeLabel = (type: string) => {
    return typeOptions.find(t => t.value === type)?.label || type;
  };

  return (
    <AdminLayout title="Formations" description="Gérez vos formations et stages">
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
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setEditingFormation(null); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle formation
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground font-serif">
                {editingFormation ? 'Modifier la formation' : 'Nouvelle formation'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom</Label>
                <Input id="name" name="name" defaultValue={editingFormation?.name} required className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" defaultValue={editingFormation?.description} rows={3} className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select name="type" defaultValue={editingFormation?.type || 'prepa'}>
                    <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Statut</Label>
                  <Select name="status" defaultValue={editingFormation?.status || 'active'}>
                    <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map(status => (
                        <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Durée</Label>
                  <Input id="duration" name="duration" defaultValue={editingFormation?.duration} placeholder="2 ans" className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Prix (€)</Label>
                  <Input id="price" name="price" type="number" step="0.01" defaultValue={editingFormation?.price} className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_students">Places max</Label>
                  <Input id="max_students" name="max_students" type="number" defaultValue={editingFormation?.max_students} className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_date">Date de début</Label>
                  <Input id="start_date" name="start_date" type="date" defaultValue={editingFormation?.start_date} className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">Date de fin</Label>
                  <Input id="end_date" name="end_date" type="date" defaultValue={editingFormation?.end_date} className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                <Button type="submit">{editingFormation ? 'Mettre à jour' : 'Créer'}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Chargement...</div>
          ) : filteredFormations && filteredFormations.length > 0 ? (
            <div className="divide-y divide-[hsl(220,20%,20%)]">
              {filteredFormations.map((formation: any) => (
                <div key={formation.id} className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)]">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground">{formation.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">{formation.description || 'Pas de description'}</p>
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(formation.status)}`}>
                        {getStatusLabel(formation.status)}
                      </span>
                      <span className="text-xs text-muted-foreground bg-[hsl(220,20%,20%)] px-2 py-0.5 rounded">
                        {getTypeLabel(formation.type)}
                      </span>
                      {formation.price && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Euro className="h-3 w-3" /> {formation.price}€
                        </span>
                      )}
                      {formation.max_students && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Users className="h-3 w-3" /> {formation.max_students} places
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button size="icon" variant="ghost" onClick={() => { setEditingFormation(formation); setIsDialogOpen(true); }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate(formation.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">Aucune formation</div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminFormations;
