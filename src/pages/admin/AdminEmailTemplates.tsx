import { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Mail, Edit, Trash2, Copy, GitBranch, Eye, Lock, Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import MarkdownCampaignEditor from '@/components/admin/campaigns/MarkdownCampaignEditor';
import { AVAILABLE_VARIABLES, renderTemplate, injectRdvCard } from '@/components/admin/campaigns/templateUtils';
import { markdownToEmailHtml } from '@/lib/markdownToEmailHtml';
import { Switch } from '@/components/ui/switch';
import { wrapEmailPreview, wrapVariantPreview, francoisLibertRdvCardPreview, type WrapperVariant } from '@/lib/emailWrapperPreview';
import AttachmentsManager from '@/components/admin/email-templates/AttachmentsManager';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  html_content: string;
  body_md: string | null;
  body_html: string | null;
  use_auto_wrapper: boolean;
  wrapper_variant?: WrapperVariant | null;
  include_rdv_card?: boolean;
  is_system: boolean;
  variables: string[];
  category: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const CATEGORIES: Record<string, string> = {
  general: 'Général',
  relance: 'Relance',
  notification: 'Notification',
  jpo: 'Portes Ouvertes',
  brochure: 'Brochure',
  system: 'Système',
};

const SAMPLE_VARS = {
  prenom: '{{prenom}}',
  nom: '{{nom}}',
  niveau_etudes: '{{niveau_etudes}}',
  discipline: '{{discipline}}',
  nature_lead: '{{nature_lead}}',
  artiste_ou_sportif: '{{artiste_ou_sportif}}',
};

const extractVariables = (content: string): string[] => {
  const matches = content.match(/\{\{(\w+)\}\}/g) || [];
  return [...new Set(matches.map((m) => m.replace(/\{\{|\}\}/g, '')))];
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

const TemplatesContainer = ({ embedded, children }: { embedded: boolean; children: React.ReactNode }) =>
  embedded ? <>{children}</> : (
    <AdminLayout title="Templates Email" description="Gérez vos modèles d'emails">{children}</AdminLayout>
  );

const AdminEmailTemplates = ({ embedded = false }: { embedded?: boolean } = {}) => {

  const queryClient = useQueryClient();
  const [editor, setEditor] = useState<EmailTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);

  const { data: templates, isLoading } = useQuery({
    queryKey: ['email-templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .order('is_system', { ascending: false })
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data as EmailTemplate[];
    },
  });

  const upsertMutation = useMutation({
    mutationFn: async (tpl: EmailTemplate) => {
      // Si l'utilisateur a fourni du HTML brut (body_html), on l'utilise tel quel.
      // Sinon on génère le HTML depuis le markdown.
      const rawHtml = (tpl.body_html ?? '').trim();
      const html = rawHtml
        ? rawHtml
        : (tpl.body_md ? markdownToEmailHtml(tpl.body_md) : tpl.html_content);
      const variant = (tpl.wrapper_variant ?? null) as WrapperVariant | null;
      const payload: any = {
        name: tpl.name.trim(),
        subject: tpl.subject.trim(),
        body_md: rawHtml ? '' : (tpl.body_md ?? ''),
        html_content: html || '<p></p>',
        body_html: rawHtml || null,
        use_auto_wrapper: rawHtml ? false : (variant ? false : (tpl.use_auto_wrapper ?? false)),
        wrapper_variant: rawHtml ? null : variant,
        include_rdv_card: !!tpl.include_rdv_card,
        category: tpl.category,
        variables: extractVariables(`${tpl.subject} ${tpl.body_md ?? ''} ${rawHtml}`),
      };
      if (!payload.name || !payload.subject) throw new Error('Nom et sujet requis');

      if (tpl.id === 'new') {
        const { data, error } = await supabase
          .from('email_templates')
          .insert([payload])
          .select()
          .single();
        if (error) throw error;
        return data as EmailTemplate;
      }
      // For system templates, only allow editing body/subject/wrapper — block category/name change
      const updatePayload = tpl.is_system
        ? {
            subject: payload.subject,
            body_md: payload.body_md,
            html_content: payload.html_content,
            body_html: payload.body_html,
            use_auto_wrapper: payload.use_auto_wrapper,
            wrapper_variant: payload.wrapper_variant,
            include_rdv_card: payload.include_rdv_card,
            variables: payload.variables,
          }
        : payload;
      const { data, error } = await supabase
        .from('email_templates')
        .update(updatePayload)
        .eq('id', tpl.id)
        .select()
        .single();
      if (error) throw error;
      return data as EmailTemplate;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      toast.success('Template enregistré');
      setEditor(null);
    },
    onError: (e: any) => toast.error(e.message || 'Erreur'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('email_templates').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      toast.success('Template supprimé');
    },
    onError: (e: any) => toast.error(e.message || 'Suppression impossible'),
  });

  const duplicateMutation = useMutation({
    mutationFn: async (t: EmailTemplate) => {
      const { data, error } = await supabase.from('email_templates').insert([{
        name: `${t.name} (copie)`,
        subject: t.subject,
        body_md: t.body_md ?? '',
        body_html: t.body_html ?? null,
        html_content: t.html_content,
        use_auto_wrapper: t.use_auto_wrapper ?? false,
        wrapper_variant: t.wrapper_variant ?? null,
        include_rdv_card: !!t.include_rdv_card,
        category: t.is_system ? 'general' : t.category,
        variables: t.variables,
      }]).select().single();
      if (error) throw error;
      return data as EmailTemplate;
    },
    onSuccess: (newTpl) => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      toast.success('Template dupliqué — ouverture de l\'éditeur');
      setEditor(newTpl);
    },
    onError: (e: any) => toast.error(e.message || 'Erreur'),
  });

  const handleNew = () => {
    setEditor({
      id: 'new', name: '', subject: '', body_md: '', html_content: '',
      body_html: null, use_auto_wrapper: false, wrapper_variant: 'prepa', include_rdv_card: false,
      category: 'general', is_system: false, variables: [],
      status: 'active', created_at: '', updated_at: '',
    });
  };

  return (
    <TemplatesContainer embedded={embedded}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/admin/workflows">
            <Button variant="outline" className="border-[hsl(220,20%,25%)]">
              <GitBranch className="h-4 w-4 mr-2" />
              Workflows
            </Button>
          </Link>
          <Button onClick={handleNew}>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau template
          </Button>
        </div>

        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-4 text-sm text-muted-foreground">
            <strong className="text-foreground">Variables :</strong>{' '}
            {AVAILABLE_VARIABLES.map((v) => (
              <code key={v.name} className="mx-1 px-1.5 py-0.5 bg-muted/30 rounded text-xs">
                {`{{${v.name}}}`}
              </code>
            ))}
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : !templates?.length ? (
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Mail className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Aucun template</h3>
              <Button onClick={handleNew}>
                <Plus className="h-4 w-4 mr-2" /> Nouveau template
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] overflow-hidden">
            <div className="divide-y divide-[hsl(220,20%,18%)]">
              {templates.map((t) => (
                <div key={t.id} className="p-4 flex items-center gap-4 hover:bg-[hsl(220,20%,14%)] transition-colors">
                  <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground">{t.name}</span>
                      {t.is_system ? (
                        <Badge variant="outline" className="border-amber-500/40 text-amber-400 text-[10px] gap-1">
                          <Lock className="h-2.5 w-2.5" /> Système
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          {CATEGORIES[t.category] || t.category}
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">{t.subject}</div>
                    <div className="text-xs text-muted-foreground/70 mt-0.5">
                      Modifié le {fmtDate(t.updated_at)} · Créé le {fmtDate(t.created_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => setPreviewTemplate(t)} title="Aperçu">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="border-[hsl(220,20%,25%)]"
                      onClick={() => setEditor(t)}>
                      <Edit className="h-3.5 w-3.5 mr-1.5" /> Éditer
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => duplicateMutation.mutate(t)} title="Dupliquer">
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost" size="icon"
                      className="text-muted-foreground hover:text-destructive disabled:opacity-30"
                      disabled={t.is_system}
                      title={t.is_system ? 'Template système — protégé' : 'Supprimer'}
                      onClick={() => {
                        if (confirm(`Supprimer "${t.name}" ?`)) deleteMutation.mutate(t.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <TemplateEditorSheet
        template={editor}
        onClose={() => setEditor(null)}
        onSave={(t) => upsertMutation.mutate(t)}
        saving={upsertMutation.isPending}
      />

      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.name}</DialogTitle>
            <DialogDescription>Sujet : {renderTemplate(previewTemplate?.subject || '', SAMPLE_VARS)}</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg p-6" style={{ background: '#f5f0e6' }}>
            <div
              style={{ background: '#fff', padding: 24, borderRadius: 8 }}
              dangerouslySetInnerHTML={{
                __html: previewTemplate?.body_md
                  ? markdownToEmailHtml(renderTemplate(previewTemplate.body_md, SAMPLE_VARS))
                  : (previewTemplate?.html_content || ''),
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </TemplatesContainer>
  );
};

/* ---------------- Editor Sheet ---------------- */

function TemplateEditorSheet({
  template, onClose, onSave, saving,
}: {
  template: EmailTemplate | null;
  onClose: () => void;
  onSave: (t: EmailTemplate) => void;
  saving: boolean;
}) {
  const [local, setLocal] = useState<EmailTemplate | null>(template);
  const [sourceMode, setSourceMode] = useState<'markdown' | 'html'>('markdown');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: wrapperSettings } = useQuery({
    queryKey: ['email-template-settings'],
    queryFn: async () => {
      const { data } = await supabase
        .from('email_template_settings')
        .select('greeting_template, signature_html, footer_address')
        .limit(1)
        .maybeSingle();
      return data as any;
    },
  });

  useEffect(() => {
    if (template) {
      setLocal({ ...template, body_md: template.body_md ?? '' });
      setSourceMode((template.body_html && template.body_html.trim()) ? 'html' : 'markdown');
    } else {
      setLocal(null);
    }
  }, [template]);

  const previewHtml = useMemo(() => {
    if (!local) return '';
    const rdvHtml = francoisLibertRdvCardPreview();
    const includeRdv = !!local.include_rdv_card;
    if (sourceMode === 'html') {
      const raw = (local.body_html ?? '').trim();
      if (!raw) return '<p style="color:#999;font-style:italic">(HTML vide — collez votre HTML)</p>';
      return injectRdvCard(renderTemplate(raw, SAMPLE_VARS), rdvHtml, includeRdv);
    }
    const md = local.body_md ?? '';
    const bodyHtml = markdownToEmailHtml(renderTemplate(md, SAMPLE_VARS))
      || '<p style="color:#999;font-style:italic">(corps vide)</p>';
    const inner = injectRdvCard(bodyHtml, rdvHtml, includeRdv);
    const variant = (local.wrapper_variant ?? null) as WrapperVariant | null;
    if (variant === 'prepa' || variant === 'talents' || variant === 'talents_artiste') {
      return wrapVariantPreview(inner, variant);
    }
    if (local.use_auto_wrapper) {
      return wrapEmailPreview(inner, SAMPLE_VARS.prenom, {
        greetingTemplate: wrapperSettings?.greeting_template,
        signatureHtml: wrapperSettings?.signature_html,
        footerAddress: wrapperSettings?.footer_address,
      });
    }
    return inner;
  }, [local, wrapperSettings, sourceMode]);


  const insertVar = (name: string) => {
    if (!local) return;
    const ta = document.querySelector<HTMLTextAreaElement>('.w-md-editor-text-input');
    const tag = `{{${name}}}`;
    const body = local.body_md ?? '';
    if (!ta) { setLocal({ ...local, body_md: body + ' ' + tag }); return; }
    const start = ta.selectionStart, end = ta.selectionEnd;
    const next = body.slice(0, start) + tag + body.slice(end);
    setLocal({ ...local, body_md: next });
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(start + tag.length, start + tag.length); });
  };

  if (!local) return null;
  const isNew = local.id === 'new';
  const isSystem = local.is_system;
  const hasOnlyHtml = !isNew && !local.body_md && !!local.html_content;

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        className="bg-[hsl(220,20%,12%)] border-l-[hsl(220,20%,18%)] w-full sm:max-w-5xl overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {isNew ? 'Nouveau template' : `Éditer : ${template?.name}`}
            {isSystem && (
              <Badge variant="outline" className="border-amber-500/40 text-amber-400 gap-1">
                <Lock className="h-3 w-3" /> Système
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        <div className="grid lg:grid-cols-2 gap-6 py-6">
          {/* Editor column */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Nom interne</Label>
                <Input
                  value={local.name}
                  disabled={isSystem}
                  onChange={(e) => setLocal({ ...local, name: e.target.value })}
                  placeholder="ex. Relance JPO J+3"
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
              </div>
              <div>
                <Label>Catégorie</Label>
                <Select
                  value={local.category}
                  disabled={isSystem}
                  onValueChange={(v) => setLocal({ ...local, category: v })}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORIES).filter(([k]) => k !== 'system').map(([k, l]) => (
                      <SelectItem key={k} value={k}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Sujet</Label>
              <Input
                value={local.subject}
                onChange={(e) => setLocal({ ...local, subject: e.target.value })}
                placeholder="Bonjour {{prenom}}, …"
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>

            <div>
              <Label className="mb-2 block">Variables (cliquez pour insérer)</Label>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_VARIABLES.map((v) => (
                  <Button
                    key={v.name} type="button" variant="outline" size="sm"
                    className="h-7 text-xs border-[hsl(220,20%,25%)]"
                    onClick={() => insertVar(v.name)}
                    title={v.description}
                  >
                    {`{{${v.name}}}`}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-2 block">Mode de rédaction</Label>
              <Tabs value={sourceMode} onValueChange={(v) => setSourceMode(v as 'markdown' | 'html')}>
                <TabsList className="bg-[hsl(220,20%,16%)] border border-[hsl(220,20%,25%)] w-full grid grid-cols-2 h-auto p-1">
                  <TabsTrigger
                    value="markdown"
                    className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground py-2"
                  >
                    ✍️ Éditeur Markdown
                  </TabsTrigger>
                  <TabsTrigger
                    value="html"
                    className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground py-2"
                  >
                    📋 Coller / importer du HTML
                  </TabsTrigger>
                </TabsList>

              <TabsContent value="markdown" className="space-y-4 mt-4">
                <div className="p-3 rounded-lg bg-[hsl(220,20%,16%)] border border-[hsl(220,20%,25%)] space-y-2">
                  <Label>Habillage automatique</Label>
                  <p className="text-xs text-muted-foreground">
                    Ajoute la bannière du haut, la formule « Madame, Monsieur, » et le footer WeiD.
                    Vous ne rédigez que le corps du mail.
                  </p>
                  <Select
                    value={
                      local.wrapper_variant
                        ? local.wrapper_variant
                        : (local.use_auto_wrapper ? 'legacy' : 'none')
                    }
                    onValueChange={(v) => {
                      if (v === 'none') {
                        setLocal({ ...local, wrapper_variant: null, use_auto_wrapper: false });
                      } else if (v === 'legacy') {
                        setLocal({ ...local, wrapper_variant: null, use_auto_wrapper: true });
                      } else {
                        setLocal({ ...local, wrapper_variant: v as WrapperVariant, use_auto_wrapper: false });
                      }
                    }}
                  >
                    <SelectTrigger className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Aucun habillage</SelectItem>
                      <SelectItem value="prepa">Habillage Prépa (bannière ECG/MPSI/PCSI)</SelectItem>
                      <SelectItem value="talents">Habillage Talents — Sportifs (kayak)</SelectItem>
                      <SelectItem value="talents_artiste">Habillage Talents — Artistes (piano)</SelectItem>
                      <SelectItem value="legacy">Habillage WeiD classique (avec « Bonjour prénom »)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="p-3 rounded-lg bg-[hsl(220,20%,16%)] border border-[hsl(220,20%,25%)] flex items-start gap-3">
                  <Switch
                    checked={!!local.include_rdv_card}
                    onCheckedChange={(v) => setLocal({ ...local, include_rdv_card: v })}
                    className="mt-1"
                  />
                  <div className="space-y-1">
                    <Label className="cursor-pointer">Inclure l'encart « RDV François Libert »</Label>
                    <p className="text-xs text-muted-foreground">
                      Ajoute en bas du corps du mail la carte sombre avec photo, fonction et bouton « Prendre RDV »
                      (identique à celle envoyée avec la brochure WeiD School Talents).
                    </p>
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">
                    {(local.wrapper_variant || local.use_auto_wrapper) ? 'Corps du mail (Markdown)' : 'Contenu complet (Markdown)'}
                  </Label>
                  {hasOnlyHtml && (
                    <div className="mb-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded p-2">
                      Ce template a été créé avant l'éditeur Markdown. Le HTML existant reste actif tant
                      que vous n'écrivez pas de Markdown ici. Sauvegarder avec du Markdown remplacera le HTML.
                    </div>
                  )}
                  <MarkdownCampaignEditor
                    value={local.body_md ?? ''}
                    onChange={(v) => setLocal({ ...local, body_md: v })}
                    height={420}
                  />
                </div>
              </TabsContent>

              <TabsContent value="html" className="space-y-3 mt-4">
                <div className="text-xs text-muted-foreground bg-[hsl(220,20%,16%)] border border-[hsl(220,20%,25%)] rounded p-3">
                  Collez ici le HTML complet de votre email (ex. exporté depuis un générateur, Figma,
                  ChatGPT, etc.). L'habillage WeiD automatique sera désactivé — votre HTML est envoyé
                  tel quel. Les variables <code>{`{{prenom}}`}</code>, <code>{`{{nom}}`}</code>… restent
                  interprétées.
                </div>
                <div className="flex gap-2 items-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".html,.htm,text/html"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const text = await file.text();
                      setLocal({ ...local, body_html: text });
                      toast.success(`HTML importé depuis ${file.name}`);
                      e.target.value = '';
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="border-[hsl(220,20%,25%)]"
                  >
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Importer un fichier .html
                  </Button>
                  {local.body_html && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setLocal({ ...local, body_html: '' })}
                    >
                      Vider
                    </Button>
                  )}
                  <span className="text-xs text-muted-foreground ml-auto">
                    {(local.body_html ?? '').length.toLocaleString('fr-FR')} caractères
                  </span>
                </div>
                <Textarea
                  value={local.body_html ?? ''}
                  onChange={(e) => setLocal({ ...local, body_html: e.target.value })}
                  placeholder="<!DOCTYPE html><html>…</html>"
                  className="font-mono text-xs bg-[hsl(220,20%,8%)] border-[hsl(220,20%,25%)] min-h-[420px]"
                />
              </TabsContent>
              </Tabs>
            </div>

            <AttachmentsManager templateId={local.id} disabled={saving} />
          </div>

          {/* Preview column */}
          <div className="space-y-3">
            <Tabs defaultValue="preview">
              <TabsList>
                <TabsTrigger value="preview">Aperçu</TabsTrigger>
                <TabsTrigger value="html">HTML généré</TabsTrigger>
              </TabsList>
              <TabsContent value="preview">
                <div className="text-xs text-muted-foreground mb-2">
                  Sujet : <strong>{renderTemplate(local.subject, SAMPLE_VARS) || '(vide)'}</strong>
                </div>
                <div className="rounded-lg p-4 max-h-[600px] overflow-auto" style={{ background: '#f5f0e6' }}>
                  <div
                    style={{ background: '#fff', padding: 24, borderRadius: 8 }}
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                  />
                </div>
              </TabsContent>
              <TabsContent value="html">
                <pre className="text-xs bg-[hsl(220,20%,8%)] border border-[hsl(220,20%,18%)] rounded p-3 max-h-[600px] overflow-auto">
                  {previewHtml}
                </pre>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <div className="sticky bottom-0 -mx-6 px-6 py-3 border-t border-[hsl(220,20%,18%)] bg-[hsl(220,20%,12%)] flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} className="border-[hsl(220,20%,25%)]">
            Annuler
          </Button>
          <Button onClick={() => onSave(local)} disabled={saving}>
            {saving ? 'Sauvegarde…' : 'Sauvegarder'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default AdminEmailTemplates;
