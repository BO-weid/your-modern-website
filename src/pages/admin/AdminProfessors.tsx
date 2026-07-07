import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  Plus, Edit, Trash2, User, Quote, GraduationCap,
  MessageSquare, Eye, EyeOff, ChevronDown, Search, Filter, Users,
  KeyRound, Shield, Loader2, CheckCircle2, XCircle, BookOpen
} from 'lucide-react';
import { toast } from 'sonner';
import {
  useProfessors,
  useProfessorTestimonials,
  useCreateProfessor,
  useUpdateProfessor,
  useDeleteProfessor,
  useCreateProfessorTestimonial,
  useUpdateProfessorTestimonial,
  useDeleteProfessorTestimonial,
  Professor,
  ProfessorTestimonial,
} from '@/hooks/useProfessors';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const PROGRAMS = [
  { value: 'prepa-ecg', label: 'Prépa ECG', color: 'bg-blue-500' },
  { value: 'prepa-mpsi', label: 'Prépa Scientifique', color: 'bg-purple-500' },
  { value: 'school-talents', label: 'WeiD School Talents', color: 'bg-amber-500' },
];

const ProfessorForm = ({ 
  professor, 
  onSubmit, 
  onCancel,
  isLoading 
}: { 
  professor?: Professor | null;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isLoading: boolean;
}) => {
  const [formData, setFormData] = useState({
    name: professor?.name || '',
    slug: professor?.slug || '',
    title: professor?.title || '',
    subject: professor?.subject || '',
    program: professor?.program || '',
    programs: professor?.programs || [],
    bio: professor?.bio || '',
    qualifications: professor?.qualifications || '',
    photo_url: professor?.photo_url || '',
    sort_order: professor?.sort_order || 0,
    status: professor?.status || 'active',
  });

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: prev.slug || generateSlug(name),
    }));
  };

  const toggleProgram = (programValue: string) => {
    setFormData(prev => {
      const currentPrograms = prev.programs || [];
      const newPrograms = currentPrograms.includes(programValue)
        ? currentPrograms.filter(p => p !== programValue)
        : [...currentPrograms, programValue];
      
      // Keep program field in sync (first program in array)
      return {
        ...prev,
        programs: newPrograms,
        program: newPrograms[0] || '',
      };
    });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Nom *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleNameChange(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="slug">Slug *</Label>
          <Input
            id="slug"
            value={formData.slug}
            onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
            required
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Titre</Label>
          <Input
            id="title"
            placeholder="ex: Professeur de Mathématiques"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          />
        </div>
        <div>
          <Label htmlFor="subject">Matière</Label>
          <Input
            id="subject"
            placeholder="ex: Mathématiques"
            value={formData.subject}
            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
          />
        </div>
      </div>

      <div>
        <Label className="mb-3 block">Programmes</Label>
        <div className="flex flex-wrap gap-3">
          {PROGRAMS.map(p => (
            <label 
              key={p.value} 
              className="flex items-center gap-2 cursor-pointer p-2 rounded-lg border hover:bg-muted/50 transition-colors"
            >
              <Checkbox
                checked={formData.programs?.includes(p.value) || false}
                onCheckedChange={() => toggleProgram(p.value)}
              />
              <span className="text-sm">{p.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="status">Statut</Label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Actif</SelectItem>
              <SelectItem value="inactive">Inactif</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="sort_order">Ordre d'affichage</Label>
          <Input
            id="sort_order"
            type="number"
            value={formData.sort_order}
            onChange={(e) => setFormData(prev => ({ ...prev, sort_order: parseInt(e.target.value) || 0 }))}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="photo_url">URL de la photo</Label>
        <Input
          id="photo_url"
          placeholder="https://..."
          value={formData.photo_url}
          onChange={(e) => setFormData(prev => ({ ...prev, photo_url: e.target.value }))}
        />
      </div>

      <div>
        <Label htmlFor="bio">Biographie</Label>
        <Textarea
          id="bio"
          placeholder="Description du professeur..."
          value={formData.bio}
          onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
          rows={4}
        />
      </div>

      <div>
        <Label htmlFor="qualifications">Qualifications</Label>
        <Textarea
          id="qualifications"
          placeholder="Diplômes, parcours..."
          value={formData.qualifications}
          onChange={(e) => setFormData(prev => ({ ...prev, qualifications: e.target.value }))}
          rows={2}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Enregistrement...' : professor ? 'Mettre à jour' : 'Créer'}
        </Button>
      </div>
    </form>
  );
};

const TestimonialForm = ({ 
  testimonial,
  professors,
  onSubmit, 
  onCancel,
  isLoading 
}: { 
  testimonial?: ProfessorTestimonial | null;
  professors: Professor[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isLoading: boolean;
}) => {
  const [formData, setFormData] = useState({
    professor_id: testimonial?.professor_id || '',
    student_name: testimonial?.student_name || '',
    student_role: testimonial?.student_role || '',
    school_integrated: testimonial?.school_integrated || '',
    quote: testimonial?.quote || '',
    year: testimonial?.year || new Date().getFullYear().toString(),
    student_photo_url: testimonial?.student_photo_url || '',
    featured: testimonial?.featured || false,
    sort_order: testimonial?.sort_order || 0,
    status: testimonial?.status || 'active',
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-4">
      <div>
        <Label htmlFor="professor_id">Professeur *</Label>
        <Select
          value={formData.professor_id}
          onValueChange={(value) => setFormData(prev => ({ ...prev, professor_id: value }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Sélectionner un professeur" />
          </SelectTrigger>
          <SelectContent>
            {professors.map(p => (
              <SelectItem key={p.id} value={p.id}>
                {p.name} {p.subject && `(${p.subject})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="student_name">Nom de l'étudiant *</Label>
          <Input
            id="student_name"
            value={formData.student_name}
            onChange={(e) => setFormData(prev => ({ ...prev, student_name: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="school_integrated">École intégrée</Label>
          <Input
            id="school_integrated"
            placeholder="ex: ESSEC 2025"
            value={formData.school_integrated}
            onChange={(e) => setFormData(prev => ({ ...prev, school_integrated: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="student_role">Filière</Label>
          <Input
            id="student_role"
            placeholder="ex: Maths Appli / HGG"
            value={formData.student_role}
            onChange={(e) => setFormData(prev => ({ ...prev, student_role: e.target.value }))}
          />
        </div>
        <div>
          <Label htmlFor="year">Année</Label>
          <Input
            id="year"
            value={formData.year}
            onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="quote">Témoignage *</Label>
        <Textarea
          id="quote"
          placeholder="Le témoignage de l'étudiant..."
          value={formData.quote}
          onChange={(e) => setFormData(prev => ({ ...prev, quote: e.target.value }))}
          rows={4}
          required
        />
      </div>

      <div>
        <Label htmlFor="student_photo_url">URL de la photo de l'étudiant</Label>
        <Input
          id="student_photo_url"
          placeholder="https://..."
          value={formData.student_photo_url}
          onChange={(e) => setFormData(prev => ({ ...prev, student_photo_url: e.target.value }))}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="status">Statut</Label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Actif</SelectItem>
              <SelectItem value="inactive">Inactif</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="featured">Mise en avant</Label>
          <Select
            value={formData.featured ? 'true' : 'false'}
            onValueChange={(value) => setFormData(prev => ({ ...prev, featured: value === 'true' }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Oui</SelectItem>
              <SelectItem value="false">Non</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="sort_order">Ordre</Label>
          <Input
            id="sort_order"
            type="number"
            value={formData.sort_order}
            onChange={(e) => setFormData(prev => ({ ...prev, sort_order: parseInt(e.target.value) || 0 }))}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Enregistrement...' : testimonial ? 'Mettre à jour' : 'Créer'}
        </Button>
      </div>
    </form>
  );
};

// --- Professor Account & Filières Management ---

const useProfessorFilieres = (professorId: string | undefined) => {
  return useQuery({
    queryKey: ['professor-filieres', professorId],
    queryFn: async () => {
      if (!professorId) return [];
      const { data, error } = await supabase
        .from('professor_filieres')
        .select('*')
        .eq('professor_id', professorId);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!professorId,
  });
};

const ProfessorAccountSection = ({ professor }: { professor: Professor }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const queryClient = useQueryClient();

  // Check if professor has a user_id (account linked)
  const { data: professorDetail } = useQuery({
    queryKey: ['professor-detail-account', professor.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('professors')
        .select('user_id')
        .eq('id', professor.id)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const hasAccount = !!professorDetail?.user_id;

  // Filières référentes
  const { data: filieres = [] } = useProfessorFilieres(professor.id);

  const toggleFiliere = useMutation({
    mutationFn: async ({ program, add }: { program: string; add: boolean }) => {
      if (add) {
        const { error } = await supabase
          .from('professor_filieres')
          .insert({ professor_id: professor.id, program });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('professor_filieres')
          .delete()
          .eq('professor_id', professor.id)
          .eq('program', program);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professor-filieres', professor.id] });
    },
    onError: (err: any) => {
      toast.error('Erreur: ' + err.message);
    },
  });

  const handleCreateAccount = async () => {
    if (!email || !password) {
      toast.error('Email et mot de passe requis');
      return;
    }
    if (password.length < 6) {
      toast.error('Le mot de passe doit faire au moins 6 caractères');
      return;
    }

    setIsCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-professor-account', {
        body: {
          professorId: professor.id,
          email,
          password,
        },
      });

      if (error) {
        // FunctionsHttpError — extract message from context if available
        const errMsg = error?.message || error?.context?.body || 'Erreur lors de l\'appel à la fonction';
        toast.error('Erreur: ' + errMsg);
        return;
      }
      if (data?.error) {
        toast.error('Erreur: ' + data.error);
        return;
      }

      toast.success(`Compte créé pour ${professor.name}`);
      setEmail('');
      setPassword('');
      queryClient.invalidateQueries({ queryKey: ['professor-detail-account', professor.id] });
    } catch (err: any) {
      console.error('create-professor-account error:', err);
      toast.error('Erreur: ' + (err?.message || 'Impossible de créer le compte'));
    } finally {
      setIsCreating(false);
    }
  };

  const filierePrograms = filieres.map((f: any) => f.program);

  return (
    <div className="border-t pt-4 mt-4 space-y-4">
      <h4 className="font-medium flex items-center gap-2">
        <Shield className="w-4 h-4 text-primary" />
        Compte & Accès portail
      </h4>

      {/* Account status */}
      <div className="flex items-center gap-2">
        {hasAccount ? (
          <Badge className="gap-1 bg-emerald-600">
            <CheckCircle2 className="w-3 h-3" />
            Compte actif
          </Badge>
        ) : (
          <Badge variant="secondary" className="gap-1">
            <XCircle className="w-3 h-3" />
            Aucun compte
          </Badge>
        )}
      </div>

      {/* Create account form (only if no account yet) */}
      {!hasAccount && (
        <div className="p-3 bg-muted/30 rounded-lg space-y-3">
          <p className="text-sm text-muted-foreground">
            Créer un compte pour donner accès au portail professeur
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor={`email-${professor.id}`} className="text-xs">Email</Label>
              <Input
                id={`email-${professor.id}`}
                type="email"
                placeholder="professeur@weid.fr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div>
              <Label htmlFor={`pwd-${professor.id}`} className="text-xs">Mot de passe</Label>
              <Input
                id={`pwd-${professor.id}`}
                type="text"
                placeholder="Min. 6 caractères"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-8 text-sm"
              />
            </div>
          </div>
          <Button
            size="sm"
            onClick={handleCreateAccount}
            disabled={isCreating || !email || !password}
            className="gap-1"
          >
            {isCreating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <KeyRound className="w-3 h-3" />
            )}
            Créer le compte
          </Button>
        </div>
      )}

      {/* Filières référentes */}
      <div>
        <h5 className="text-sm font-medium mb-2 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          Filières référentes (accès candidatures)
        </h5>
        <div className="flex flex-wrap gap-2">
          {PROGRAMS.map(p => {
            const isAssigned = filierePrograms.includes(p.value);
            return (
              <label
                key={p.value}
                className="flex items-center gap-2 cursor-pointer p-2 rounded-lg border hover:bg-muted/50 transition-colors text-sm"
              >
                <Checkbox
                  checked={isAssigned}
                  onCheckedChange={(checked) => {
                    toggleFiliere.mutate({ program: p.value, add: !!checked });
                  }}
                  disabled={!hasAccount}
                />
                <span className={!hasAccount ? 'text-muted-foreground' : ''}>{p.label}</span>
              </label>
            );
          })}
        </div>
        {!hasAccount && (
          <p className="text-xs text-muted-foreground mt-1">
            Créez d'abord un compte pour assigner des filières
          </p>
        )}
      </div>
    </div>
  );
};

const AdminProfessors = () => {
  const [activeTab, setActiveTab] = useState('professors');
  const [editingProfessor, setEditingProfessor] = useState<Professor | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<ProfessorTestimonial | null>(null);
  const [isCreatingProfessor, setIsCreatingProfessor] = useState(false);
  const [isCreatingTestimonial, setIsCreatingTestimonial] = useState(false);
  const [expandedProfessors, setExpandedProfessors] = useState<Set<string>>(new Set());
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [programFilter, setProgramFilter] = useState<string>('all');

  const { data: professors = [], isLoading: loadingProfessors } = useProfessors(undefined, { includeInactive: true });
  const { data: testimonials = [], isLoading: loadingTestimonials } = useProfessorTestimonials();

  const createProfessor = useCreateProfessor();
  const updateProfessor = useUpdateProfessor();
  const deleteProfessor = useDeleteProfessor();
  const createTestimonial = useCreateProfessorTestimonial();
  const updateTestimonial = useUpdateProfessorTestimonial();
  const deleteTestimonial = useDeleteProfessorTestimonial();

  // Computed: filtered professors
  const filteredProfessors = useMemo(() => {
    return professors.filter(prof => {
      // Search filter
      const matchesSearch = searchQuery === '' || 
        prof.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prof.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prof.title?.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Program filter
      const matchesProgram = programFilter === 'all' || 
        prof.programs?.includes(programFilter) ||
        prof.program === programFilter;
      
      return matchesSearch && matchesProgram;
    });
  }, [professors, searchQuery, programFilter]);

  // Stats by program
  const programStats = useMemo(() => {
    return PROGRAMS.map(p => ({
      ...p,
      count: professors.filter(prof => 
        prof.programs?.includes(p.value) || prof.program === p.value
      ).length
    }));
  }, [professors]);

  const handleCreateProfessor = (data: any) => {
    createProfessor.mutate(data, {
      onSuccess: () => setIsCreatingProfessor(false),
    });
  };

  const handleUpdateProfessor = (data: any) => {
    if (editingProfessor) {
      updateProfessor.mutate({ id: editingProfessor.id, ...data }, {
        onSuccess: () => setEditingProfessor(null),
      });
    }
  };

  const handleDeleteProfessor = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce professeur ? Tous ses témoignages seront également supprimés.')) {
      deleteProfessor.mutate(id);
    }
  };

  const handleCreateTestimonial = (data: any) => {
    createTestimonial.mutate(data, {
      onSuccess: () => setIsCreatingTestimonial(false),
    });
  };

  const handleUpdateTestimonial = (data: any) => {
    if (editingTestimonial) {
      updateTestimonial.mutate({ id: editingTestimonial.id, ...data }, {
        onSuccess: () => setEditingTestimonial(null),
      });
    }
  };

  const handleDeleteTestimonial = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce témoignage ?')) {
      deleteTestimonial.mutate(id);
    }
  };

  const toggleProfessorExpanded = (id: string) => {
    setExpandedProfessors(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getTestimonialsForProfessor = (professorId: string) => {
    return testimonials.filter(t => t.professor_id === professorId);
  };

  const getProgramBadges = (professor: Professor) => {
    const programs = professor.programs || (professor.program ? [professor.program] : []);
    return programs.map(p => {
      const config = PROGRAMS.find(prog => prog.value === p);
      return config ? { value: p, label: config.label, color: config.color } : null;
    }).filter(Boolean);
  };

  return (
    <AdminLayout
      title="Gestion des Professeurs"
      description="Gérez les profils des professeurs et les témoignages étudiants"
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setProgramFilter('all')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{professors.length}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        {programStats.map(stat => (
          <Card 
            key={stat.value} 
            className={`cursor-pointer hover:border-primary/50 transition-colors ${programFilter === stat.value ? 'border-primary' : ''}`}
            onClick={() => setProgramFilter(programFilter === stat.value ? 'all' : stat.value)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${stat.color} bg-opacity-20 flex items-center justify-center`}>
                  <GraduationCap className="w-5 h-5 text-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.count}</p>
                  <p className="text-xs text-muted-foreground truncate">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <TabsList>
            <TabsTrigger value="professors" className="gap-2">
              <User className="w-4 h-4" />
              Professeurs ({filteredProfessors.length})
            </TabsTrigger>
            <TabsTrigger value="testimonials" className="gap-2">
              <Quote className="w-4 h-4" />
              Témoignages ({testimonials.length})
            </TabsTrigger>
          </TabsList>
          
          {activeTab === 'professors' && (
            <Dialog open={isCreatingProfessor} onOpenChange={setIsCreatingProfessor}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Ajouter un professeur
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Nouveau professeur</DialogTitle>
                </DialogHeader>
                <ProfessorForm
                  onSubmit={handleCreateProfessor}
                  onCancel={() => setIsCreatingProfessor(false)}
                  isLoading={createProfessor.isPending}
                />
              </DialogContent>
            </Dialog>
          )}

          {activeTab === 'testimonials' && (
            <Dialog open={isCreatingTestimonial} onOpenChange={setIsCreatingTestimonial}>
              <DialogTrigger asChild>
                <Button className="gap-2" disabled={professors.length === 0}>
                  <Plus className="w-4 h-4" />
                  Ajouter un témoignage
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Nouveau témoignage</DialogTitle>
                </DialogHeader>
                <TestimonialForm
                  professors={professors}
                  onSubmit={handleCreateTestimonial}
                  onCancel={() => setIsCreatingTestimonial(false)}
                  isLoading={createTestimonial.isPending}
                />
              </DialogContent>
            </Dialog>
          )}
        </div>

        <TabsContent value="professors" className="space-y-4">
          {/* Search and Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par nom, matière..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={programFilter} onValueChange={setProgramFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrer par formation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les formations</SelectItem>
                {PROGRAMS.map(p => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loadingProfessors ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : filteredProfessors.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                {professors.length === 0 ? (
                  <>
                    <p>Aucun professeur enregistré</p>
                    <p className="text-sm">Commencez par ajouter un professeur</p>
                  </>
                ) : (
                  <>
                    <p>Aucun résultat trouvé</p>
                    <p className="text-sm">Modifiez vos critères de recherche</p>
                    <Button variant="outline" className="mt-4" onClick={() => { setSearchQuery(''); setProgramFilter('all'); }}>
                      Réinitialiser les filtres
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredProfessors.map((professor) => {
              const profTestimonials = getTestimonialsForProfessor(professor.id);
              const isExpanded = expandedProfessors.has(professor.id);
              const programBadges = getProgramBadges(professor);
              
              return (
                <Card key={professor.id}>
                  <Collapsible open={isExpanded} onOpenChange={() => toggleProfessorExpanded(professor.id)}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar className="w-14 h-14">
                            <AvatarImage src={professor.photo_url || ''} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {professor.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-lg">{professor.name}</CardTitle>
                              <Badge variant={professor.status === 'active' ? 'default' : 'secondary'}>
                                {professor.status === 'active' ? 'Actif' : 'Inactif'}
                              </Badge>
                            </div>
                            {professor.title && (
                              <p className="text-sm text-primary">{professor.title}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              {professor.subject && (
                                <Badge variant="outline">{professor.subject}</Badge>
                              )}
                              {programBadges.map((badge: any) => (
                                <Badge key={badge.value} className={`${badge.color} text-white text-xs`}>
                                  {badge.label}
                                </Badge>
                              ))}
                              <Badge variant="secondary" className="gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {profTestimonials.length}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Dialog open={editingProfessor?.id === professor.id} onOpenChange={(open) => !open && setEditingProfessor(null)}>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={() => setEditingProfessor(professor)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Modifier le professeur</DialogTitle>
                              </DialogHeader>
                              <ProfessorForm
                                professor={editingProfessor}
                                onSubmit={handleUpdateProfessor}
                                onCancel={() => setEditingProfessor(null)}
                                isLoading={updateProfessor.isPending}
                              />
                            </DialogContent>
                          </Dialog>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteProfessor(professor.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </Button>
                          </CollapsibleTrigger>
                        </div>
                      </div>
                    </CardHeader>
                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        {professor.bio && (
                          <p className="text-sm text-muted-foreground mb-4">{professor.bio}</p>
                        )}
                        
                        {profTestimonials.length > 0 && (
                          <div className="border-t pt-4 mt-4">
                            <h4 className="font-medium mb-3 flex items-center gap-2">
                              <Quote className="w-4 h-4 text-primary" />
                              Témoignages
                            </h4>
                            <div className="space-y-3">
                              {profTestimonials.map(t => (
                                <div key={t.id} className="p-3 bg-muted/30 rounded-lg text-sm">
                                  <p className="italic text-muted-foreground mb-2">"{t.quote}"</p>
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium">
                                      {t.student_name}
                                      {t.school_integrated && <span className="text-primary"> - {t.school_integrated}</span>}
                                    </span>
                                    <div className="flex gap-1">
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingTestimonial(t)}>
                                        <Edit className="w-3 h-3" />
                                      </Button>
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteTestimonial(t.id)}>
                                        <Trash2 className="w-3 h-3 text-destructive" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Compte & Accès portail */}
                        <ProfessorAccountSection professor={professor} />
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="testimonials" className="space-y-4">
          {loadingTestimonials ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : testimonials.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Quote className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Aucun témoignage enregistré</p>
                <p className="text-sm">Ajoutez d'abord un professeur, puis un témoignage</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {testimonials.map((testimonial: any) => (
                <Card key={testimonial.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {testimonial.student_photo_url && (
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={testimonial.student_photo_url} />
                              <AvatarFallback>
                                {testimonial.student_name.split(' ').map((n: string) => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                          )}
                          <div>
                            <p className="font-medium">{testimonial.student_name}</p>
                            <div className="flex items-center gap-2 text-sm">
                              {testimonial.school_integrated && (
                                <span className="text-primary">{testimonial.school_integrated}</span>
                              )}
                              {testimonial.student_role && (
                                <span className="text-muted-foreground">• {testimonial.student_role}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground italic mb-2">"{testimonial.quote}"</p>
                        <div className="flex items-center gap-2">
                          {testimonial.professor && (
                            <Badge variant="outline" className="gap-1">
                              <User className="w-3 h-3" />
                              {testimonial.professor.name}
                            </Badge>
                          )}
                          {testimonial.featured && (
                            <Badge className="gap-1">
                              <Eye className="w-3 h-3" />
                              Mis en avant
                            </Badge>
                          )}
                          <Badge variant={testimonial.status === 'active' ? 'default' : 'secondary'}>
                            {testimonial.status === 'active' ? 'Actif' : 'Inactif'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Dialog open={editingTestimonial?.id === testimonial.id} onOpenChange={(open) => !open && setEditingTestimonial(null)}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => setEditingTestimonial(testimonial)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Modifier le témoignage</DialogTitle>
                            </DialogHeader>
                            <TestimonialForm
                              testimonial={editingTestimonial}
                              professors={professors}
                              onSubmit={handleUpdateTestimonial}
                              onCancel={() => setEditingTestimonial(null)}
                              isLoading={updateTestimonial.isPending}
                            />
                          </DialogContent>
                        </Dialog>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteTestimonial(testimonial.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminProfessors;
