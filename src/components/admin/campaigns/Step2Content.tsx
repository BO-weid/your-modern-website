import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FROM_EMAIL_OPTIONS } from '@/hooks/useCampaigns';
import { AVAILABLE_VARIABLES, buildVarsFromContact, renderTemplate, injectRdvCard } from './templateUtils';
import { useCampaignSegment, type SegmentFilters } from '@/hooks/useCampaignSegment';
import { Eye, Code2, FileText } from 'lucide-react';
import MarkdownCampaignEditor from './MarkdownCampaignEditor';
import { CAMPAIGN_TEMPLATES } from './campaignTemplates';
import { markdownToEmailHtml } from '@/lib/markdownToEmailHtml';
import { wrapVariantPreview, francoisLibertRdvCardPreview, type WrapperVariant as PreviewVariant } from '@/lib/emailWrapperPreview';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

type WrapperVariant = 'prepa' | 'talents' | 'talents_artiste';

interface Props {
  name: string; setName: (v: string) => void;
  subject: string; setSubject: (v: string) => void;
  body: string; setBody: (v: string) => void;
  fromName: string; setFromName: (v: string) => void;
  fromEmail: string; setFromEmail: (v: string) => void;
  replyTo: string; setReplyTo: (v: string) => void;
  wrapperVariant: WrapperVariant | null; setWrapperVariant: (v: WrapperVariant | null) => void;
  includeRdvCard: boolean; setIncludeRdvCard: (v: boolean) => void;
  filters: SegmentFilters;
  excludeRecentDays: number;
}

export default function Step2Content(props: Props) {
  const { name, setName, subject, setSubject, body, setBody, fromName, setFromName, fromEmail, setFromEmail, replyTo, setReplyTo, wrapperVariant, setWrapperVariant, includeRdvCard, setIncludeRdvCard, filters, excludeRecentDays } = props;
  const [confirmTemplate, setConfirmTemplate] = useState<string>('');

  const { data: dbTemplates = [] } = useQuery({
    queryKey: ['email_templates', 'campaign-loader'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_templates')
        .select('id, name, subject, body_md, html_content, wrapper_variant, include_rdv_card')
        .order('name', { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: summary } = useCampaignSegment(filters, excludeRecentDays, null);
  const sample = buildVarsFromContact(summary?.first_contact);
  const previewSubject = renderTemplate(subject, sample) || '(sujet vide)';
  const renderedBody = renderTemplate(body, sample);
  const rdvHtml = francoisLibertRdvCardPreview();
  const bodyHtml = markdownToEmailHtml(renderedBody) || '<p style="color:#999;font-style:italic">(contenu vide)</p>';
  const innerHtml = injectRdvCard(bodyHtml, rdvHtml, includeRdvCard);
  const previewHtml = wrapperVariant
    ? wrapVariantPreview(innerHtml, wrapperVariant as PreviewVariant)
    : innerHtml;

  const insertVariable = (varName: string) => {
    const ta = document.querySelector<HTMLTextAreaElement>('.w-md-editor-text-input');
    const tag = `{{${varName}}}`;
    if (!ta) { setBody(body + ' ' + tag); return; }
    const start = ta.selectionStart, end = ta.selectionEnd;
    setBody(body.slice(0, start) + tag + body.slice(end));
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + tag.length, start + tag.length);
    });
  };

  const applyTemplate = (id: string) => {
    if (id.startsWith('db:')) {
      const tpl = dbTemplates.find((t) => `db:${t.id}` === id);
      if (!tpl) return;
      if (body.trim().length > 0 && !confirm('Remplacer le contenu actuel par le template ?')) return;
      setSubject(tpl.subject ?? '');
      setBody(tpl.body_md && tpl.body_md.trim() ? tpl.body_md : (tpl.html_content ?? ''));
      setWrapperVariant(((tpl as any).wrapper_variant as PreviewVariant | null) ?? null);
      setIncludeRdvCard(!!(tpl as any).include_rdv_card);
      setConfirmTemplate('');
      return;
    }
    const tpl = CAMPAIGN_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    if (body.trim().length > 0 && !confirm('Remplacer le contenu actuel par le template ?')) return;
    setSubject(tpl.subject);
    setBody(tpl.body);
    setConfirmTemplate('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Étape 2 — Contenu</h2>
        <p className="text-sm text-muted-foreground">
          Rédigez votre message en Markdown. L'aperçu utilise toujours le premier destinataire du segment.
        </p>
      </div>

      <Card className="p-5 space-y-4 bg-muted/20">
        <div>
          <Label>Nom interne de la campagne</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Relance JPO Décembre — Talents" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Nom expéditeur</Label>
            <Input value={fromName} onChange={(e) => setFromName(e.target.value)} />
          </div>
          <div>
            <Label>Adresse expéditeur</Label>
            <Select value={fromEmail} onValueChange={(v) => {
              setFromEmail(v);
              const opt = FROM_EMAIL_OPTIONS.find((o) => o.email === v);
              if (opt) setFromName(opt.name);
            }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FROM_EMAIL_OPTIONS.map((o) => (
                  <SelectItem key={o.email} value={o.email}>{o.name} &lt;{o.email}&gt;</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Adresse de réponse (reply-to)</Label>
          <Input value={replyTo} onChange={(e) => setReplyTo(e.target.value)} placeholder="francois.libert@weid.one" />
        </div>

        <div>
          <Label>Objet de l'email</Label>
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Bonjour {{prenom}}, …" />
        </div>

        <div className="pt-2 border-t border-border/30 space-y-3">
          <div>
            <Label>Habillage (bannière + footer WeiD)</Label>
            <Select
              value={wrapperVariant ?? 'none'}
              onValueChange={(v) => setWrapperVariant(v === 'none' ? null : (v as PreviewVariant))}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Aucun (mail brut, pas de bannière)</SelectItem>
                <SelectItem value="prepa">Prépa — bannière ECG/MPSI/PCSI</SelectItem>
                <SelectItem value="talents">Talents — bannière Bachelor</SelectItem>
                <SelectItem value="talents_artiste">Talents Artiste — bannière Bachelor artistes</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              L'habillage choisi est appliqué à l'envoi réel (tests et campagne). Avec un habillage, l'en-tête « Madame, Monsieur, » est ajouté automatiquement.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-md border border-border/40 px-3 py-2">
            <div>
              <Label className="text-sm">Encart « Prendre RDV avec François Libert »</Label>
              <p className="text-xs text-muted-foreground">Ajoute le bloc photo + bouton orange Calendly. Par défaut en bas du message — insérez <code className="bg-muted px-1 rounded">{'{{RDV_CARD}}'}</code> dans le corps pour le placer ailleurs et écrire du texte après.</p>
            </div>
            <Switch checked={includeRdvCard} onCheckedChange={setIncludeRdvCard} />
          </div>
        </div>
      </Card>

      <Card className="p-5 space-y-3 bg-muted/20">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Label>Variables disponibles</Label>
          <div className="flex items-center gap-2">
            <Select value={confirmTemplate} onValueChange={(v) => { setConfirmTemplate(v); applyTemplate(v); }}>
              <SelectTrigger className="w-[230px] h-8 text-xs">
                <FileText className="h-3 w-3 mr-1" />
                <SelectValue placeholder="Charger un template…" />
              </SelectTrigger>
              <SelectContent>
                {dbTemplates.length > 0 && (
                  <>
                    <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-muted-foreground">Mes templates</div>
                    {dbTemplates.map((t) => (
                      <SelectItem key={`db:${t.id}`} value={`db:${t.id}`}>{t.name}</SelectItem>
                    ))}
                    <div className="my-1 h-px bg-border" />
                  </>
                )}
                <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-muted-foreground">Modèles prédéfinis</div>
                {CAMPAIGN_TEMPLATES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">Cliquer une variable pour insérer</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_VARIABLES.map((v) => (
            <Badge key={v.name} variant="outline" className="cursor-pointer" onClick={() => insertVariable(v.name)} title={v.description}>
              {`{{${v.name}}}`}
            </Badge>
          ))}
        </div>

        <Tabs defaultValue="edit">
          <TabsList>
            <TabsTrigger value="edit"><Code2 className="h-3 w-3 mr-1" /> Édition</TabsTrigger>
            <TabsTrigger value="preview"><Eye className="h-3 w-3 mr-1" /> Aperçu mail</TabsTrigger>
          </TabsList>
          <TabsContent value="edit">
            <MarkdownCampaignEditor value={body} onChange={setBody} height={460} />
            <div className="text-xs text-muted-foreground mt-2 space-y-1">
              <p>• Si une variable est vide pour un destinataire, elle sera retirée du texte (pas de "Bonjour ,").</p>
              <p>• Bouton CTA : syntaxe spéciale <code className="bg-muted px-1 rounded">[BOUTON: texte](url)</code>, rendue comme un bouton orange centré.</p>
              <p>• Images uploadées via la bibliothèque (icône image) — elles sont stockées en public.</p>
            </div>
          </TabsContent>
          <TabsContent value="preview">
            <div className="rounded-md border border-border/40 bg-[#f8f7f4] p-4">
              <div className="text-xs text-muted-foreground mb-3">
                Aperçu rendu pour : <strong>{summary?.first_contact?.first_name} {summary?.first_contact?.last_name}</strong> ({summary?.first_contact?.email}) — largeur mail max 600px
              </div>
              <div className="text-xs text-muted-foreground mb-2">Objet : <strong>{previewSubject}</strong></div>
              {wrapperVariant ? (
                <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
              ) : (
                <div className="bg-white rounded-md mx-auto p-6" style={{ maxWidth: 600 }}>
                  <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
