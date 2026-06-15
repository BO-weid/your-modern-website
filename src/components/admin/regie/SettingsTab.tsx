import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { marketingTable } from "@/integrations/regie/client";
import type { MetaConfig } from "@/integrations/regie/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMarketingRole } from "@/hooks/useMarketingRole";

export default function SettingsTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { isAdmin } = useMarketingRole();
  const [form, setForm] = useState<Partial<MetaConfig>>({});

  const { data: config } = useQuery({
    queryKey: ["regie-config"],
    queryFn: async (): Promise<MetaConfig | null> => {
      const { data, error } = await marketingTable("meta_config").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => { if (config) setForm(config); }, [config]);

  const save = async () => {
    try {
      const payload = {
        ad_account_id: form.ad_account_id || null,
        business_id: form.business_id || null,
        page_id: form.page_id || null,
        ig_user_id: form.ig_user_id || null,
        budget_threshold_eur: Number(form.budget_threshold_eur ?? 0),
        currency: form.currency || "EUR",
      };
      const q = config?.id
        ? marketingTable("meta_config").update(payload).eq("id", config.id)
        : marketingTable("meta_config").insert(payload);
      const { error } = await q;
      if (error) throw error;
      toast({ title: "Réglages enregistrés" });
      qc.invalidateQueries({ queryKey: ["regie-config"] });
    } catch (e) {
      toast({ title: "Erreur", description: (e as Error).message, variant: "destructive" });
    }
  };

  const connected = !!config?.ad_account_id;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">État de la connexion Meta</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span>Compte publicitaire :</span>
            <Badge variant={connected ? "default" : "secondary"}>{connected ? "Configuré" : "Non configuré"}</Badge>
          </div>
          <p className="text-muted-foreground">
            🔒 Le <strong>token Meta</strong> et les clés API se configurent <strong>côté Supabase</strong> (Vault + secrets des
            Edge Functions) par un administrateur — jamais dans cette interface. Voir <code>SETUP.md</code>.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Configuration (non sensible)</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {(["ad_account_id", "business_id", "page_id", "ig_user_id"] as const).map((k) => (
            <div key={k} className="space-y-1">
              <Label htmlFor={k}>{k}</Label>
              <Input id={k} value={(form[k] as string) ?? ""} disabled={!isAdmin}
                onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
            </div>
          ))}
          <div className="space-y-1">
            <Label htmlFor="threshold">Seuil de validation budgétaire (€/jour) — au-delà : validation DG</Label>
            <Input id="threshold" type="number" value={form.budget_threshold_eur ?? 0} disabled={!isAdmin}
              onChange={(e) => setForm((f) => ({ ...f, budget_threshold_eur: Number(e.target.value) }))} />
          </div>
          {isAdmin ? (
            <Button onClick={save}>Enregistrer</Button>
          ) : (
            <p className="text-sm text-muted-foreground">Seul un marketing_admin (DG) peut modifier ces réglages.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
