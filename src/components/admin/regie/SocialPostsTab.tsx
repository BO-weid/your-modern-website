import { useQuery } from "@tanstack/react-query";
import { marketingTable } from "@/integrations/regie/client";
import type { SocialPost } from "@/integrations/regie/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  draft: "outline", scheduled: "secondary", published: "default", failed: "destructive",
};

export default function SocialPostsTab() {
  const { data: posts = [] } = useQuery({
    queryKey: ["regie-social"],
    queryFn: async (): Promise<SocialPost[]> => {
      const { data, error } = await marketingTable("social_posts").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Posts sociaux</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Les brouillons, programmations et publications se créent via l'agent (onglet « Agent ») puis passent par
          la file « Actions à valider ». Toute publication réelle respecte le mode DRY_RUN.
        </p>
        {posts.length === 0 && <p className="text-sm text-muted-foreground">Aucun post pour l'instant.</p>}
        {posts.map((p) => (
          <div key={p.id} className="rounded-md border p-3">
            <div className="flex items-center justify-between">
              <Badge variant="outline">{p.platform}</Badge>
              <span className="flex items-center gap-2">
                <Badge variant={statusVariant[p.status]}>{p.status}</Badge>
                {p.scheduled_at && <span className="text-xs text-muted-foreground">{format(new Date(p.scheduled_at), "dd MMM HH:mm", { locale: fr })}</span>}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{p.content}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
