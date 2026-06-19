import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Plus, Edit, ExternalLink, Copy, Trash2, Eye, EyeOff, BarChart3, Users, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

type LandingPage = {
  id: string;
  title: string;
  slug: string;
  status: string;
  show_navbar: boolean;
  show_footer: boolean;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image: string | null;
  hero_cta_text: string | null;
  hero_images: any;
  sections: any;
  form_program: string | null;
  form_title: string | null;
  form_subtitle: string | null;
  form_source: string | null;
  email_template_id: string | null;
  meta_pixel_id: string | null;
  google_ads_id: string | null;
  google_ads_conversion_label: string | null;
  custom_scripts: string | null;
  default_utm_source: string | null;
  default_utm_medium: string | null;
  default_utm_campaign: string | null;
  meta_title: string | null;
  meta_description: string | null;
  brochure_highlights: string[] | null;
  scarcity_text: string | null;
  program_choices: Array<{ value: string; label: string; redirectTo?: string }> | null;
  created_at: string;
  updated_at: string;
};

const EMPTY_LANDING_PAGE: Partial<LandingPage> = {
  title: '',
  slug: '',
  status: 'draft',
  show_navbar: false,
  show_footer: false,
  hero_title: '',
  hero_subtitle: '',
  hero_image: '',
  hero_cta_text: 'Télécharger la brochure',
  hero_images: [],
  sections: [],
  form_program: 'school-talents',
  form_title: 'Recevoir la brochure',
  form_subtitle: '',
  form_source: '',
  email_template_id: null,
  meta_pixel_id: '',
  google_ads_id: '',
  google_ads_conversion_label: '',
  custom_scripts: '',
  default_utm_source: '',
  default_utm_medium: '',
  default_utm_campaign: '',
  meta_title: '',
  meta_description: '',
  brochure_highlights: null,
  scarcity_text: null,
  program_choices: null,
};

const programs = [
  { value: 'prepa-ecg', label: 'Prépa ECG' },
  { value: 'school-talents', label: 'WeiD School Talents' },
  { value: 'prepa-scientifique', label: 'Prépa Scientifique' },
  { value: 'programme-officiel-mpsi', label: 'Programme officiel MPSI' },
  { value: 'programme-officiel-ecg', label: 'Programme officiel ECG' },
  { value: 'comparatif-sportifs', label: 'Comparatif formations sportifs' },
];

const sectionTypes = [
  { value: 'text_image', label: 'Texte + Image' },
  { value: 'features', label: 'Arguments (grille)' },
  { value: 'stats', label: 'Chiffres clés' },
  { value: 'team', label: 'Équipe' },
  { value: 'testimonials', label: 'Témoignages' },
  { value: 'outcomes', label: 'Débouchés (tableau)' },
  { value: 'partners', label: 'Logos partenaires' },
  { value: 'faq', label: 'FAQ' },
  { value: 'cta_banner', label: 'Bannière CTA' },
];

const AdminLandingPages = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [editingPage, setEditingPage] = useState<Partial<LandingPage>>(EMPTY_LANDING_PAGE);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pages = [], isLoading } = useQuery({
    queryKey: ['admin-landing-pages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('landing_pages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as LandingPage[];
    },
  });

  // Fetch inline stats for all landing pages (visits + leads)
  const slugs = pages.map((p) => p.slug);

  const { data: allViews = [] } = useQuery({
    queryKey: ['admin-lp-views', slugs],
    queryFn: async () => {
      if (slugs.length === 0) return [];
      const paths = slugs.map((s) => `/lp/${s}`);
      const { data, error } = await supabase
        .from('analytics_events')
        .select('page_path')
        .eq('event_type', 'landing_page_view')
        .in('page_path', paths);
      if (error) throw error;
      return data;
    },
    enabled: slugs.length > 0,
  });

  // Build form_source lookup from actual landing page records
  const formSourceMap: Record<string, string> = {};
  pages.forEach((p) => {
    formSourceMap[p.slug] = p.form_source || `landing_page_${p.slug}`;
  });
  const formSources = Object.values(formSourceMap);

  const { data: allLeads = [] } = useQuery({
    queryKey: ['admin-lp-leads', formSources],
    queryFn: async () => {
      if (formSources.length === 0) return [];
      const { data, error } = await supabase
        .from('interactions')
        .select('form_source, created_at')
        .in('form_source', formSources);
      if (error) throw error;
      return data;
    },
    enabled: formSources.length > 0,
  });

  // Build stats map per slug
  const statsMap: Record<string, { visits: number; leads: number }> = {};
  slugs.forEach((s) => {
    const visits = allViews.filter((v: any) => v.page_path === `/lp/${s}`).length;
    const leads = allLeads.filter((l: any) => l.form_source === formSourceMap[s]).length;
    statsMap[s] = { visits, leads };
  });

  const { data: emailTemplates = [] } = useQuery({
    queryKey: ['email-templates-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_templates')
        .select('id, name')
        .order('name');
      if (error) throw error;
      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (page: Partial<LandingPage>) => {
      const payload = {
        title: page.title,
        slug: page.slug,
        status: page.status,
        show_navbar: page.show_navbar,
        show_footer: page.show_footer,
        hero_title: page.hero_title || null,
        hero_subtitle: page.hero_subtitle || null,
        hero_image: page.hero_image || null,
        hero_cta_text: page.hero_cta_text || null,
        hero_images: page.hero_images || [],
        sections: page.sections || [],
        form_program: page.form_program || null,
        form_title: page.form_title || null,
        form_subtitle: page.form_subtitle || null,
        form_source: page.form_source || null,
        email_template_id: page.email_template_id || null,
        meta_pixel_id: page.meta_pixel_id || null,
        google_ads_id: page.google_ads_id || null,
        google_ads_conversion_label: page.google_ads_conversion_label || null,
        custom_scripts: page.custom_scripts || null,
        default_utm_source: page.default_utm_source || null,
        default_utm_medium: page.default_utm_medium || null,
        default_utm_campaign: page.default_utm_campaign || null,
        meta_title: page.meta_title || null,
        meta_description: page.meta_description || null,
        brochure_highlights: page.brochure_highlights && page.brochure_highlights.length > 0 ? page.brochure_highlights : null,
        scarcity_text: page.scarcity_text || null,
        program_choices: page.program_choices && page.program_choices.length > 0 ? page.program_choices : null,
      };

      if (page.id) {
        const { error } = await supabase
          .from('landing_pages')
          .update(payload)
          .eq('id', page.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('landing_pages')
          .insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-landing-pages'] });
      setIsEditing(false);
      toast({ title: 'Landing page sauvegardée' });
    },
    onError: (error: any) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('landing_pages').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-landing-pages'] });
      toast({ title: 'Landing page supprimée' });
    },
  });

  const handleEdit = (page: LandingPage) => {
    setEditingPage(page);
    setIsEditing(true);
  };

  const handleCreate = () => {
    setEditingPage({ ...EMPTY_LANDING_PAGE });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editingPage.title || !editingPage.slug) {
      toast({ title: 'Erreur', description: 'Le titre et le slug sont obligatoires', variant: 'destructive' });
      return;
    }
    saveMutation.mutate(editingPage);
  };

  const updateField = (field: string, value: any) => {
    setEditingPage((prev) => ({ ...prev, [field]: value }));
  };

  // Section management
  const addSection = (type: string) => {
    const sections = Array.isArray(editingPage.sections) ? [...editingPage.sections] : [];
    const newSection: any = { type };
    
    if (type === 'text_image') {
      newSection.title = '';
      newSection.text = '';
      newSection.image_url = '';
      newSection.image_position = 'right';
      newSection.cta_text = '';
    } else if (type === 'features' || type === 'stats' || type === 'team' || type === 'testimonials' || type === 'outcomes' || type === 'partners') {
      newSection.title = '';
      newSection.items = [];
    } else if (type === 'faq') {
      newSection.title = 'Questions fréquentes';
      newSection.items = [];
    } else if (type === 'cta_banner') {
      newSection.title = '';
      newSection.subtitle = '';
      newSection.cta_text = 'Télécharger la brochure';
      newSection.cta_anchor = '#landing-form';
    }

    sections.push(newSection);
    updateField('sections', sections);
  };

  const removeSection = (index: number) => {
    const sections = Array.isArray(editingPage.sections) ? [...editingPage.sections] : [];
    sections.splice(index, 1);
    updateField('sections', sections);
  };

  const updateSection = (index: number, field: string, value: any) => {
    const sections = Array.isArray(editingPage.sections) ? [...editingPage.sections] : [];
    sections[index] = { ...sections[index], [field]: value };
    updateField('sections', sections);
  };

  const addSectionItem = (sectionIndex: number) => {
    const sections = Array.isArray(editingPage.sections) ? [...editingPage.sections] : [];
    const section = sections[sectionIndex];
    const items = [...(section.items || [])];
    
    const type = section.type;
    if (type === 'features') items.push({ icon: 'star', title: '', description: '' });
    else if (type === 'stats') items.push({ value: '', label: '' });
    else if (type === 'team') items.push({ name: '', role: '', photo_url: '', subtitle: '' });
    else if (type === 'testimonials') items.push({ quote: '', author: '', role: '', photo_url: '' });
    else if (type === 'outcomes') items.push({ label: '', value: '' });
    else if (type === 'partners') items.push({ name: '', logo_url: '' });
    else if (type === 'faq') items.push({ question: '', answer: '' });

    sections[sectionIndex] = { ...section, items };
    updateField('sections', sections);
  };

  const updateSectionItem = (sectionIndex: number, itemIndex: number, field: string, value: any) => {
    const sections = Array.isArray(editingPage.sections) ? [...editingPage.sections] : [];
    const items = [...(sections[sectionIndex].items || [])];
    items[itemIndex] = { ...items[itemIndex], [field]: value };
    sections[sectionIndex] = { ...sections[sectionIndex], items };
    updateField('sections', sections);
  };

  const removeSectionItem = (sectionIndex: number, itemIndex: number) => {
    const sections = Array.isArray(editingPage.sections) ? [...editingPage.sections] : [];
    const items = [...(sections[sectionIndex].items || [])];
    items.splice(itemIndex, 1);
    sections[sectionIndex] = { ...sections[sectionIndex], items };
    updateField('sections', sections);
  };

  const copyUrl = (slug: string) => {
    const url = `${window.location.origin}/lp/${slug}`;
    navigator.clipboard.writeText(url);
    toast({ title: 'URL copiée', description: url });
  };

  const previewUrl = window.location.origin;

  return (
    <AdminLayout title="Landing Pages" description="Gérez vos pages d'atterrissage pour campagnes payantes">
      {!isEditing ? (
        <>
          <div className="flex justify-between items-center mb-6">
            <div />
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle landing page
            </Button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : pages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Aucune landing page créée</p>
              <Button variant="outline" className="mt-4" onClick={handleCreate}>
                Créer la première
              </Button>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Titre</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-center">Visites</TableHead>
                    <TableHead className="text-center">Leads</TableHead>
                    <TableHead className="text-center">Taux</TableHead>
                    <TableHead>Créée le</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pages.map((page) => (
                    <TableRow key={page.id}>
                      <TableCell className="font-medium">{page.title}</TableCell>
                      <TableCell>
                        <code className="text-xs bg-secondary px-2 py-1 rounded">/lp/{page.slug}</code>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                          page.status === 'published'
                            ? 'bg-primary/20 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {page.status === 'published' ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {page.status === 'published' ? 'Publiée' : 'Brouillon'}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center gap-1 text-blue-400 font-medium">
                          <Eye className="h-3.5 w-3.5" />
                          {statsMap[page.slug]?.visits ?? 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center gap-1 text-green-400 font-medium">
                          <Users className="h-3.5 w-3.5" />
                          {statsMap[page.slug]?.leads ?? 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {(() => {
                          const s = statsMap[page.slug];
                          if (!s || s.visits === 0) return <span className="text-muted-foreground">—</span>;
                          const rate = ((s.leads / s.visits) * 100).toFixed(1);
                          return (
                            <Badge variant="outline" className={Number(rate) >= 5 ? 'border-green-500/50 text-green-400' : 'border-border text-muted-foreground'}>
                              {rate}%
                            </Badge>
                          );
                        })()}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(page.created_at), 'dd MMM yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/admin/landing-pages/${page.id}/stats`)}
                            title="Statistiques"
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyUrl(page.slug)}
                            title="Copier l'URL"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`${previewUrl}/lp/${page.slug}`, '_blank')}
                            title="Aperçu"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(page)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => {
                              if (confirm('Supprimer cette landing page ?')) {
                                deleteMutation.mutate(page.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* ─── Comparative view ─── */}
          {pages.length > 0 && (
            <div className="mt-8 space-y-6">
              {/* Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="bg-card border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                        <Eye className="h-5 w-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">
                          {Object.values(statsMap).reduce((sum, s) => sum + s.visits, 0)}
                        </p>
                        <p className="text-sm text-muted-foreground">Visites totales</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <Users className="h-5 w-5 text-green-400" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">
                          {Object.values(statsMap).reduce((sum, s) => sum + s.leads, 0)}
                        </p>
                        <p className="text-sm text-muted-foreground">Leads totaux</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">
                          {(() => {
                            const totalV = Object.values(statsMap).reduce((sum, s) => sum + s.visits, 0);
                            const totalL = Object.values(statsMap).reduce((sum, s) => sum + s.leads, 0);
                            return totalV > 0 ? ((totalL / totalV) * 100).toFixed(1) : '0';
                          })()}%
                        </p>
                        <p className="text-sm text-muted-foreground">Taux de conversion moyen</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Comparative bar chart */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-foreground font-serif">Comparaison des landing pages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={pages.map((p) => ({
                          name: p.title.length > 25 ? p.title.slice(0, 22) + '…' : p.title,
                          Visites: statsMap[p.slug]?.visits ?? 0,
                          Leads: statsMap[p.slug]?.leads ?? 0,
                        }))}
                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,20%,20%)" />
                        <XAxis dataKey="name" stroke="hsl(220,10%,50%)" fontSize={12} />
                        <YAxis stroke="hsl(220,10%,50%)" fontSize={12} />
                        <Tooltip
                          contentStyle={{ backgroundColor: 'hsl(220,20%,14%)', border: '1px solid hsl(220,20%,20%)', borderRadius: '8px' }}
                          labelStyle={{ color: 'hsl(220,10%,80%)' }}
                        />
                        <Legend />
                        <Bar dataKey="Visites" fill="hsl(210,80%,60%)" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Leads" fill="hsl(140,70%,50%)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      ) : (
        <EditLandingPage
          page={editingPage}
          emailTemplates={emailTemplates}
          updateField={updateField}
          addSection={addSection}
          removeSection={removeSection}
          updateSection={updateSection}
          addSectionItem={addSectionItem}
          updateSectionItem={updateSectionItem}
          removeSectionItem={removeSectionItem}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
          isSaving={saveMutation.isPending}
        />
      )}
    </AdminLayout>
  );
};

// ─── Edit Form Component ──────────────────────────────
interface EditLandingPageProps {
  page: Partial<LandingPage>;
  emailTemplates: Array<{ id: string; name: string }>;
  updateField: (field: string, value: any) => void;
  addSection: (type: string) => void;
  removeSection: (index: number) => void;
  updateSection: (index: number, field: string, value: any) => void;
  addSectionItem: (sectionIndex: number) => void;
  updateSectionItem: (sectionIndex: number, itemIndex: number, field: string, value: any) => void;
  removeSectionItem: (sectionIndex: number, itemIndex: number) => void;
  onSave: () => void;
  onCancel: () => void;
  isSaving: boolean;
}

const EditLandingPage = ({
  page,
  emailTemplates,
  updateField,
  addSection,
  removeSection,
  updateSection,
  addSectionItem,
  updateSectionItem,
  removeSectionItem,
  onSave,
  onCancel,
  isSaving,
}: EditLandingPageProps) => {
  const [addSectionType, setAddSectionType] = useState('');
  const sections = Array.isArray(page.sections) ? page.sections : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-serif font-semibold text-foreground">
          {page.id ? 'Modifier la landing page' : 'Nouvelle landing page'}
        </h2>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel}>Annuler</Button>
          <Button onClick={onSave} disabled={isSaving}>
            {isSaving ? 'Sauvegarde...' : 'Sauvegarder'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
          <TabsTrigger value="general">Général</TabsTrigger>
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="sections">Sections</TabsTrigger>
          <TabsTrigger value="tracking">Tracking</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-foreground">Informations générales</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Titre interne *</Label>
                <Input
                  value={page.title || ''}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Ex: LP School Talents Facebook"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug *</Label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">/lp/</span>
                  <Input
                    value={page.slug || ''}
                    onChange={(e) => updateField('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                    placeholder="school-talents-fb"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Statut</Label>
                <Select value={page.status || 'draft'} onValueChange={(v) => updateField('status', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Brouillon</SelectItem>
                    <SelectItem value="published">Publiée</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch
                  checked={page.show_navbar || false}
                  onCheckedChange={(v) => updateField('show_navbar', v)}
                />
                <Label>Afficher la navbar</Label>
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch
                  checked={page.show_footer || false}
                  onCheckedChange={(v) => updateField('show_footer', v)}
                />
                <Label>Afficher le footer</Label>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-foreground">Formulaire & Brochure</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Programme de brochure</Label>
                <Select value={page.form_program || ''} onValueChange={(v) => updateField('form_program', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un programme" />
                  </SelectTrigger>
                  <SelectContent>
                    {programs.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Template email (optionnel)</Label>
                <Select value={page.email_template_id || 'none'} onValueChange={(v) => updateField('email_template_id', v === 'none' ? null : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Template par défaut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Template par défaut</SelectItem>
                    {emailTemplates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Titre du formulaire</Label>
                <Input
                  value={page.form_title || ''}
                  onChange={(e) => updateField('form_title', e.target.value)}
                  placeholder="Recevoir la brochure"
                />
              </div>
              <div className="space-y-2">
                <Label>Source du formulaire</Label>
                <Input
                  value={page.form_source || ''}
                  onChange={(e) => updateField('form_source', e.target.value)}
                  placeholder="landing_page_talents_fb"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Sous-titre du formulaire</Label>
              <Input
                value={page.form_subtitle || ''}
                onChange={(e) => updateField('form_subtitle', e.target.value)}
                placeholder="Gratuit et sans engagement"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-border">
              <Label>Points forts de la brochure (un par ligne)</Label>
              <Textarea
                value={(page.brochure_highlights || []).join('\n')}
                onChange={(e) => {
                  const lines = e.target.value.split('\n').map((l) => l.trim()).filter(Boolean);
                  updateField('brochure_highlights', lines.length > 0 ? lines : null);
                }}
                placeholder={'Programme détaillé MPSI/PCSI et emploi du temps type\nTémoignages d\'étudiants\n...'}
                rows={5}
              />
              <p className="text-xs text-muted-foreground">Laisser vide pour utiliser les points forts par défaut.</p>
            </div>

            <div className="space-y-2">
              <Label>Texte de rareté (sous le formulaire)</Label>
              <Input
                value={page.scarcity_text || ''}
                onChange={(e) => updateField('scarcity_text', e.target.value || null)}
                placeholder="Ex: Plus que 5 places en MPSI khûbe"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Choix de filière (optionnel)</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const current = page.program_choices || [];
                    updateField('program_choices', [...current, { value: '', label: '', redirectTo: '' }]);
                  }}
                >
                  + Ajouter un choix
                </Button>
              </div>
              {(page.program_choices || []).map((choice, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                  <Input
                    value={choice.value}
                    onChange={(e) => {
                      const next = [...(page.program_choices || [])];
                      next[idx] = { ...next[idx], value: e.target.value };
                      updateField('program_choices', next);
                    }}
                    placeholder="value (ex: mpsi-khube)"
                  />
                  <Input
                    value={choice.label}
                    onChange={(e) => {
                      const next = [...(page.program_choices || [])];
                      next[idx] = { ...next[idx], label: e.target.value };
                      updateField('program_choices', next);
                    }}
                    placeholder="Label affiché (ex: MPSI khûbe)"
                  />
                  <Input
                    value={choice.redirectTo || ''}
                    onChange={(e) => {
                      const next = [...(page.program_choices || [])];
                      next[idx] = { ...next[idx], redirectTo: e.target.value };
                      updateField('program_choices', next);
                    }}
                    placeholder="Redirection (optionnel)"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const next = (page.program_choices || []).filter((_, i) => i !== idx);
                      updateField('program_choices', next.length > 0 ? next : null);
                    }}
                  >
                    ✕
                  </Button>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">Si renseigné, l'utilisateur doit choisir une filière avant de demander la brochure.</p>
            </div>
          </div>
        </TabsContent>


        {/* Hero Tab */}
        <TabsContent value="hero" className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-foreground">Section Hero</h3>
            
            <div className="space-y-2">
              <Label>Titre H1</Label>
              <Input
                value={page.hero_title || ''}
                onChange={(e) => updateField('hero_title', e.target.value)}
                placeholder="Cultivez votre talent, nous cultivons votre avenir"
              />
            </div>

            <div className="space-y-2">
              <Label>Sous-titre</Label>
              <Textarea
                value={page.hero_subtitle || ''}
                onChange={(e) => updateField('hero_subtitle', e.target.value)}
                placeholder="Découvrez notre programme unique..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Image hero (URL)</Label>
                <Input
                  value={page.hero_image || ''}
                  onChange={(e) => updateField('hero_image', e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label>Texte du bouton CTA</Label>
                <Input
                  value={page.hero_cta_text || ''}
                  onChange={(e) => updateField('hero_cta_text', e.target.value)}
                  placeholder="Télécharger la brochure"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Sections Tab */}
        <TabsContent value="sections" className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Sections de contenu</h3>
              <div className="flex items-center gap-2">
                <Select value={addSectionType} onValueChange={setAddSectionType}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Type de section" />
                  </SelectTrigger>
                  <SelectContent>
                    {sectionTypes.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  disabled={!addSectionType}
                  onClick={() => {
                    addSection(addSectionType);
                    setAddSectionType('');
                  }}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Ajouter
                </Button>
              </div>
            </div>

            {sections.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4 text-center">
                Aucune section. Ajoutez-en une ci-dessus.
              </p>
            ) : (
              <div className="space-y-4">
                {sections.map((section: any, index: number) => (
                  <SectionEditor
                    key={index}
                    section={section}
                    index={index}
                    onUpdate={(field, value) => updateSection(index, field, value)}
                    onRemove={() => removeSection(index)}
                    onAddItem={() => addSectionItem(index)}
                    onUpdateItem={(itemIdx, field, value) => updateSectionItem(index, itemIdx, field, value)}
                    onRemoveItem={(itemIdx) => removeSectionItem(index, itemIdx)}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Tracking Tab */}
        <TabsContent value="tracking" className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-foreground">Pixels de tracking</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Meta Pixel ID</Label>
                <Input
                  value={page.meta_pixel_id || ''}
                  onChange={(e) => updateField('meta_pixel_id', e.target.value)}
                  placeholder="123456789012345"
                />
              </div>
              <div className="space-y-2">
                <Label>Google Ads ID</Label>
                <Input
                  value={page.google_ads_id || ''}
                  onChange={(e) => updateField('google_ads_id', e.target.value)}
                  placeholder="AW-XXXXXXXXX"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Google Ads Conversion Label</Label>
              <Input
                value={page.google_ads_conversion_label || ''}
                onChange={(e) => updateField('google_ads_conversion_label', e.target.value)}
                placeholder="AbCdEfGh"
              />
            </div>

            <div className="space-y-2">
              <Label>Scripts personnalisés (TikTok, LinkedIn...)</Label>
              <Textarea
                value={page.custom_scripts || ''}
                onChange={(e) => updateField('custom_scripts', e.target.value)}
                placeholder="<script>...</script>"
                rows={5}
                className="font-mono text-xs"
              />
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-foreground">UTM par défaut</h3>
            <p className="text-sm text-muted-foreground">
              Ces valeurs seront utilisées si les UTM ne sont pas présents dans l'URL.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>utm_source</Label>
                <Input
                  value={page.default_utm_source || ''}
                  onChange={(e) => updateField('default_utm_source', e.target.value)}
                  placeholder="facebook"
                />
              </div>
              <div className="space-y-2">
                <Label>utm_medium</Label>
                <Input
                  value={page.default_utm_medium || ''}
                  onChange={(e) => updateField('default_utm_medium', e.target.value)}
                  placeholder="paid"
                />
              </div>
              <div className="space-y-2">
                <Label>utm_campaign</Label>
                <Input
                  value={page.default_utm_campaign || ''}
                  onChange={(e) => updateField('default_utm_campaign', e.target.value)}
                  placeholder="talents-2025"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* SEO Tab */}
        <TabsContent value="seo" className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-foreground">SEO</h3>
            
            <div className="space-y-2">
              <Label>Meta Title</Label>
              <Input
                value={page.meta_title || ''}
                onChange={(e) => updateField('meta_title', e.target.value)}
                placeholder="WeiD School Talents - Brochure gratuite"
                maxLength={60}
              />
              <p className="text-xs text-muted-foreground">{(page.meta_title || '').length}/60 caractères</p>
            </div>

            <div className="space-y-2">
              <Label>Meta Description</Label>
              <Textarea
                value={page.meta_description || ''}
                onChange={(e) => updateField('meta_description', e.target.value)}
                placeholder="Téléchargez la brochure..."
                maxLength={160}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">{(page.meta_description || '').length}/160 caractères</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// ─── Section Editor Component ─────────────────────────
interface SectionEditorProps {
  section: any;
  index: number;
  onUpdate: (field: string, value: any) => void;
  onRemove: () => void;
  onAddItem: () => void;
  onUpdateItem: (itemIdx: number, field: string, value: any) => void;
  onRemoveItem: (itemIdx: number) => void;
}

const SectionEditor = ({
  section,
  index,
  onUpdate,
  onRemove,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}: SectionEditorProps) => {
  const typeLabel = sectionTypes.find((s) => s.value === section.type)?.label || section.type;
  const items = section.items || [];

  return (
    <div className="border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">
          #{index + 1} — {typeLabel}
        </span>
        <Button variant="ghost" size="sm" className="text-destructive" onClick={onRemove}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Title for all section types */}
      {section.type !== 'cta_banner' && (
        <Input
          value={section.title || ''}
          onChange={(e) => onUpdate('title', e.target.value)}
          placeholder="Titre de la section"
        />
      )}

      {/* text_image specific */}
      {section.type === 'text_image' && (
        <div className="space-y-3">
          <Textarea
            value={section.text || ''}
            onChange={(e) => onUpdate('text', e.target.value)}
            placeholder="Contenu texte (HTML supporté)"
            rows={4}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              value={section.image_url || ''}
              onChange={(e) => onUpdate('image_url', e.target.value)}
              placeholder="URL de l'image"
            />
            <Select value={section.image_position || 'right'} onValueChange={(v) => onUpdate('image_position', v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Image à gauche</SelectItem>
                <SelectItem value="right">Image à droite</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Input
            value={section.cta_text || ''}
            onChange={(e) => onUpdate('cta_text', e.target.value)}
            placeholder="Texte du CTA (optionnel)"
          />
        </div>
      )}

      {/* cta_banner specific */}
      {section.type === 'cta_banner' && (
        <div className="space-y-3">
          <Input
            value={section.title || ''}
            onChange={(e) => onUpdate('title', e.target.value)}
            placeholder="Titre de la bannière"
          />
          <Input
            value={section.subtitle || ''}
            onChange={(e) => onUpdate('subtitle', e.target.value)}
            placeholder="Sous-titre"
          />
          <Input
            value={section.cta_text || ''}
            onChange={(e) => onUpdate('cta_text', e.target.value)}
            placeholder="Texte du bouton CTA"
          />
        </div>
      )}

      {/* Items-based sections */}
      {['features', 'stats', 'team', 'testimonials', 'outcomes', 'partners', 'faq'].includes(section.type) && (
        <div className="space-y-2">
          {items.map((item: any, itemIdx: number) => (
            <div key={itemIdx} className="flex items-start gap-2 bg-secondary/30 rounded-lg p-3">
              <div className="flex-1 grid grid-cols-2 gap-2">
                {section.type === 'features' && (
                  <>
                    <Input value={item.icon || ''} onChange={(e) => onUpdateItem(itemIdx, 'icon', e.target.value)} placeholder="Icône (star, zap, shield...)" />
                    <Input value={item.title || ''} onChange={(e) => onUpdateItem(itemIdx, 'title', e.target.value)} placeholder="Titre" />
                    <Input value={item.description || ''} onChange={(e) => onUpdateItem(itemIdx, 'description', e.target.value)} placeholder="Description" className="col-span-2" />
                  </>
                )}
                {section.type === 'stats' && (
                  <>
                    <Input value={item.value || ''} onChange={(e) => onUpdateItem(itemIdx, 'value', e.target.value)} placeholder="Valeur (ex: 95%)" />
                    <Input value={item.label || ''} onChange={(e) => onUpdateItem(itemIdx, 'label', e.target.value)} placeholder="Label" />
                  </>
                )}
                {section.type === 'team' && (
                  <>
                    <Input value={item.name || ''} onChange={(e) => onUpdateItem(itemIdx, 'name', e.target.value)} placeholder="Nom" />
                    <Input value={item.role || ''} onChange={(e) => onUpdateItem(itemIdx, 'role', e.target.value)} placeholder="Rôle" />
                    <Input value={item.photo_url || ''} onChange={(e) => onUpdateItem(itemIdx, 'photo_url', e.target.value)} placeholder="Photo URL" />
                    <Input value={item.subtitle || ''} onChange={(e) => onUpdateItem(itemIdx, 'subtitle', e.target.value)} placeholder="Sous-titre" />
                  </>
                )}
                {section.type === 'testimonials' && (
                  <>
                    <Textarea value={item.quote || ''} onChange={(e) => onUpdateItem(itemIdx, 'quote', e.target.value)} placeholder="Citation" className="col-span-2" rows={2} />
                    <Input value={item.author || ''} onChange={(e) => onUpdateItem(itemIdx, 'author', e.target.value)} placeholder="Auteur" />
                    <Input value={item.role || ''} onChange={(e) => onUpdateItem(itemIdx, 'role', e.target.value)} placeholder="Rôle" />
                  </>
                )}
                {section.type === 'outcomes' && (
                  <>
                    <Input value={item.label || ''} onChange={(e) => onUpdateItem(itemIdx, 'label', e.target.value)} placeholder="Label" />
                    <Input value={item.value || ''} onChange={(e) => onUpdateItem(itemIdx, 'value', e.target.value)} placeholder="Valeur" />
                  </>
                )}
                {section.type === 'partners' && (
                  <>
                    <Input value={item.name || ''} onChange={(e) => onUpdateItem(itemIdx, 'name', e.target.value)} placeholder="Nom" />
                    <Input value={item.logo_url || ''} onChange={(e) => onUpdateItem(itemIdx, 'logo_url', e.target.value)} placeholder="Logo URL" />
                  </>
                )}
                {section.type === 'faq' && (
                  <>
                    <Input value={item.question || ''} onChange={(e) => onUpdateItem(itemIdx, 'question', e.target.value)} placeholder="Question" className="col-span-2" />
                    <Textarea value={item.answer || ''} onChange={(e) => onUpdateItem(itemIdx, 'answer', e.target.value)} placeholder="Réponse" className="col-span-2" rows={2} />
                  </>
                )}
              </div>
              <Button variant="ghost" size="sm" className="text-destructive shrink-0" onClick={() => onRemoveItem(itemIdx)}>
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={onAddItem}>
            <Plus className="h-3 w-3 mr-1" />
            Ajouter un élément
          </Button>
        </div>
      )}
    </div>
  );
};

export default AdminLandingPages;
