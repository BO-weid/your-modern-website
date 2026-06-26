import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, Loader2, ExternalLink, Search, Bot } from 'lucide-react';

interface Proposal {
  id: string;
  week_of: string;
  kind: 'seo' | 'ai_seo';
  title: string;
  suggested_slug: string;
  rationale: string | null;
  target_query: string | null;
  formation_tags: string[];
  status: string;
  generated_post_id: string | null;
}

const AdminBlogTopics = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: pending, isLoading } = useQuery({
    queryKey: ['blog-topic-proposals', 'pending'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_topic_proposals')
        .select('*')
        .eq('status', 'pending')
        .order('week_of', { ascending: false })
        .order('kind', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Proposal[];
    },
  });

  const { data: processed } = useQuery({
    queryKey: ['blog-topic-proposals', 'processed'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_topic_proposals')
        .select('*')
        .neq('status', 'pending')
        .order('validated_at', { ascending: false })
        .limit(30);
      if (error) throw error;
      return (data ?? []) as Proposal[];
    },
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['blog-topic-proposals'] });
    queryClient.invalidateQueries({ queryKey: ['blog-pending-proposals-count'] });
  };

  const reject = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('blog_topic_proposals')
        .update({ status: 'rejected', validated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast({ title: 'Proposition rejetée' });
    },
    onError: (e: unknown) => toast({ title: 'Erreur', description: String(e), variant: 'destructive' }),
  });

  const validate = async (id: string) => {
    setBusyId(id);
    try {
      const { data, error } = await supabase.functions.invoke('generate-blog-article', {
        body: { proposal_id: id },
      });
      if (error) throw error;
      if (data && data.ok === false) throw new Error(data.error || 'Échec de génération');
      refresh();
      toast({
        title: 'Brouillon généré',
        description: `Article créé en brouillon (caché du site). Slug : ${data?.slug ?? ''}`,
      });
    } catch (e) {
      toast({ title: 'Erreur de génération', description: String((e as Error).message ?? e), variant: 'destructive' });
    } finally {
      setBusyId(null);
    }
  };

  const KindBadge = ({ kind }: { kind: 'seo' | 'ai_seo' }) =>
    kind === 'seo' ? (
      <Badge variant="outline" className="gap-1"><Search className="h-3 w-3" /> SEO</Badge>
    ) : (
      <Badge variant="outline" className="gap-1 border-primary/40 text-primary"><Bot className="h-3 w-3" /> AI-SEO</Badge>
    );

  const seo = (pending ?? []).filter((p) => p.kind === 'seo');
  const aiSeo = (pending ?? []).filter((p) => p.kind === 'ai_seo');

  const ProposalCard = ({ p }: { p: Proposal }) => (
    <Card className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]">
      <CardContent className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h4 className="font-medium text-foreground">{p.title}</h4>
          <KindBadge kind={p.kind} />
        </div>
        {p.target_query && (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium">Requête cible :</span> {p.target_query}
          </p>
        )}
        {p.rationale && <p className="text-sm text-muted-foreground">{p.rationale}</p>}
        {p.formation_tags?.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {p.formation_tags.map((t) => (
              <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2 pt-2">
          <Button size="sm" onClick={() => validate(p.id)} disabled={busyId === p.id}>
            {busyId === p.id ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
            Valider & générer
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={() => reject.mutate(p.id)}
            disabled={busyId === p.id}
          >
            <X className="h-4 w-4 mr-1" /> Rejeter
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Chargement…</p>;
  }

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        Sujets proposés chaque semaine (SEO &amp; AI-SEO). « Valider » génère un brouillon complet
        d'article, <strong>caché du site</strong> (non listé) mais indexable pour le référencement
        sur les moteurs et les IA. Relisez puis publiez depuis l'onglet Articles.
      </p>

      {(pending ?? []).length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune proposition en attente.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-serif text-foreground flex items-center gap-2">
              <Search className="h-4 w-4" /> SEO ({seo.length})
            </h3>
            {seo.map((p) => <ProposalCard key={p.id} p={p} />)}
          </div>
          <div className="space-y-3">
            <h3 className="font-serif text-foreground flex items-center gap-2">
              <Bot className="h-4 w-4" /> AI-SEO ({aiSeo.length})
            </h3>
            {aiSeo.map((p) => <ProposalCard key={p.id} p={p} />)}
          </div>
        </div>
      )}

      {(processed ?? []).length > 0 && (
        <div className="space-y-2">
          <h3 className="font-serif text-foreground text-sm uppercase tracking-wide text-muted-foreground">
            Traitées récemment
          </h3>
          <div className="divide-y divide-[hsl(220,20%,20%)] rounded-lg border border-[hsl(220,20%,20%)]">
            {(processed ?? []).map((p) => (
              <div key={p.id} className="p-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-foreground truncate">{p.title}</span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge
                    variant="outline"
                    className={
                      p.status === 'generated'
                        ? 'text-green-400 border-green-500/40'
                        : p.status === 'rejected'
                        ? 'text-muted-foreground'
                        : 'text-destructive border-destructive/40'
                    }
                  >
                    {p.status === 'generated' ? 'Brouillon créé' : p.status === 'rejected' ? 'Rejetée' : p.status}
                  </Badge>
                  {p.generated_post_id && (
                    <a
                      href={`/blog/${p.suggested_slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1"
                    >
                      Voir <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBlogTopics;
