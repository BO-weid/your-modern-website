import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Search, Image, Link2, Clock, AlertCircle, CheckCircle2, Eye, Calendar, FileText } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ImageUpload from '@/components/admin/ImageUpload';
import FormationTagsSelect, { FORMATION_TAGS } from '@/components/admin/FormationTagsSelect';
import WysiwygEditor from '@/components/admin/WysiwygEditor';
import BlogArticlePreview from '@/components/admin/BlogArticlePreview';
import AdminBlogStats from '@/components/admin/AdminBlogStats';
import AdminBlogTopics from '@/components/admin/AdminBlogTopics';

const AdminBlog = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Pending topic proposals count (shown as a badge on the Propositions tab).
  const { data: pendingProposals = 0 } = useQuery({
    queryKey: ['blog-pending-proposals-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('blog_topic_proposals')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (error) throw error;
      return count ?? 0;
    },
  });

  // Form state for live preview
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    status: 'draft',
    meta_title: '',
    meta_description: '',
    featured_image: '',
    tags: [] as string[],
    formation_tags: [] as string[],
    scheduled_at: '',
  });

  const [tagInput, setTagInput] = useState('');

  // Reset form when dialog opens/closes or editing post changes
  useEffect(() => {
    if (editingPost) {
      setFormData({
        title: editingPost.title || '',
        slug: editingPost.slug || '',
        excerpt: editingPost.excerpt || '',
        content: editingPost.content || '',
        status: editingPost.status || 'draft',
        meta_title: editingPost.meta_title || '',
        meta_description: editingPost.meta_description || '',
        featured_image: editingPost.featured_image || '',
        tags: editingPost.tags || [],
        formation_tags: editingPost.formation_tags || [],
        scheduled_at: editingPost.scheduled_at 
          ? new Date(editingPost.scheduled_at).toISOString().slice(0, 16) 
          : '',
      });
    } else {
      setFormData({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        status: 'draft',
        meta_title: '',
        meta_description: '',
        featured_image: '',
        tags: [],
        formation_tags: [],
        scheduled_at: '',
      });
    }
    setTagInput('');
  }, [editingPost, isDialogOpen]);

  // Auto-generate slug from title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  // Calculate reading time
  const readingTime = useMemo(() => {
    const words = formData.content.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200); // Average reading speed
    return minutes;
  }, [formData.content]);

  // SEO score calculation
  const seoScore = useMemo(() => {
    let score = 0;
    const issues: string[] = [];
    const successes: string[] = [];

    // Title checks
    if (formData.meta_title) {
      if (formData.meta_title.length >= 30 && formData.meta_title.length <= 60) {
        score += 20;
        successes.push('Meta title de longueur optimale');
      } else if (formData.meta_title.length > 0) {
        score += 10;
        issues.push('Meta title: visez 30-60 caractères');
      }
    } else {
      issues.push('Meta title manquant');
    }

    // Description checks
    if (formData.meta_description) {
      if (formData.meta_description.length >= 120 && formData.meta_description.length <= 160) {
        score += 20;
        successes.push('Meta description de longueur optimale');
      } else if (formData.meta_description.length > 0) {
        score += 10;
        issues.push('Meta description: visez 120-160 caractères');
      }
    } else {
      issues.push('Meta description manquante');
    }

    // Featured image
    if (formData.featured_image) {
      score += 20;
      successes.push('Image mise en avant présente');
    } else {
      issues.push('Image mise en avant manquante');
    }

    // Content length
    const wordCount = formData.content.trim().split(/\s+/).length;
    if (wordCount >= 300) {
      score += 20;
      successes.push('Contenu suffisamment long');
    } else if (wordCount >= 100) {
      score += 10;
      issues.push('Contenu: visez au moins 300 mots');
    } else {
      issues.push('Contenu trop court');
    }

    // Slug
    if (formData.slug) {
      score += 10;
      successes.push('URL personnalisée définie');
    }

    // Tags
    if (formData.tags.length > 0 || formData.formation_tags.length > 0) {
      score += 10;
      successes.push('Tags ajoutés');
    } else {
      issues.push('Aucun tag ajouté');
    }

    return { score, issues, successes };
  }, [formData]);

  const { data: posts, isLoading } = useQuery({
    queryKey: ['admin-blog-posts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (post: typeof formData) => {
      const slug = post.slug || generateSlug(post.title);
      const isScheduled = post.status === 'scheduled' && post.scheduled_at;
      
      const { error } = await supabase.from('blog_posts').insert({
        title: post.title,
        slug,
        excerpt: post.excerpt,
        content: post.content,
        status: isScheduled ? 'scheduled' : post.status,
        meta_title: post.meta_title,
        meta_description: post.meta_description,
        featured_image: post.featured_image,
        tags: post.tags,
        formation_tags: post.formation_tags,
        scheduled_at: isScheduled ? new Date(post.scheduled_at).toISOString() : null,
        published_at: post.status === 'published' ? new Date().toISOString() : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      setIsDialogOpen(false);
      toast({ title: 'Article créé avec succès' });
    },
    onError: (error: any) => {
      toast({ variant: 'destructive', title: 'Erreur lors de la création', description: error.message });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (post: typeof formData & { id: string }) => {
      const isScheduled = post.status === 'scheduled' && post.scheduled_at;
      
      const { error } = await supabase
        .from('blog_posts')
        .update({
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          status: isScheduled ? 'scheduled' : post.status,
          meta_title: post.meta_title,
          meta_description: post.meta_description,
          featured_image: post.featured_image,
          tags: post.tags,
          formation_tags: post.formation_tags,
          scheduled_at: isScheduled ? new Date(post.scheduled_at).toISOString() : null,
          published_at: post.status === 'published' && !editingPost?.published_at 
            ? new Date().toISOString() 
            : editingPost?.published_at,
        })
        .eq('id', post.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      setIsDialogOpen(false);
      setEditingPost(null);
      toast({ title: 'Article mis à jour' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('blog_posts').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      toast({ title: 'Article supprimé' });
    },
  });

  const filteredPosts = posts?.filter(post => 
    post.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPost) {
      updateMutation.mutate({ ...formData, id: editingPost.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleTitleChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      title: value,
      slug: prev.slug || generateSlug(value), // Auto-generate only if slug is empty
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }));
  };

  const getSeoScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  // Helper to get formation tag labels
  const getFormationTagLabels = (tags: string[]) => {
    return tags
      .map(tag => FORMATION_TAGS.find(ft => ft.value === tag)?.label)
      .filter(Boolean);
  };

  // Get status display info
  const getStatusDisplay = (post: any) => {
    if (post.status === 'scheduled' && post.scheduled_at) {
      const scheduledDate = new Date(post.scheduled_at);
      const now = new Date();
      if (scheduledDate > now) {
        return {
          label: `Planifié ${scheduledDate.toLocaleDateString('fr-FR')} à ${scheduledDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
          className: 'bg-blue-500/10 text-blue-400'
        };
      }
    }
    switch (post.status) {
      case 'published':
        return { label: 'Publié', className: 'bg-green-500/10 text-green-400' };
      case 'draft':
        return { label: 'Brouillon', className: 'bg-yellow-500/10 text-yellow-400' };
      case 'archived':
        return { label: 'Archivé', className: 'bg-gray-500/10 text-gray-400' };
      default:
        return { label: post.status, className: 'bg-gray-500/10 text-gray-400' };
    }
  };

  return (
    <AdminLayout title="Blog" description="Gérez vos articles de blog">
      <Tabs defaultValue="articles" className="w-full">
        <TabsList className="bg-[hsl(220,20%,18%)] mb-6">
          <TabsTrigger value="articles">Articles</TabsTrigger>
          <TabsTrigger value="stats">Statistiques</TabsTrigger>
          <TabsTrigger value="topics" className="flex items-center gap-2">
            Propositions
            {pendingProposals > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-primary text-primary-foreground text-xs">
                {pendingProposals}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="articles">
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
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setEditingPost(null); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvel article
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground font-serif flex items-center gap-3">
                {editingPost ? "Modifier l'article" : 'Nouvel article'}
                <span className={`text-sm font-normal ${getSeoScoreColor(seoScore.score)}`}>
                  Score SEO: {seoScore.score}%
                </span>
              </DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="content" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-[hsl(220,20%,18%)]">
                <TabsTrigger value="content">Contenu</TabsTrigger>
                <TabsTrigger value="seo">SEO</TabsTrigger>
                <TabsTrigger value="preview">Google/Social</TabsTrigger>
                <TabsTrigger value="article" className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  Article
                </TabsTrigger>
              </TabsList>
              
              <form onSubmit={handleSubmit}>
                <TabsContent value="content" className="space-y-4 mt-4">
                  {/* Title */}
                  <div className="space-y-2">
                    <Label htmlFor="title">Titre *</Label>
                    <Input 
                      id="title" 
                      value={formData.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      required 
                      className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" 
                    />
                  </div>

                  {/* Slug */}
                  <div className="space-y-2">
                    <Label htmlFor="slug" className="flex items-center gap-2">
                      <Link2 className="h-4 w-4" />
                      URL (slug) *
                    </Label>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">/blog/</span>
                      <Input 
                        id="slug" 
                        value={formData.slug}
                        onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))}
                        placeholder="mon-article"
                        className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] flex-1" 
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Personnalisez l'URL pour conserver les liens de votre ancien site
                    </p>
                  </div>

                  {/* Featured Image - Now with drag and drop */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Image className="h-4 w-4" />
                      Image mise en avant
                    </Label>
                    <ImageUpload
                      value={formData.featured_image}
                      onChange={(url) => setFormData(prev => ({ ...prev, featured_image: url }))}
                    />
                  </div>

                  {/* Excerpt */}
                  <div className="space-y-2">
                    <Label htmlFor="excerpt">Extrait (chapô)</Label>
                    <Textarea 
                      id="excerpt" 
                      value={formData.excerpt}
                      onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
                      rows={2} 
                      placeholder="Résumé de l'article pour les listes et les partages..."
                      className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" 
                    />
                  </div>

                  {/* Content - Markdown Editor */}
                  <div className="space-y-2">
                    <Label className="flex items-center justify-between">
                      <span>Contenu</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {readingTime} min de lecture
                      </span>
                    </Label>
                    <WysiwygEditor
                      value={formData.content}
                      onChange={(content) => setFormData(prev => ({ ...prev, content }))}
                      placeholder="Rédigez votre article..."
                    />
                  </div>

                  {/* Formation Tags - New section */}
                  <FormationTagsSelect
                    value={formData.formation_tags}
                    onChange={(tags) => setFormData(prev => ({ ...prev, formation_tags: tags }))}
                  />

                  {/* Category Tags */}
                  <div className="space-y-2">
                    <Label>Tags de catégorie</Label>
                    <div className="flex gap-2">
                      <Input 
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                        placeholder="Ajouter un tag..."
                        className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] flex-1" 
                      />
                      <Button type="button" variant="outline" onClick={addTag}>
                        Ajouter
                      </Button>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {formData.tags.map(tag => (
                          <Badge 
                            key={tag} 
                            variant="secondary" 
                            className="cursor-pointer hover:bg-destructive/20"
                            onClick={() => removeTag(tag)}
                          >
                            {tag} ×
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Status and Scheduling */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="status">Statut</Label>
                      <Select 
                        value={formData.status} 
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          status: value,
                          scheduled_at: value !== 'scheduled' ? '' : prev.scheduled_at
                        }))}
                      >
                        <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Brouillon</SelectItem>
                          <SelectItem value="published">Publier maintenant</SelectItem>
                          <SelectItem value="scheduled">Planifier la publication</SelectItem>
                          <SelectItem value="archived">Archivé</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Scheduling Date/Time */}
                    {formData.status === 'scheduled' && (
                      <div className="space-y-2">
                        <Label htmlFor="scheduled_at" className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          Date et heure de publication
                        </Label>
                        <Input 
                          id="scheduled_at"
                          type="datetime-local"
                          value={formData.scheduled_at}
                          onChange={(e) => setFormData(prev => ({ ...prev, scheduled_at: e.target.value }))}
                          min={new Date().toISOString().slice(0, 16)}
                          className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
                          required={formData.status === 'scheduled'}
                        />
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="seo" className="space-y-4 mt-4">
                  {/* Meta Title */}
                  <div className="space-y-2">
                    <Label htmlFor="meta_title" className="flex items-center justify-between">
                      <span>Meta Title</span>
                      <span className={`text-xs ${
                        formData.meta_title.length > 60 ? 'text-red-400' : 
                        formData.meta_title.length >= 30 ? 'text-green-400' : 'text-yellow-400'
                      }`}>
                        {formData.meta_title.length}/60 caractères
                      </span>
                    </Label>
                    <Input 
                      id="meta_title" 
                      value={formData.meta_title}
                      onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))}
                      placeholder={formData.title || 'Titre de la page pour Google'}
                      className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" 
                    />
                    <p className="text-xs text-muted-foreground">
                      Idéal: 30-60 caractères. Inclure le mot-clé principal.
                    </p>
                  </div>

                  {/* Meta Description */}
                  <div className="space-y-2">
                    <Label htmlFor="meta_description" className="flex items-center justify-between">
                      <span>Meta Description</span>
                      <span className={`text-xs ${
                        formData.meta_description.length > 160 ? 'text-red-400' : 
                        formData.meta_description.length >= 120 ? 'text-green-400' : 'text-yellow-400'
                      }`}>
                        {formData.meta_description.length}/160 caractères
                      </span>
                    </Label>
                    <Textarea 
                      id="meta_description" 
                      value={formData.meta_description}
                      onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
                      rows={3} 
                      placeholder="Description qui apparaîtra dans les résultats Google..."
                      className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]" 
                    />
                    <p className="text-xs text-muted-foreground">
                      Idéal: 120-160 caractères. Doit inciter au clic.
                    </p>
                  </div>

                  {/* SEO Checklist */}
                  <div className="p-4 rounded-lg bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,20%)]">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      Checklist SEO
                      <span className={`text-sm ${getSeoScoreColor(seoScore.score)}`}>
                        ({seoScore.score}%)
                      </span>
                    </h4>
                    <div className="space-y-2">
                      {seoScore.successes.map((success, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-green-400">
                          <CheckCircle2 className="h-4 w-4" />
                          {success}
                        </div>
                      ))}
                      {seoScore.issues.map((issue, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-yellow-400">
                          <AlertCircle className="h-4 w-4" />
                          {issue}
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="preview" className="space-y-4 mt-4">
                  {/* Google SERP Preview */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      Aperçu Google
                    </Label>
                    <div className="p-4 rounded-lg bg-white text-black">
                      <div className="text-xs text-gray-600 mb-1">
                        weid.fr › blog › {formData.slug || 'article'}
                      </div>
                      <div className="text-blue-700 text-lg hover:underline cursor-pointer">
                        {formData.meta_title || formData.title || "Titre de l'article"}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {formData.meta_description || formData.excerpt || "Description de l'article qui apparaîtra dans les résultats de recherche Google..."}
                      </div>
                    </div>
                  </div>

                  {/* Social Media Preview */}
                  <div className="space-y-2">
                    <Label>Aperçu réseaux sociaux (Facebook/LinkedIn)</Label>
                    <div className="rounded-lg overflow-hidden border border-[hsl(220,20%,25%)] max-w-md">
                      {formData.featured_image ? (
                        <div className="aspect-[1.91/1] bg-[hsl(220,20%,20%)]">
                          <img 
                            src={formData.featured_image} 
                            alt="Preview" 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/placeholder.svg';
                            }}
                          />
                        </div>
                      ) : (
                        <div className="aspect-[1.91/1] bg-[hsl(220,20%,20%)] flex items-center justify-center text-muted-foreground">
                          <Image className="h-12 w-12 opacity-50" />
                        </div>
                      )}
                      <div className="p-3 bg-[hsl(220,20%,18%)]">
                        <div className="text-xs text-muted-foreground uppercase">weid.fr</div>
                        <div className="font-medium mt-1 line-clamp-2">
                          {formData.meta_title || formData.title || "Titre de l'article"}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {formData.meta_description || formData.excerpt || "Description de l'article..."}
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Article Preview Tab - Full article rendering */}
                <TabsContent value="article" className="mt-4">
                  <div className="border border-[hsl(220,20%,25%)] rounded-xl overflow-hidden max-h-[600px] overflow-y-auto">
                    <BlogArticlePreview 
                      formData={formData}
                      readingTime={readingTime}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Aperçu fidèle de l'article tel qu'il apparaîtra sur le site
                  </p>
                </TabsContent>

                <div className="flex justify-end gap-2 pt-6 border-t border-[hsl(220,20%,20%)] mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    {formData.status === 'scheduled' 
                      ? 'Planifier' 
                      : editingPost 
                        ? 'Mettre à jour' 
                        : 'Créer'
                    }
                  </Button>
                </div>
              </form>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Chargement...</div>
          ) : filteredPosts && filteredPosts.length > 0 ? (
            <div className="divide-y divide-[hsl(220,20%,20%)]">
              {filteredPosts.map((post: any) => {
                const statusDisplay = getStatusDisplay(post);
                return (
                  <div key={post.id} className="p-4 flex items-center gap-4 hover:bg-[hsl(220,20%,16%)]">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[hsl(220,20%,20%)] flex-shrink-0">
                      {post.featured_image ? (
                        <img 
                          src={post.featured_image} 
                          alt={post.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Image className="h-6 w-6 text-muted-foreground/50" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{post.title}</h3>
                      <p className="text-sm text-muted-foreground truncate">/blog/{post.slug}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusDisplay.className}`}>
                          {statusDisplay.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(post.created_at).toLocaleDateString('fr-FR')}
                        </span>
                        {/* Formation tags */}
                        {post.formation_tags && post.formation_tags.length > 0 && (
                          <div className="flex gap-1">
                            {getFormationTagLabels(post.formation_tags).map((label: any) => (
                              <Badge key={label} variant="default" className="text-xs bg-primary/20 text-primary">
                                {label}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {/* Category tags */}
                        {post.tags && post.tags.length > 0 && (
                          <div className="flex gap-1">
                            {post.tags.slice(0, 2).map((tag: string) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {post.tags.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{post.tags.length - 2}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button size="icon" variant="ghost" onClick={() => { setEditingPost(post); setIsDialogOpen(true); }}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate(post.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">Aucun article</div>
          )}
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="stats">
          <AdminBlogStats />
        </TabsContent>

        <TabsContent value="topics">
          <AdminBlogTopics />
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminBlog;
