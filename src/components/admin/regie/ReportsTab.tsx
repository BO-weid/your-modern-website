import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { marketingTable } from "@/integrations/regie/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Report {
  id: string;
  title: string | null;
  content: string | null;
  period_start: string | null;
  period_end: string | null;
  posted_to_slack: boolean;
  created_at: string;
}

export default function ReportsTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [generating, setGenerating] = useState(false);

  const { data: reports = [] } = useQuery({
    queryKey: ["regie-reports"],
    queryFn: async (): Promise<Report[]> => {
      const { data, error } = await marketingTable("reports").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

  const generate = async () => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("regie-weekly-report");
      if (error) throw error;
      toast({
        title: "Rapport généré",
        description: data?.posted_to_slack ? "Envoyé sur Slack #reporting." : "Archivé (Slack non configuré).",
      });
      qc.invalidateQueries({ queryKey: ["regie-reports"] });
    } catch (e) {
      toast({ title: "Erreur", description: (e as Error).message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Recommandations d'optimisation générées par l'IA. Envoi automatique chaque mardi matin sur Slack <strong>#reporting</strong>.
        </p>
        <Button onClick={generate} disabled={generating} size="sm">
          <Sparkles className={`mr-2 h-4 w-4 ${generating ? "animate-pulse" : ""}`} />
          {generating ? "Génération…" : "Générer maintenant"}
        </Button>
      </div>

      {reports.length === 0 && (
        <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Aucun rapport pour l'instant. Clique « Générer maintenant ».</CardContent></Card>
      )}

      {reports.map((r) => (
        <Card key={r.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base">{r.title ?? "Rapport"}</CardTitle>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              {r.posted_to_slack && <Badge variant="secondary"><Send className="mr-1 h-3 w-3" /> Slack</Badge>}
              {format(new Date(r.created_at), "dd MMM yyyy 'à' HH:mm", { locale: fr })}
            </span>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap text-sm leading-relaxed">{r.content}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
