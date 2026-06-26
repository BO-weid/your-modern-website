import { useQuery } from "@tanstack/react-query";
import { marketingTable } from "@/integrations/regie/client";
import type { AuditEntry } from "@/integrations/regie/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function AuditLogTab() {
  const { data: entries = [] } = useQuery({
    queryKey: ["regie-audit"],
    queryFn: async (): Promise<AuditEntry[]> => {
      const { data, error } = await marketingTable("audit_log").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Journal d'audit (lecture seule)</CardTitle></CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune entrée.</p>
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Action</TableHead><TableHead>Cible</TableHead><TableHead>Détail</TableHead></TableRow></TableHeader>
            <TableBody>
              {entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{format(new Date(e.created_at), "dd MMM HH:mm:ss", { locale: fr })}</TableCell>
                  <TableCell className="font-medium">{e.action}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{e.target_type}{e.target_id ? `: ${e.target_id.slice(0, 12)}…` : ""}</TableCell>
                  <TableCell className="max-w-md truncate text-xs">{JSON.stringify(e.after ?? e.before ?? {})}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
