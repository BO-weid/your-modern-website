import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Mail, 
  Edit, 
  Trash2, 
  Copy,
  GitBranch,
  Eye
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  html_content: string;
  variables: string[];
  category: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const categoryLabels: Record<string, string> = {
  brochure: 'Brochure',
  jpo: 'Portes Ouvertes',
  relance: 'Relance',
  notification: 'Notification',
  general: 'Général',
};

const AdminEmailTemplates = ({ embedded = false }: { embedded?: boolean } = {}) => {
  const Container = ({ children }: { children: React.ReactNode }) =>
    embedded ? <>{children}</> : (
      <AdminLayout title="Templates Email" description="Gérez vos modèles d'emails">{children}</AdminLayout>
    );
  const queryClient = useQueryClient();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editSheet, setEditSheet] = useState<EmailTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    subject: '',
    html_content: '',
    category: 'general',
  });

  const { data: templates, isLoading } = useQuery({
    queryKey: ['email-templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .order('category', { ascending: true })
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data as EmailTemplate[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (template: typeof newTemplate) => {
      const { error } = await supabase
        .from('email_templates')
        .insert([{ ...template, variables: extractVariables(template.html_content) }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      toast.success('Template créé');
      setCreateDialogOpen(false);
      setNewTemplate({ name: '', subject: '', html_content: '', category: 'general' });
    },
    onError: () => {
      toast.error('Erreur lors de la création');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (template: EmailTemplate) => {
      const { error } = await supabase
        .from('email_templates')
        .update({
          name: template.name,
          subject: template.subject,
          html_content: template.html_content,
          category: template.category,
          variables: extractVariables(template.html_content),
        })
        .eq('id', template.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      toast.success('Template mis à jour');
      setEditSheet(null);
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('email_templates')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      toast.success('Template supprimé');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (template: EmailTemplate) => {
      const { error } = await supabase
        .from('email_templates')
        .insert([{
          name: `${template.name} (copie)`,
          subject: template.subject,
          html_content: template.html_content,
          category: template.category,
          variables: template.variables,
        }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      toast.success('Template dupliqué');
    },
  });

  const extractVariables = (content: string): string[] => {
    const regex = /\{\{(\w+)\}\}/g;
    const matches = content.match(regex) || [];
    return [...new Set(matches.map(m => m.replace(/\{\{|\}\}/g, '')))];
  };

  const handleCreate = () => {
    if (!newTemplate.name.trim() || !newTemplate.subject.trim()) {
      toast.error('Le nom et le sujet sont requis');
      return;
    }
    createMutation.mutate(newTemplate);
  };

  const groupedTemplates = templates?.reduce((acc, template) => {
    const category = template.category || 'general';
    if (!acc[category]) acc[category] = [];
    acc[category].push(template);
    return acc;
  }, {} as Record<string, EmailTemplate[]>);

  return (
    <AdminLayout title="Templates Email" description="Gérez vos modèles d'emails">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/admin/workflows">
              <Button variant="outline" className="border-[hsl(220,20%,25%)]">
                <GitBranch className="h-4 w-4 mr-2" />
                Workflows
              </Button>
            </Link>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Créer un template
          </Button>
        </div>

        {/* Variables info */}
        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Variables disponibles :</strong>{' '}
              <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{firstName}}'}</code>,{' '}
              <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{lastName}}'}</code>,{' '}
              <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{email}}'}</code>,{' '}
              <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{program}}'}</code>,{' '}
              <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{eventDate}}'}</code>
            </p>
          </CardContent>
        </Card>

        {/* Templates list */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : templates?.length === 0 ? (
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Mail className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">Aucun template</h3>
              <p className="text-muted-foreground text-center mb-4">
                Créez votre premier template d'email
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Créer un template
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedTemplates || {}).map(([category, categoryTemplates]) => (
              <div key={category}>
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  {categoryLabels[category] || category}
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {categoryTemplates.map((template) => (
                    <Card 
                      key={template.id} 
                      className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] hover:border-[hsl(220,20%,25%)] transition-colors"
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                              <Mail className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-medium text-foreground">{template.name}</h3>
                              <p className="text-sm text-muted-foreground truncate max-w-[180px]">
                                {template.subject}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {template.variables && template.variables.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {template.variables.map((variable) => (
                              <Badge key={variable} variant="outline" className="text-xs">
                                {variable}
                              </Badge>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1 border-[hsl(220,20%,25%)]"
                            onClick={() => setEditSheet(template)}
                          >
                            <Edit className="h-3.5 w-3.5 mr-1.5" />
                            Éditer
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => setPreviewTemplate(template)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => duplicateMutation.mutate(template)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              if (confirm('Supprimer ce template ?')) {
                                deleteMutation.mutate(template.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] max-w-2xl">
          <DialogHeader>
            <DialogTitle>Créer un template</DialogTitle>
            <DialogDescription>
              Créez un nouveau modèle d'email réutilisable
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du template</Label>
                <Input
                  id="name"
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                  placeholder="Ex: Confirmation brochure"
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Catégorie</Label>
                <Select
                  value={newTemplate.category}
                  onValueChange={(value) => setNewTemplate({ ...newTemplate, category: value })}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Sujet de l'email</Label>
              <Input
                id="subject"
                value={newTemplate.subject}
                onChange={(e) => setNewTemplate({ ...newTemplate, subject: e.target.value })}
                placeholder="Ex: Votre brochure WeiD, {{firstName}}"
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Contenu HTML</Label>
              <Textarea
                id="content"
                value={newTemplate.html_content}
                onChange={(e) => setNewTemplate({ ...newTemplate, html_content: e.target.value })}
                placeholder="<p>Bonjour {{firstName}},</p>..."
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)] min-h-[200px] font-mono text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)} className="border-[hsl(220,20%,25%)]">
              Annuler
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Création...' : 'Créer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Sheet */}
      <Sheet open={!!editSheet} onOpenChange={() => setEditSheet(null)}>
        <SheetContent className="bg-[hsl(220,20%,12%)] border-l-[hsl(220,20%,18%)] w-full sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Modifier le template</SheetTitle>
            <SheetDescription>
              Modifiez le contenu de votre template
            </SheetDescription>
          </SheetHeader>
          {editSheet && (
            <div className="space-y-4 py-6">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nom</Label>
                <Input
                  id="edit-name"
                  value={editSheet.name}
                  onChange={(e) => setEditSheet({ ...editSheet, name: e.target.value })}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Catégorie</Label>
                <Select
                  value={editSheet.category}
                  onValueChange={(value) => setEditSheet({ ...editSheet, category: value })}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-subject">Sujet</Label>
                <Input
                  id="edit-subject"
                  value={editSheet.subject}
                  onChange={(e) => setEditSheet({ ...editSheet, subject: e.target.value })}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-content">Contenu HTML</Label>
                <Textarea
                  id="edit-content"
                  value={editSheet.html_content}
                  onChange={(e) => setEditSheet({ ...editSheet, html_content: e.target.value })}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)] min-h-[300px] font-mono text-sm"
                />
              </div>
            </div>
          )}
          <SheetFooter>
            <Button variant="outline" onClick={() => setEditSheet(null)} className="border-[hsl(220,20%,25%)]">
              Annuler
            </Button>
            <Button onClick={() => editSheet && updateMutation.mutate(editSheet)} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] max-w-3xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Prévisualisation : {previewTemplate?.name}</DialogTitle>
            <DialogDescription>
              Sujet : {previewTemplate?.subject}
            </DialogDescription>
          </DialogHeader>
          <div className="bg-white rounded-lg p-6 text-black">
            <div dangerouslySetInnerHTML={{ __html: previewTemplate?.html_content || '' }} />
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminEmailTemplates;
