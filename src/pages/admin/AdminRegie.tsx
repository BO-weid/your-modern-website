import { useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useMarketingRole } from "@/hooks/useMarketingRole";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Megaphone, ArrowLeft } from "lucide-react";
import DryRunBanner from "@/components/admin/regie/DryRunBanner";
import DashboardTab from "@/components/admin/regie/DashboardTab";
import AgentTab from "@/components/admin/regie/AgentTab";
import PendingActionsTab from "@/components/admin/regie/PendingActionsTab";
import SocialPostsTab from "@/components/admin/regie/SocialPostsTab";
import AuditLogTab from "@/components/admin/regie/AuditLogTab";
import SettingsTab from "@/components/admin/regie/SettingsTab";

const TABS = ["dashboard", "agent", "validation", "social", "audit", "reglages"] as const;
type TabKey = typeof TABS[number];

export default function AdminRegie() {
  const navigate = useNavigate();
  const { tab } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { role, isMember, loading: roleLoading } = useMarketingRole();

  const loading = authLoading || roleLoading;
  const current: TabKey = (TABS.includes(tab as TabKey) ? tab : "dashboard") as TabKey;

  useEffect(() => {
    if (!authLoading && !user) navigate("/admin/login");
  }, [user, authLoading, navigate]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Chargement…</div>;
  }
  if (!isMember) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-semibold">Accès réservé à l'équipe marketing</h1>
        <p className="text-muted-foreground">Votre compte n'a pas de rôle marketing (rôle actuel : {role}).</p>
        <Link to="/admin" className="text-primary underline">Retour à l'admin</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Megaphone className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">Régie marketing Meta</h1>
          <Badge variant={role === "admin" ? "default" : "secondary"}>{role === "admin" ? "marketing_admin" : "marketing_member"}</Badge>
        </div>
        <Link to="/admin" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Admin
        </Link>
      </div>

      <DryRunBanner />

      <Tabs value={current} onValueChange={(v) => navigate(`/admin/regie/${v}`)}>
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="dashboard">Tableau de bord</TabsTrigger>
          <TabsTrigger value="agent">Agent</TabsTrigger>
          <TabsTrigger value="validation">Actions à valider</TabsTrigger>
          <TabsTrigger value="social">Posts sociaux</TabsTrigger>
          <TabsTrigger value="audit">Journal d'audit</TabsTrigger>
          <TabsTrigger value="reglages">Réglages</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-4"><DashboardTab /></TabsContent>
        <TabsContent value="agent" className="mt-4"><AgentTab onProposals={() => navigate("/admin/regie/validation")} /></TabsContent>
        <TabsContent value="validation" className="mt-4"><PendingActionsTab /></TabsContent>
        <TabsContent value="social" className="mt-4"><SocialPostsTab /></TabsContent>
        <TabsContent value="audit" className="mt-4"><AuditLogTab /></TabsContent>
        <TabsContent value="reglages" className="mt-4"><SettingsTab /></TabsContent>
      </Tabs>
    </div>
  );
}
