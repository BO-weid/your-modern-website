import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { marketingTable } from "@/integrations/regie/client";
import type { PendingAction } from "@/integrations/regie/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMarketingRole } from "@/hooks/useMarketingRole";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const euro = (n: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  proposed: "outline", approved: "secondary", executed: "default", rejected: "destructive", failed: "destructive",
};

export default function PendingActionsTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { isAdmin } = useMarketingRole();
  const [busy, setBusy] = useState<string | null>(null);

  const { data: actions = [] } = useQuery({
    queryKey: ["regie-pending"],
    queryFn: async (): Promise<PendingAction[]> => {
      const { data, error } = await marketingTable("pending_actions").select("*").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  const decide = async (action: PendingAction, decision: "approve" | "reject") => {
    setBusy(action.id);
    try {
      const { data, error } = await supabase.functions.invoke("actions-execute", { body: { action_id: action.id, decision } });
      if (error) throw error;
      toast({
        title: decision === "approve" ? (data.status === "executed" ? "Exécuté" : "Traité") : "Rejeté",
        description: data.dry_run ? "Mode DRY_RUN : action simulée (non envoyée à Meta)." : `Statut : ${data.status}`,
      });
      qc.invalidateQueries({ queryKey: ["regie-pending"] });
      qc.invalidateQueries({ queryKey: ["regie-audit"] });
    } catch (e) {
      toast({ title: "Erreur", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const pending = actions.filter((a) => a.status === "proposed");
  const decided = actions.filter((a) => a.status !== "proposed");

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">À valider ({pending.length})</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {pending.length === 0 && <p className="text-sm text-muted-foreground">Aucune action en attente.</p>}
          {pending.map((a) => (
            <div key={a.id} className="rounded-md border p-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline">{a.type}</Badge>
                <span className="text-sm font-medium">{a.estimated_budget_impact > 0 ? `${euro(a.estimated_budget_impact)}/j` : "Pas d'impact budget"}</span>
              </div>
              {a.rationale && <p className="mt-2 text-sm text-muted-foreground">{a.rationale}</p>}
              <pre className="mt-2 overflow-x-auto rounded bg-muted p-2 text-xs">{JSON.stringify(a.payload, null, 2)}</pre>
              <div className="mt-3 flex gap-2">
                <Button size="sm" disabled={busy === a.id} onClick={() => decide(a, "approve")}>
                  <Check className="mr-1 h-4 w-4" /> Approuver
                </Button>
                <Button size="sm" variant="outline" disabled={busy === a.id} onClick={() => decide(a, "reject")}>
                  <X className="mr-1 h-4 w-4" /> Rejeter
                </Button>
                {a.estimated_budget_impact > 0 && !isAdmin && (
                  <span className="self-center text-xs text-muted-foreground">(validation DG possible selon le seuil)</span>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Historique des décisions</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {decided.length === 0 && <p className="text-sm text-muted-foreground">Rien pour l'instant.</p>}
          {decided.map((a) => (
            <div key={a.id} className="flex items-center justify-between border-b py-2 text-sm last:border-0">
              <span><Badge variant="outline" className="mr-2">{a.type}</Badge>{a.rationale?.slice(0, 60)}</span>
              <span className="flex items-center gap-2">
                <Badge variant={statusVariant[a.status]}>{a.status}</Badge>
                <span className="text-xs text-muted-foreground">{a.decided_at ? format(new Date(a.decided_at), "dd MMM HH:mm", { locale: fr }) : ""}</span>
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
