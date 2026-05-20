import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';

interface Settings {
  id: string;
  greeting_template: string;
  signature_html: string;
  footer_address: string;
}

export default function EmailWrapperSettings() {
  const qc = useQueryClient();
  const [local, setLocal] = useState<Settings | null>(null);

  const { data } = useQuery({
    queryKey: ['email-template-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_template_settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as Settings;
    },
  });

  useEffect(() => {
    if (data) setLocal(data);
  }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      if (!local) return;
      const { error } = await supabase
        .from('email_template_settings')
        .update({
          greeting_template: local.greeting_template,
          signature_html: local.signature_html,
          footer_address: local.footer_address,
          updated_at: new Date().toISOString(),
        })
        .eq('id', local.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Réglages enregistrés');
      qc.invalidateQueries({ queryKey: ['email-template-settings'] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  if (!local) return null;

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader>
        <CardTitle className="text-foreground font-serif flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          Habillage automatique des emails
        </CardTitle>
        <CardDescription>
          Intro, signature et adresse appliquées à tous les templates avec habillage WeiD activé.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Intro automatique</Label>
          <Input
            value={local.greeting_template}
            onChange={(e) => setLocal({ ...local, greeting_template: e.target.value })}
            placeholder="Bonjour {{prenom}},"
            className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
          />
          <p className="text-xs text-muted-foreground">
            Variables : <code>{`{{prenom}}`}</code>, <code>{`{{nom}}`}</code>, <code>{`{{civilite}}`}</code>.
            Si le prénom est vide, l'intro se replie automatiquement en "Bonjour,".
          </p>
        </div>
        <div className="space-y-2">
          <Label>Signature (HTML)</Label>
          <Textarea
            value={local.signature_html}
            onChange={(e) => setLocal({ ...local, signature_html: e.target.value })}
            rows={4}
            className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)] font-mono text-xs"
          />
        </div>
        <div className="space-y-2">
          <Label>Adresse footer</Label>
          <Input
            value={local.footer_address}
            onChange={(e) => setLocal({ ...local, footer_address: e.target.value })}
            className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
          />
        </div>
        <Button onClick={() => save.mutate()} disabled={save.isPending}>
          {save.isPending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </CardContent>
    </Card>
  );
}
