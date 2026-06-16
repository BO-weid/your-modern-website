import { useNavigate, useParams, Link } from "react-router-dom";
import AdminLayout from "@/components/admin/AdminLayout";
import { useMarketingRole } from "@/hooks/useMarketingRole";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import DryRunBanner from "@/components/admin/regie/DryRunBanner";
import DashboardTab from "@/components/admin/regie/DashboardTab";
import AgentTab from "@/components/admin/regie/AgentTab";
import PendingActionsTab from "@/components/admin/regie/PendingActionsTab";
import SocialPostsTab from "@/components/admin/regie/SocialPostsTab";
import AuditLogTab from "@/components/admin/regie/AuditLogTab";
import ReportsTab from "@/components/admin/regie/ReportsTab";
import SettingsTab from "@/components/admin/regie/SettingsTab";

const TABS = ["dashboard", "agent", "validation", "social", "rapports", "audit", "reglages"] as const;
type TabKey = typeof TABS[number];

export default function AdminRegie() {
  const navigate = useNavigate();
  const { tab } = useParams();
  const { role, isMember, loading } = useMarketingRole();
  const current: TabKey = (TABS.includes(tab as TabKey) ? tab : "dashboard") as TabKey;

  return (
    <AdminLayout title="Régie marketing Meta" description="Pilotage des campagnes Meta — l'agent propose, vous validez.">
      {loading ? (
        <div className="py-12 text-center text-muted-foreground">Chargement…</div>
      ) : !isMember ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <h2 className="text-lg font-semibold">Accès réservé à l'équipe marketing</h2>
          <p className="text-muted-foreground">Votre compte n'a pas de rôle marketing (rôle actuel : {role}).</p>
          <Link to="/admin" className="text-primary underline">Retour à l'admin</Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant={role === "admin" ? "default" : "secondary"}>
              {role === "admin" ? "marketing_admin" : "marketing_member"}
            </Badge>
          </div>

          <DryRunBanner />

          <Tabs value={current} onValueChange={(v) => navigate(`/admin/regie/${v}`)}>
            <TabsList className="flex flex-wrap">
              <TabsTrigger value="dashboard">Tableau de bord</TabsTrigger>
              <TabsTrigger value="agent">Agent</TabsTrigger>
              <TabsTrigger value="validation">Actions à valider</TabsTrigger>
              <TabsTrigger value="social">Posts sociaux</TabsTrigger>
              <TabsTrigger value="rapports">Rapports</TabsTrigger>
              <TabsTrigger value="audit">Journal d'audit</TabsTrigger>
              <TabsTrigger value="reglages">Réglages</TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard" className="mt-4"><DashboardTab /></TabsContent>
            <TabsContent value="agent" className="mt-4"><AgentTab onProposals={() => navigate("/admin/regie/validation")} /></TabsContent>
            <TabsContent value="validation" className="mt-4"><PendingActionsTab /></TabsContent>
            <TabsContent value="social" className="mt-4"><SocialPostsTab /></TabsContent>
            <TabsContent value="rapports" className="mt-4"><ReportsTab /></TabsContent>
            <TabsContent value="audit" className="mt-4"><AuditLogTab /></TabsContent>
            <TabsContent value="reglages" className="mt-4"><SettingsTab /></TabsContent>
          </Tabs>
        </div>
      )}
    </AdminLayout>
  );
}
