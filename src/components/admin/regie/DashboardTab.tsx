import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { marketingTable } from "@/integrations/regie/client";
import type { CampaignCache, InsightCache } from "@/integrations/regie/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const euro = (n: number | null | undefined) =>
  n == null ? "—" : new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

export default function DashboardTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [syncing, setSyncing] = useState(false);

  const { data: campaigns = [] } = useQuery({
    queryKey: ["regie-campaigns"],
    queryFn: async (): Promise<CampaignCache[]> => {
      const { data, error } = await marketingTable("campaigns_cache").select("*").order("synced_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: insights = [] } = useQuery({
    queryKey: ["regie-insights"],
    queryFn: async (): Promise<InsightCache[]> => {
      const { data, error } = await marketingTable("insights_cache").select("*");
      if (error) throw error;
      return data ?? [];
    },
  });

  const totals = insights.reduce(
    (acc, i) => ({
      spend: acc.spend + (i.spend ?? 0),
      impressions: acc.impressions + (i.impressions ?? 0),
      clicks: acc.clicks + (i.clicks ?? 0),
      conversions: acc.conversions + (i.conversions ?? 0),
    }),
    { spend: 0, impressions: 0, clicks: 0, conversions: 0 },
  );
  const activeCount = campaigns.filter((c) => c.status === "ACTIVE").length;

  const refresh = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("meta-sync");
      if (error) throw error;
      if (data?.ok === false) {
        toast({ title: "Synchronisation impossible", description: data.message, variant: "destructive" });
      } else {
        toast({ title: "Synchronisé", description: `${data.campaigns} campagnes, ${data.insights} relevés.` });
        qc.invalidateQueries({ queryKey: ["regie-campaigns"] });
        qc.invalidateQueries({ queryKey: ["regie-insights"] });
      }
    } catch (e) {
      toast({ title: "Erreur", description: (e as Error).message, variant: "destructive" });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={refresh} disabled={syncing} variant="outline" size="sm">
          <RefreshCw className={`mr-2 h-4 w-4 ${syncing ? "animate-spin" : ""}`} /> Rafraîchir depuis Meta
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Campagnes actives</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{activeCount}/{campaigns.length}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Dépense (30 j)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{euro(totals.spend)}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Clics</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{totals.clicks.toLocaleString("fr-FR")}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Conversions</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{totals.conversions.toLocaleString("fr-FR")}</CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Campagnes</CardTitle></CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune campagne en cache. Renseigne la connexion Meta dans Réglages puis clique « Rafraîchir ».</p>
          ) : (
            <Table>
              <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Statut</TableHead><TableHead>Objectif</TableHead><TableHead className="text-right">Budget/j</TableHead><TableHead className="text-right">Synchro</TableHead></TableRow></TableHeader>
              <TableBody>
                {campaigns.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell><Badge variant={c.status === "ACTIVE" ? "default" : "secondary"}>{c.status}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{c.objective ?? "—"}</TableCell>
                    <TableCell className="text-right">{euro(c.daily_budget)}</TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">{format(new Date(c.synced_at), "dd MMM HH:mm", { locale: fr })}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
