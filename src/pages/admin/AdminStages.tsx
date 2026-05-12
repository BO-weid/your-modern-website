import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Edit, Trash2, Users, Euro, Calendar, MapPin, CreditCard, ClipboardList, Link, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { 
  useStages, useCreateStage, useUpdateStage, useDeleteStage,
  useStageProfessors, useCreateStageProfessor, useUpdateStageProfessor, useDeleteStageProfessor,
  useStageEnrollments,
  Stage, StageProfessor 
} from '@/hooks/useStages';
import StageEnrollmentsCRM from '@/components/admin/StageEnrollmentsCRM';
import StagesDashboard from '@/components/admin/StagesDashboard';

const statusOptions = {
  active: { label: 'Actif', color: 'bg-green-500/10 text-green-600' },
  inactive: { label: 'Inactif', color: 'bg-gray-500/10 text-gray-600' },
  full: { label: 'Complet', color: 'bg-orange-500/10 text-orange-600' },
};

const AdminStages = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<Stage | null>(null);
  const [selectedStageForProfs, setSelectedStageForProfs] = useState<Stage | null>(null);
  const [isProfDialogOpen, setIsProfDialogOpen] = useState(false);
  const [editingProfessor, setEditingProfessor] = useState<StageProfessor | null>(null);
  const [selectedStageForCRM, setSelectedStageForCRM] = useState<Stage | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const { data: stages, isLoading } = useStages();
  const createStage = useCreateStage();
  const updateStage = useUpdateStage();
  const deleteStage = useDeleteStage();
  
  const { data: professors } = useStageProfessors(selectedStageForProfs?.id || '');
  const createProfessor = useCreateStageProfessor();
  const updateProfessor = useUpdateStageProfessor();
  const deleteProfessor = useDeleteStageProfessor();

  const filteredStages = stages?.filter(stage =>
    stage.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stage.subtitle?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const stageData = {
      title: formData.get('title') as string,
      subtitle: formData.get('subtitle') as string || null,
      slug: formData.get('slug') as string,
      description: formData.get('description') as string || null,
      target_audience: formData.get('target_audience') as string || null,
      price_cents: formData.get('price_cents') ? parseInt(formData.get('price_cents') as string) * 100 : null,
      price_display: formData.get('price_display') as string || null,
      price_on_request: formData.get('price_on_request') === 'on',
      duration: formData.get('duration') as string || null,
      duration_hours: formData.get('duration_hours') ? parseInt(formData.get('duration_hours') as string) : null,
      location: formData.get('location') as string || null,
      address: formData.get('address') as string || null,
      dates_text: formData.get('dates_text') as string || null,
      start_date: formData.get('start_date') as string || null,
      end_date: formData.get('end_date') as string || null,
      max_students: formData.get('max_students') ? parseInt(formData.get('max_students') as string) : null,
      is_remote: formData.get('is_remote') === 'on',
      calendly_url: formData.get('calendly_url') as string || null,
      form_url: formData.get('form_url') as string || null,
      payment_link: formData.get('payment_link') as string || null,
      status: formData.get('status') as string || 'active',
      image_url: editingStage?.image_url || null,
      stripe_price_id: editingStage?.stripe_price_id || null,
      stripe_product_id: editingStage?.stripe_product_id || null,
      price_cents_member: formData.get('price_cents_member') ? parseInt(formData.get('price_cents_member') as string) : null,
      stripe_price_id_member: editingStage?.stripe_price_id_member || null,
      features: JSON.parse(formData.get('features') as string || '[]'),
      benefits: JSON.parse(formData.get('benefits') as string || '[]'),
    };

    try {
      if (editingStage) {
        await updateStage.mutateAsync({ id: editingStage.id, ...stageData });
        toast.success('Stage mis à jour');
      } else {
        await createStage.mutateAsync(stageData);
        toast.success('Stage créé');
      }
      setIsDialogOpen(false);
      setEditingStage(null);
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer ce stage ?')) {
      try {
        await deleteStage.mutateAsync(id);
        toast.success('Stage supprimé');
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleProfessorSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedStageForProfs) return;
    
    const formData = new FormData(e.currentTarget);
    const profData = {
      stage_id: selectedStageForProfs.id,
      name: formData.get('name') as string,
      bio: formData.get('bio') as string,
      photo_url: formData.get('photo_url') as string,
      sort_order: parseInt(formData.get('sort_order') as string) || 0,
    };

    try {
      if (editingProfessor) {
        await updateProfessor.mutateAsync({ id: editingProfessor.id, ...profData });
        toast.success('Professeur mis à jour');
      } else {
        await createProfessor.mutateAsync(profData);
        toast.success('Professeur ajouté');
      }
      setIsProfDialogOpen(false);
      setEditingProfessor(null);
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const handleDeleteProfessor = async (id: string) => {
    if (confirm('Supprimer ce professeur ?')) {
      try {
        await deleteProfessor.mutateAsync(id);
        toast.success('Professeur supprimé');
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleCopyPaymentLink = async (stageId: string, link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLinkId(stageId);
      toast.success('Lien de paiement copié !');
      setTimeout(() => setCopiedLinkId(null), 2000);
    } catch {
      toast.error('Erreur lors de la copie');
    }
  };

  const formatPrice = (priceCents: number | null, priceDisplay: string | null, priceOnRequest: boolean | null) => {
    if (priceOnRequest) return 'Sur demande';
    if (priceDisplay) return priceDisplay;
    if (priceCents) return `${priceCents / 100}€`;
    return 'Non défini';
  };

  return (
    <AdminLayout title="Stages" description="Gérez vos stages et leurs professeurs">
      <div className="space-y-8">
        {/* Dashboard – taux de remplissage & KPIs */}
        <StagesDashboard />

        <hr className="border-[hsl(220,20%,20%)]" />

        {/* Gestion des stages */}
        <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Rechercher un stage..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingStage(null)}>
                <Plus className="w-4 h-4 mr-2" /> Ajouter un stage
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingStage ? 'Modifier' : 'Ajouter'} un stage</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Titre *</Label>
                    <Input id="title" name="title" defaultValue={editingStage?.title || ''} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug *</Label>
                    <Input id="slug" name="slug" defaultValue={editingStage?.slug || ''} required />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="subtitle">Sous-titre</Label>
                  <Input id="subtitle" name="subtitle" defaultValue={editingStage?.subtitle || ''} />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" rows={3} defaultValue={editingStage?.description || ''} />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="target_audience">Public cible</Label>
                  <Textarea id="target_audience" name="target_audience" rows={2} defaultValue={editingStage?.target_audience || ''} />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price_cents">Prix (€)</Label>
                    <Input 
                      id="price_cents" 
                      name="price_cents" 
                      type="number" 
                      defaultValue={editingStage?.price_cents ? editingStage.price_cents / 100 : ''} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price_display">Affichage prix</Label>
                    <Input id="price_display" name="price_display" defaultValue={editingStage?.price_display || ''} placeholder="890€" />
                  </div>
                  <div className="space-y-2 flex items-end">
                    <div className="flex items-center gap-2">
                      <Switch id="price_on_request" name="price_on_request" defaultChecked={editingStage?.price_on_request || false} />
                      <Label htmlFor="price_on_request">Sur demande</Label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Durée (texte)</Label>
                    <Input id="duration" name="duration" defaultValue={editingStage?.duration || ''} placeholder="28 heures" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration_hours">Heures</Label>
                    <Input id="duration_hours" name="duration_hours" type="number" defaultValue={editingStage?.duration_hours || ''} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Lieu</Label>
                    <Input id="location" name="location" defaultValue={editingStage?.location || ''} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Adresse</Label>
                    <Input id="address" name="address" defaultValue={editingStage?.address || ''} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dates_text">Dates (texte)</Label>
                    <Input id="dates_text" name="dates_text" defaultValue={editingStage?.dates_text || ''} placeholder="Du 18 au 31 août" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Date début</Label>
                    <Input id="start_date" name="start_date" type="date" defaultValue={editingStage?.start_date || ''} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">Date fin</Label>
                    <Input id="end_date" name="end_date" type="date" defaultValue={editingStage?.end_date || ''} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="max_students">Places max</Label>
                    <Input id="max_students" name="max_students" type="number" defaultValue={editingStage?.max_students || ''} />
                  </div>
                  <div className="space-y-2 flex items-end">
                    <div className="flex items-center gap-2">
                      <Switch id="is_remote" name="is_remote" defaultChecked={editingStage?.is_remote || false} />
                      <Label htmlFor="is_remote">Distanciel</Label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="calendly_url">URL Calendly</Label>
                    <Input id="calendly_url" name="calendly_url" defaultValue={editingStage?.calendly_url || ''} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="form_url">URL Formulaire</Label>
                    <Input id="form_url" name="form_url" defaultValue={editingStage?.form_url || ''} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment_link">Lien de paiement Stripe</Label>
                  <Input
                    id="payment_link"
                    name="payment_link"
                    defaultValue={editingStage?.payment_link || ''}
                    placeholder="https://buy.stripe.com/..."
                  />
                  <p className="text-xs text-muted-foreground">Collez ici le Payment Link Stripe à partager aux inscrits</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="features">Caractéristiques (JSON)</Label>
                  <Textarea 
                    id="features" 
                    name="features" 
                    rows={2} 
                    defaultValue={JSON.stringify(editingStage?.features || [], null, 2)} 
                    placeholder='["Feature 1", "Feature 2"]'
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="benefits">Avantages (JSON)</Label>
                  <Textarea 
                    id="benefits" 
                    name="benefits" 
                    rows={2} 
                    defaultValue={JSON.stringify(editingStage?.benefits || [], null, 2)} 
                    placeholder='["Benefit 1", "Benefit 2"]'
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Statut</Label>
                  <Select name="status" defaultValue={editingStage?.status || 'active'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusOptions).map(([value, { label }]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full">
                  {editingStage ? 'Mettre à jour' : 'Créer'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stages list */}
        {isLoading ? (
          <div className="text-center py-10 text-muted-foreground">Chargement...</div>
        ) : filteredStages?.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">Aucun stage trouvé</div>
        ) : (
          <div className="grid gap-4">
            {filteredStages?.map((stage) => (
              <Card key={stage.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{stage.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{stage.subtitle}</p>
                    </div>
                    <Badge className={statusOptions[stage.status as keyof typeof statusOptions]?.color || ''}>
                      {statusOptions[stage.status as keyof typeof statusOptions]?.label || stage.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Euro className="w-4 h-4" />
                      {formatPrice(stage.price_cents, stage.price_display, stage.price_on_request)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {stage.dates_text || 'Non défini'}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {stage.location || 'Non défini'}
                    </div>
                    {stage.stripe_price_id && (
                      <div className="flex items-center gap-1 text-green-600">
                        <CreditCard className="w-4 h-4" />
                        Paiement Stripe actif
                      </div>
                    )}
                    {stage.payment_link && (
                      <div className="flex items-center gap-1 text-blue-600">
                        <Link className="w-4 h-4" />
                        Lien paiement configuré
                      </div>
                    )}
                  </div>
                  {stage.payment_link && (
                    <div className="mb-3 flex items-center gap-2 bg-blue-500/5 border border-blue-500/20 rounded-lg px-3 py-2">
                      <Link className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground truncate flex-1">{stage.payment_link}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-shrink-0 h-8"
                        onClick={() => handleCopyPaymentLink(stage.id, stage.payment_link!)}
                      >
                        {copiedLinkId === stage.id ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span className="ml-1 text-xs">{copiedLinkId === stage.id ? 'Copié !' : 'Copier'}</span>
                      </Button>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingStage(stage);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Edit className="w-4 h-4 mr-1" /> Modifier
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedStageForProfs(stage)}
                    >
                      <Users className="w-4 h-4 mr-1" /> Professeurs
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedStageForCRM(stage)}
                    >
                      <ClipboardList className="w-4 h-4 mr-1" /> Inscriptions
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(stage.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Supprimer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Professors Dialog */}
        <Dialog open={!!selectedStageForProfs} onOpenChange={() => setSelectedStageForProfs(null)}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Professeurs - {selectedStageForProfs?.title}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Button onClick={() => { setEditingProfessor(null); setIsProfDialogOpen(true); }}>
                <Plus className="w-4 h-4 mr-2" /> Ajouter un professeur
              </Button>
              
              {professors?.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">Aucun professeur</p>
              ) : (
                <div className="space-y-3">
                  {professors?.map((prof) => (
                    <Card key={prof.id}>
                      <CardContent className="p-4 flex justify-between items-start">
                        <div>
                          <p className="font-medium">{prof.name}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2">{prof.bio}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => { setEditingProfessor(prof); setIsProfDialogOpen(true); }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDeleteProfessor(prof.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Professor Form Dialog */}
        <Dialog open={isProfDialogOpen} onOpenChange={setIsProfDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingProfessor ? 'Modifier' : 'Ajouter'} un professeur</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleProfessorSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom *</Label>
                <Input id="name" name="name" defaultValue={editingProfessor?.name || ''} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea id="bio" name="bio" rows={4} defaultValue={editingProfessor?.bio || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="photo_url">URL Photo</Label>
                <Input id="photo_url" name="photo_url" defaultValue={editingProfessor?.photo_url || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sort_order">Ordre</Label>
                <Input id="sort_order" name="sort_order" type="number" defaultValue={editingProfessor?.sort_order || 0} />
              </div>
              <Button type="submit" className="w-full">
                {editingProfessor ? 'Mettre à jour' : 'Ajouter'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* CRM Inscriptions Dialog */}
        <Dialog open={!!selectedStageForCRM} onOpenChange={() => setSelectedStageForCRM(null)}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Inscriptions - {selectedStageForCRM?.title}</DialogTitle>
            </DialogHeader>
            {selectedStageForCRM && <StageEnrollmentsCRM stage={selectedStageForCRM} />}
          </DialogContent>
        </Dialog>
        </div>{/* end space-y-6 gestion wrapper */}
      </div>
    </AdminLayout>
  );
};

export default AdminStages;
