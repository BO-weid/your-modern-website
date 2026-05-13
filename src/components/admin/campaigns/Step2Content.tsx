import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FROM_EMAIL_OPTIONS } from '@/hooks/useCampaigns';
import { AVAILABLE_VARIABLES, buildVarsFromContact, renderTemplate } from './templateUtils';
import { useCampaignSegment, type SegmentFilters } from '@/hooks/useCampaignSegment';
import { useRef } from 'react';
import { Eye, Code2 } from 'lucide-react';

interface Props {
  name: string; setName: (v: string) => void;
  subject: string; setSubject: (v: string) => void;
  body: string; setBody: (v: string) => void;
  fromName: string; setFromName: (v: string) => void;
  fromEmail: string; setFromEmail: (v: string) => void;
  replyTo: string; setReplyTo: (v: string) => void;
  filters: SegmentFilters;
  excludeRecentDays: number;
}

export default function Step2Content(props: Props) {
  const { name, setName, subject, setSubject, body, setBody, fromName, setFromName, fromEmail, setFromEmail, replyTo, setReplyTo, filters, excludeRecentDays } = props;
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const { data: summary } = useCampaignSegment(filters, excludeRecentDays, null);
  const sample = buildVarsFromContact(summary?.first_contact);
  const previewSubject = renderTemplate(subject, sample) || '(sujet vide)';
  const previewBody = renderTemplate(body, sample) || '(contenu vide)';

  const insertVariable = (varName: string) => {
    const ta = bodyRef.current;
    if (!ta) { setBody(body + ` {{${varName}}}`); return; }
    const start = ta.selectionStart, end = ta.selectionEnd;
    const before = body.slice(0, start), after = body.slice(end);
    const tag = `{{${varName}}}`;
    setBody(before + tag + after);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + tag.length, start + tag.length);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Étape 2 — Contenu</h2>
        <p className="text-sm text-muted-foreground">
          Rédigez votre message et personnalisez-le avec des variables. L'aperçu utilise toujours le premier destinataire du segment.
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
      </Card>

      <Card className="p-5 space-y-3 bg-muted/20">
        <div className="flex items-center justify-between">
          <Label>Variables disponibles</Label>
          <span className="text-xs text-muted-foreground">Cliquer pour insérer</span>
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
            <TabsTrigger value="preview"><Eye className="h-3 w-3 mr-1" /> Aperçu</TabsTrigger>
          </TabsList>
          <TabsContent value="edit">
            <Textarea
              ref={bodyRef}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={`Bonjour {{prenom}},\n\nNous sommes ravis de vous présenter…`}
              className="min-h-[280px] font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Si une variable est vide pour un destinataire, elle sera retirée du texte (pas de "Bonjour ,").
            </p>
          </TabsContent>
          <TabsContent value="preview">
            <div className="rounded-md border border-border/40 bg-background p-4 space-y-2">
              <div className="text-xs text-muted-foreground">
                Aperçu rendu pour : <strong>{summary?.first_contact?.first_name} {summary?.first_contact?.last_name}</strong> ({summary?.first_contact?.email})
              </div>
              <div className="font-medium pt-2 border-t border-border/30">{previewSubject}</div>
              <div className="whitespace-pre-wrap text-sm">{previewBody}</div>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
