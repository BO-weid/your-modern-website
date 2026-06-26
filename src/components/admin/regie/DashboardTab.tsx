import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
const num = (n: number) => n.toLocaleString("fr-FR");

interface CampaignRow extends CampaignCache {
  spend: number;
  clicks: number;
  impressions: number;
  conversions: number;
  cpa: number | null; // coût par conversion
  ctr: number | null;
}

export default function DashboardTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [syncing, setSyncing] = useState(false);

  const { data: campaigns = [] } = useQuery({
    queryKey: ["regie-campaigns"],
    queryFn: async (): Promise<CampaignCache[]> => {
      const { data, error } = await marketingTable("campaigns_cache").select("*");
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

  // Agrège les insights (30 j) par campagne
  const rows: CampaignRow[] = useMemo(() => {
    const byCampaign = new Map<string, { spend: number; clicks: number; impressions: number; conversions: number }>();
    for (const i of insights) {
      if (i.object_level !== "campaign") continue;
      const acc = byCampaign.get(i.object_id) ?? { spend: 0, clicks: 0, impressions: 0, conversions: 0 };
      acc.spend += i.spend ?? 0;
      acc.clicks += i.clicks ?? 0;
      acc.impressions += i.impressions ?? 0;
      acc.conversions += i.conversions ?? 0;
      byCampaign.set(i.object_id, acc);
    }
    return campaigns
      .map((c) => {
        const a = byCampaign.get(c.id) ?? { spend: 0, clicks: 0, impressions: 0, conversions: 0 };
        return {
          ...c,
          ...a,
          cpa: a.conversions > 0 ? a.spend / a.conversions : null,
          ctr: a.impressions > 0 ? (a.clicks / a.impressions) * 100 : null,
        };
      })
      .sort((x, y) => y.spend - x.spend);
  }, [campaigns, insights]);

  const active = rows.filter((r) => r.status === "ACTIVE");
  const paused = rows.filter((r) => r.status !== "ACTIVE");
  const totals = rows.reduce(
    (acc, r) => ({ spend: acc.spend + r.spend, conversions: acc.conversions + r.conversions, clicks: acc.clicks + r.clicks }),
    { spend: 0, conversions: 0, clicks: 0 },
  );
  const globalCpa = totals.conversions > 0 ? totals.spend / totals.conversions : null;

  const lastSync = campaigns.reduce<string | null>((m, c) => (!m || c.synced_at > m ? c.synced_at : m), null);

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

  const renderTable = (list: CampaignRow[], emptyLabel: string) =>
    list.length === 0 ? (
      <p className="text-sm text-muted-foreground">{emptyLabel}</p>
    ) : (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>Objectif</TableHead>
            <TableHead className="text-right">Budget/j</TableHead>
            <TableHead className="text-right">Dépense (30j)</TableHead>
            <TableHead className="text-right">Conversions</TableHead>
            <TableHead className="text-right">CPA</TableHead>
            <TableHead className="text-right">CTR</TableHead>
            <TableHead className="text-right">Créée le</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.map((c) => (
            <TableRow key={c.id}>
              <TableCell className="font-medium">{c.name}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{c.objective ?? "—"}</TableCell>
              <TableCell className="text-right">{euro(c.daily_budget)}</TableCell>
              <TableCell className="text-right">{euro(c.spend)}</TableCell>
              <TableCell className="text-right">{num(c.conversions)}</TableCell>
              <TableCell className="text-right">{c.cpa == null ? "—" : euro(c.cpa)}</TableCell>
              <TableCell className="text-right">{c.ctr == null ? "—" : `${c.ctr.toFixed(2)}%`}</TableCell>
              <TableCell className="text-right text-xs text-muted-foreground">
                {c.created_time ? format(new Date(c.created_time), "dd MMM yyyy", { locale: fr }) : "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {lastSync ? `Données Meta du ${format(new Date(lastSync), "dd MMM yyyy 'à' HH:mm", { locale: fr })}` : "Pas encore synchronisé"}
        </p>
        <Button onClick={refresh} disabled={syncing} variant="outline" size="sm">
          <RefreshCw className={`mr-2 h-4 w-4 ${syncing ? "animate-spin" : ""}`} /> Rafraîchir depuis Meta
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Campagnes actives</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{active.length}/{rows.length}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Dépense (30 j)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{euro(totals.spend)}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Conversions</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{num(totals.conversions)}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Coût / conversion</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{globalCpa == null ? "—" : euro(globalCpa)}</CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Badge variant="default">Actives</Badge> {active.length} campagne(s)</CardTitle></CardHeader>
        <CardContent>{renderTable(active, "Aucune campagne active.")}</CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Badge variant="secondary">En pause</Badge> {paused.length} campagne(s)</CardTitle></CardHeader>
        <CardContent>
          {campaigns.length === 0
            ? <p className="text-sm text-muted-foreground">Aucune campagne en cache. Renseigne la connexion Meta dans Réglages puis clique « Rafraîchir ».</p>
            : renderTable(paused, "Aucune campagne en pause.")}
        </CardContent>
      </Card>
    </div>
  );
}
