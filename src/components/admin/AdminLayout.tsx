import { ReactNode, useEffect, useMemo } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import { ContactProfileProvider, useContactProfile } from '@/hooks/useContactProfile';
import ContactProfileSheet from '@/components/admin/ContactProfileSheet';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  LayoutDashboard,
  FileSignature,
  FileText,
  Users,
  GraduationCap,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  BookOpen,
  CalendarDays,
  Upload,
  Download,
  Briefcase,
  UserCheck,
  User,
  Mail,
  MessageSquareQuote,
  Link2,
  ShieldCheck,
  ShieldX,
  Play,
  GitBranch,
  Inbox,
  AlertTriangle,
  Megaphone,
  ClipboardList,
  Calculator,
  Scale,
  Send,
  Globe,
  Target,
  Wrench,
  type LucideIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
  description?: string;
  lightHeader?: boolean;
}

type NavLeaf = { name: string; href: string; icon: LucideIcon };
type NavSubheading = { heading: string };
type NavItem = NavLeaf | NavSubheading;
interface NavGroup {
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

// Standalone entry, always visible at the top of the sidebar.
const dashboardItem: NavLeaf = { name: 'Dashboard', href: '/admin', icon: LayoutDashboard };

// Grouped, collapsible navigation. Each group is a section that can be folded.
const navGroups: NavGroup[] = [
  {
    label: 'Admissions & candidatures',
    icon: ClipboardList,
    items: [
      { name: 'CRM prépa', href: '/admin/crm', icon: Users },
      { name: 'CRM Talents', href: '/admin/crm-talents', icon: Users },
      { name: 'Candidatures', href: '/admin/candidatures', icon: UserCheck },
      { name: 'Aide à la décision', href: '/admin/aide-decision-khube', icon: Scale },
      { name: 'Test de maths', href: '/admin/test-maths', icon: Calculator },
      { name: 'Inscriptions finales', href: '/admin/inscriptions-finales', icon: ClipboardList },
      { name: "Certificats d'inscription", href: '/admin/certificats-scolarite', icon: FileSignature },
      { name: 'Gestion des classes', href: '/admin/gestion-classes', icon: GraduationCap },
      { name: 'Boîte de réception', href: '/admin/inbox', icon: Inbox },
    ],
  },
  {
    label: 'Événements',
    icon: CalendarDays,
    items: [
      { name: 'Inscriptions événements', href: '/admin/inscriptions-evenements', icon: ClipboardList },
      { name: 'Événements', href: '/admin/evenements', icon: CalendarDays },
      { name: 'Stages', href: '/admin/stages', icon: CalendarDays },
      { name: 'Summer Camp', href: '/admin/summer-camp', icon: CalendarDays },
      { name: 'Portes ouvertes', href: '/admin/portes-ouvertes', icon: CalendarDays },
    ],
  },
  {
    label: 'Gestion du site',
    icon: Globe,
    items: [
      { name: 'Professeurs', href: '/admin/professeurs', icon: User },
      { name: 'Témoignages', href: '/admin/temoignages', icon: MessageSquareQuote },
      { name: 'Recrutement RH', href: '/admin/recrutement', icon: Briefcase },
      { name: 'Brochures', href: '/admin/brochures', icon: BookOpen },
      { name: 'Formations', href: '/admin/formations', icon: GraduationCap },
      { name: 'Vidéos', href: '/admin/videos', icon: Play },
    ],
  },
  {
    label: 'Marketing',
    icon: Megaphone,
    items: [
      { name: 'Blog', href: '/admin/blog', icon: FileText },
      { name: 'Emailing', href: '/admin/marketing', icon: Mail },
      { name: 'Conversations chatbot', href: '/admin/chatbot-conversations', icon: MessageSquareQuote },
      { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
      { heading: 'SEO & technique' },
      { name: 'Audit liens', href: '/admin/audit-liens', icon: Link2 },
      { name: 'Erreurs 404', href: '/admin/erreurs-404', icon: AlertTriangle },
      // Régie Meta : surface en cours de construction (/admin/regie). En attendant,
      // Publicité et Landing Pages vivent ici et deviendront ses sous-vues au Jalon 1.
      { heading: 'Régie Meta' },
      { name: 'Régie pub (Meta)', href: '/admin/regie', icon: BarChart3 },
      { name: 'Publicité', href: '/admin/publicite', icon: Megaphone },
      { name: 'Landing Pages', href: '/admin/landing-pages', icon: Target },
    ],
  },
  {
    label: 'Outils',
    icon: Wrench,
    items: [
      { name: 'Import CSV', href: '/admin/import', icon: Upload },
      { name: 'Import Blog', href: '/admin/blog-import', icon: Download },
    ],
  },
  {
    label: 'Paramètres & accès',
    icon: Settings,
    items: [
      { name: 'Administrateurs', href: '/admin/users', icon: ShieldCheck },
      { name: 'Paramètres', href: '/admin/settings', icon: Settings },
    ],
  },
];

const NAV_STORAGE_KEY = 'weid-admin-nav-open';

// Inner component that uses the contact profile context
const AdminLayoutInner = ({ children, title, description, lightHeader }: AdminLayoutProps) => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { isAdmin, loading: adminLoading, error: adminError } = useAdminCheck();
  const { selectedContact, isOpen, closeContactProfile } = useContactProfile();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(NAV_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const queryClient = useQueryClient();

  // Pending blog topic proposals → badge on the "Blog" nav entry.
  const { data: pendingBlogProposals = 0 } = useQuery({
    queryKey: ['blog-pending-proposals-count'],
    queryFn: async () => {
      const { count } = await supabase
        .from('blog_topic_proposals')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      return count ?? 0;
    },
  });

  // Nouveaux messages chatbot depuis la dernière visite → badge sur "Conversations chatbot".
  const { data: newChatbotMessages = 0 } = useQuery({
    queryKey: ['chatbot-new-messages-count', location.pathname],
    queryFn: async () => {
      const lastSeen = localStorage.getItem('weid-admin-chatbot-last-seen') || '1970-01-01T00:00:00Z';
      const { count } = await supabase
        .from('chatbot_conversations' as never)
        .select('id', { count: 'exact', head: true })
        .gt('created_at', lastSeen);
      return count ?? 0;
    },
    refetchInterval: 60_000,
  });

  const loading = authLoading || adminLoading;

  const isPathActive = (href: string) =>
    href === '/admin'
      ? location.pathname === '/admin'
      : location.pathname === href || location.pathname.startsWith(href + '/');

  // The group containing the current route is open by default.
  const activeGroupLabel = useMemo(
    () => navGroups.find((g) => g.items.some((it) => 'href' in it && isPathActive(it.href)))?.label,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [location.pathname]
  );

  const isGroupOpen = (label: string) => openGroups[label] ?? label === activeGroupLabel;

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [label]: !(prev[label] ?? label === activeGroupLabel) };
      try {
        localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage failures (private mode, etc.)
      }
      return next;
    });
  };

  const renderLink = (item: NavLeaf) => {
    const active = isPathActive(item.href);
    return (
      <Link
        key={item.name}
        to={item.href}
        onClick={() => setSidebarOpen(false)}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
          active
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-[hsl(220,20%,16%)] hover:text-foreground"
        )}
      >
        <item.icon className="h-5 w-5" />
        {item.name}
        {item.href === '/admin/blog' && pendingBlogProposals > 0 && (
          <span
            className={cn(
              "inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full text-xs font-semibold",
              !active && "ml-auto",
              active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"
            )}
          >
            {pendingBlogProposals}
          </span>
        )}
        {item.href === '/admin/chatbot-conversations' && newChatbotMessages > 0 && (
          <span
            className={cn(
              "inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full text-xs font-semibold",
              !active && "ml-auto",
              active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"
            )}
            title={`${newChatbotMessages} nouveau(x) message(s)`}
          >
            {newChatbotMessages}
          </span>
        )}
        {active && <ChevronRight className="h-4 w-4 ml-auto" />}
      </Link>
    );
  };

  useEffect(() => {
    if (!loading && !user) {
      navigate('/admin/login');
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(220,20%,10%)]">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(220,20%,10%)] p-4">
        <div className="max-w-md w-full text-center">
          <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldX className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2 font-serif">Accès refusé</h1>
          <p className="text-muted-foreground mb-6">
            {adminError
              ? "Une erreur est survenue lors de la vérification de vos droits. Veuillez réessayer."
              : `Votre compte (${user.email}) n'a pas les droits d'accès à l'espace d'administration.`
            }
          </p>
          <div className="space-y-3">
            {adminError && (
              <Button
                onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-check'] })}
                className="w-full"
              >
                Réessayer
              </Button>
            )}
            <Button onClick={handleSignOut} variant="outline" className="w-full border-[hsl(220,20%,25%)]">
              <LogOut className="h-4 w-4 mr-2" />
              Se déconnecter
            </Button>
            <Link to="/">
              <Button variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
                Retour au site
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(220,20%,10%)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full w-64 bg-[hsl(220,20%,12%)] border-r border-[hsl(220,20%,18%)] transform transition-transform duration-300 lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="h-16 flex items-center justify-between px-4 border-b border-[hsl(220,20%,18%)]">
            <Link to="/admin" className="flex items-center gap-2">
              <span className="text-xl font-serif font-bold text-foreground">WeiD</span>
              <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">Admin</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {renderLink(dashboardItem)}

            {navGroups.map((group) => {
              const open = isGroupOpen(group.label);
              const groupActive = group.label === activeGroupLabel;
              return (
                <div key={group.label} className="pt-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.label)}
                    aria-expanded={open}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      groupActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-[hsl(220,20%,16%)] hover:text-foreground"
                    )}
                  >
                    <group.icon className="h-5 w-5" />
                    <span className="flex-1 text-left">{group.label}</span>
                    <ChevronDown
                      className={cn("h-4 w-4 transition-transform duration-200", open ? "" : "-rotate-90")}
                    />
                  </button>
                  {open && (
                    <div className="mt-1 ml-3 pl-3 border-l border-[hsl(220,20%,18%)] space-y-1">
                      {group.items.map((item) =>
                        'heading' in item ? (
                          <p
                            key={item.heading}
                            className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60"
                          >
                            {item.heading}
                          </p>
                        ) : (
                          renderLink(item)
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[hsl(220,20%,18%)]">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-medium text-primary">
                  {user.email?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {user.email}
                </p>
                <p className="text-xs text-muted-foreground">Administrateur</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-[hsl(220,20%,16%)]"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className={cn(
          "sticky top-0 z-30 h-16 backdrop-blur-lg border-b",
          lightHeader
            ? "bg-[#FAFAF7] border-[#EAEAEA]"
            : "bg-[hsl(220,20%,10%)]/80 border-[hsl(220,20%,18%)]"
        )}>
          <div className="flex items-center justify-between h-full px-4 lg:px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className={cn("lg:hidden", lightHeader ? "text-[#6B6B6B] hover:text-[#1A1A1A]" : "text-muted-foreground hover:text-foreground")}
              >
                <Menu className="h-6 w-6" />
              </button>
              <div>
                <h1 className={cn(
                  "text-lg font-semibold",
                  lightHeader ? "text-[#1A1A1A] font-bold tracking-tight" : "text-foreground font-serif"
                )}>{title}</h1>
                {description && (
                  <p className={cn("text-sm", lightHeader ? "text-[#6B6B6B]" : "text-muted-foreground")}>{description}</p>
                )}
              </div>
            </div>
            <Link
              to="/"
              target="_blank"
              className={cn(
                "text-sm transition-colors",
                lightHeader
                  ? "text-[#4B4B4B] hover:underline"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              Voir le site →
            </Link>
          </div>
        </header>

        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>

      <ContactProfileSheet
        contact={selectedContact}
        open={isOpen}
        onOpenChange={(open) => !open && closeContactProfile()}
      />
    </div>
  );
};

const AdminLayout = (props: AdminLayoutProps) => {
  return (
    <ContactProfileProvider>
      <AdminLayoutInner {...props} />
    </ContactProfileProvider>
  );
};

export type { AdminLayoutProps };

export default AdminLayout;
