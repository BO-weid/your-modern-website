import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Plus,
  Pencil,
  Trash2,
  User,
  Search,
  GraduationCap,
  Quote,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import {
  useTestimonials,
  useCreateTestimonial,
  useUpdateTestimonial,
  useDeleteTestimonial,
  useUploadTestimonialPhoto,
  type Testimonial,
  type CreateTestimonialData,
} from '@/hooks/useTestimonials';
import { useProfessors } from '@/hooks/useProfessors';

const CATEGORIES = [
  { value: 'student', label: 'Étudiant' },
  { value: 'parent', label: 'Parent' },
  { value: 'talent', label: 'Talent (sportif/artiste)' },
];

const PROGRAMS = [
  { value: 'prepa-ecg', label: 'Prépa ECG' },
  { value: 'prepa-mpsi', label: 'Prépa MPSI' },
  { value: 'school-talents', label: 'School Talents' },
];

const emptyFormData: CreateTestimonialData = {
  author_first_name: '',
  author_last_name: '',
  quote: '',
  role: '',
  school_integrated: '',
  year: '',
  category: 'student',
  program: null,
  professor_id: null,
  photo_url: null,
  featured: false,
  status: 'active',
  sort_order: 0,
};

const AdminTemoignages = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [deleteTestimonialId, setDeleteTestimonialId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateTestimonialData>(emptyFormData);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterProgram, setFilterProgram] = useState<string>('all');
  const [filterProfessor, setFilterProfessor] = useState<string>('all');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const { data: testimonials, isLoading } = useTestimonials();
  const { data: professors } = useProfessors(undefined, { includeInactive: true });
  const createTestimonial = useCreateTestimonial();
  const updateTestimonial = useUpdateTestimonial();
  const deleteTestimonial = useDeleteTestimonial();
  const uploadPhoto = useUploadTestimonialPhoto();

  const handleOpenDialog = (testimonial?: Testimonial) => {
    if (testimonial) {
      setEditingTestimonial(testimonial);
      setFormData({
        author_first_name: testimonial.author_first_name,
        author_last_name: testimonial.author_last_name,
        quote: testimonial.quote,
        role: testimonial.role || '',
        school_integrated: testimonial.school_integrated || '',
        year: testimonial.year || '',
        category: testimonial.category,
        program: testimonial.program,
        professor_id: testimonial.professor_id,
        photo_url: testimonial.photo_url,
        featured: testimonial.featured,
        status: testimonial.status,
        sort_order: testimonial.sort_order,
      });
      setPhotoPreview(testimonial.photo_url);
    } else {
      setEditingTestimonial(null);
      setFormData(emptyFormData);
      setPhotoPreview(null);
    }
    setPhotoFile(null);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingTestimonial(null);
    setFormData(emptyFormData);
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setFormData({ ...formData, photo_url: null });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let photoUrl = formData.photo_url;

    // Upload new photo if selected
    if (photoFile) {
      try {
        photoUrl = await uploadPhoto.mutateAsync(photoFile);
      } catch {
        return;
      }
    }

    const dataToSubmit = {
      ...formData,
      photo_url: photoUrl,
      role: formData.role || null,
      school_integrated: formData.school_integrated || null,
      year: formData.year || null,
    };

    if (editingTestimonial) {
      await updateTestimonial.mutateAsync({
        id: editingTestimonial.id,
        ...dataToSubmit,
      });
    } else {
      await createTestimonial.mutateAsync(dataToSubmit);
    }

    handleCloseDialog();
  };

  const handleDelete = async () => {
    if (deleteTestimonialId) {
      await deleteTestimonial.mutateAsync(deleteTestimonialId);
      setDeleteTestimonialId(null);
    }
  };

  const handleToggleStatus = async (testimonial: Testimonial) => {
    await updateTestimonial.mutateAsync({
      id: testimonial.id,
      status: testimonial.status === 'active' ? 'inactive' : 'active',
    });
  };

  const handleToggleFeatured = async (testimonial: Testimonial) => {
    await updateTestimonial.mutateAsync({
      id: testimonial.id,
      featured: !testimonial.featured,
    });
  };

  // Filter testimonials
  const filteredTestimonials = testimonials?.filter((t) => {
    const matchesSearch =
      t.author_first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.author_last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.quote.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    const matchesProgram = filterProgram === 'all' || t.program === filterProgram;
    const matchesProfessor =
      filterProfessor === 'all' ||
      (filterProfessor === 'with' && t.professor_id) ||
      (filterProfessor === 'without' && !t.professor_id);

    return matchesSearch && matchesCategory && matchesProgram && matchesProfessor;
  });

  const getCategoryLabel = (category: string) => {
    return CATEGORIES.find((c) => c.value === category)?.label || category;
  };

  const getProgramLabel = (program: string | null) => {
    return PROGRAMS.find((p) => p.value === program)?.label || program || '-';
  };

  return (
    <AdminLayout
      title="Témoignages"
      description="Gérez les témoignages des étudiants, parents et talents"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-6">
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Catégorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes catégories</SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterProgram} onValueChange={setFilterProgram}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Programme" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous programmes</SelectItem>
              {PROGRAMS.map((prog) => (
                <SelectItem key={prog.value} value={prog.value}>
                  {prog.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterProfessor} onValueChange={setFilterProfessor}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Lié à un prof" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="with">Lié à un professeur</SelectItem>
              <SelectItem value="without">Témoignage général</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-card border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-2xl font-bold">{testimonials?.length || 0}</p>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Étudiants</p>
          <p className="text-2xl font-bold">
            {testimonials?.filter((t) => t.category === 'student').length || 0}
          </p>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Parents</p>
          <p className="text-2xl font-bold">
            {testimonials?.filter((t) => t.category === 'parent').length || 0}
          </p>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Liés à un prof</p>
          <p className="text-2xl font-bold">
            {testimonials?.filter((t) => t.professor_id).length || 0}
          </p>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Photo</TableHead>
                <TableHead>Auteur</TableHead>
                <TableHead className="max-w-xs">Témoignage</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Programme</TableHead>
                <TableHead>Professeur</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTestimonials?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    Aucun témoignage trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredTestimonials?.map((testimonial) => (
                  <TableRow key={testimonial.id}>
                    <TableCell>
                      {testimonial.photo_url ? (
                        <img
                          src={testimonial.photo_url}
                          alt={testimonial.author_first_name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      <div>
                        {testimonial.author_first_name} {testimonial.author_last_name}
                      </div>
                      {testimonial.role && (
                        <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <p className="truncate text-sm text-muted-foreground">
                        "{testimonial.quote.substring(0, 80)}..."
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{getCategoryLabel(testimonial.category)}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{getProgramLabel(testimonial.program)}</span>
                    </TableCell>
                    <TableCell>
                      {testimonial.professor ? (
                        <Badge variant="secondary" className="gap-1">
                          <GraduationCap className="h-3 w-3" />
                          {testimonial.professor.name}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">Général</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={testimonial.status === 'active'}
                          onCheckedChange={() => handleToggleStatus(testimonial)}
                        />
                        {testimonial.featured && (
                          <Badge className="bg-amber-500">★</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(testimonial)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTestimonialId(testimonial.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Quote className="h-5 w-5" />
              {editingTestimonial ? 'Modifier le témoignage' : 'Ajouter un témoignage'}
            </DialogTitle>
            <DialogDescription>
              {editingTestimonial
                ? 'Modifiez les informations du témoignage'
                : 'Créez un nouveau témoignage'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Photo upload */}
            <div className="space-y-2">
              <Label>Photo de l'auteur</Label>
              <div className="flex items-center gap-4">
                {photoPreview ? (
                  <div className="relative">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="w-20 h-20 rounded-full object-cover border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={handleRemovePhoto}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center border">
                    <User className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <Label
                    htmlFor="photo-upload"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-muted transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    Choisir une photo
                  </Label>
                  <Input
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                </div>
              </div>
            </div>

            {/* Author info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="author_first_name">Prénom *</Label>
                <Input
                  id="author_first_name"
                  value={formData.author_first_name}
                  onChange={(e) =>
                    setFormData({ ...formData, author_first_name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="author_last_name">Nom *</Label>
                <Input
                  id="author_last_name"
                  value={formData.author_last_name}
                  onChange={(e) =>
                    setFormData({ ...formData, author_last_name: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            {/* Quote */}
            <div className="space-y-2">
              <Label htmlFor="quote">Témoignage *</Label>
              <Textarea
                id="quote"
                value={formData.quote}
                onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                rows={5}
                required
              />
            </div>

            {/* Role & School */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Rôle / Spécialité</Label>
                <Input
                  id="role"
                  value={formData.role || ''}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="Ex: Maths Appli / HGG"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school_integrated">École intégrée</Label>
                <Input
                  id="school_integrated"
                  value={formData.school_integrated || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, school_integrated: e.target.value })
                  }
                  placeholder="Ex: HEC Paris"
                />
              </div>
            </div>

            {/* Category & Program */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Catégorie *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Programme</Label>
                <Select
                  value={formData.program || 'none'}
                  onValueChange={(value) =>
                    setFormData({ ...formData, program: value === 'none' ? null : value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun</SelectItem>
                    {PROGRAMS.map((prog) => (
                      <SelectItem key={prog.value} value={prog.value}>
                        {prog.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Professor link & Year */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Lié à un professeur</Label>
                <Select
                  value={formData.professor_id || 'none'}
                  onValueChange={(value) =>
                    setFormData({ ...formData, professor_id: value === 'none' ? null : value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun (témoignage général)</SelectItem>
                    {professors?.map((prof) => (
                      <SelectItem key={prof.id} value={prof.id}>
                        {prof.name} - {prof.subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Année</Label>
                <Input
                  id="year"
                  value={formData.year || ''}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  placeholder="Ex: 2024"
                />
              </div>
            </div>

            {/* Featured & Sort order */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Switch
                  id="featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                />
                <Label htmlFor="featured">Mise en avant (featured)</Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sort_order">Ordre d'affichage</Label>
                <Input
                  id="sort_order"
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) =>
                    setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={createTestimonial.isPending || updateTestimonial.isPending || uploadPhoto.isPending}
              >
                {(createTestimonial.isPending || updateTestimonial.isPending || uploadPhoto.isPending) && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                {editingTestimonial ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTestimonialId} onOpenChange={() => setDeleteTestimonialId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce témoignage ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminTemoignages;
